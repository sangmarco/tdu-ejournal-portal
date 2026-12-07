# Thiết kế phát triển TDU eJournal Portal lên production

- **Ngày đánh giá:** 2026-12-07
- **Chế độ:** kiểm toán repository và thiết kế tiến hóa
- **Nhánh/commit đã kiểm tra:** `feature/multi-journal-ojs` / `0f96c07`
- **Quy mô mục tiêu do chủ dự án xác nhận:** trên 100 tạp chí, đỉnh trên 500 request/giây trong 12 tháng
- **Hạ tầng:** một máy chủ của trường; đội vận hành 1–2 người
- **Nguồn giấy phép:** chỉ đọc từ OJS, không hard-code
- **Kết luận phát hành:** chưa sẵn sàng production

## 1. Tóm tắt điều hành

Nền tảng hiện tại đã có một lõi tích hợp công khai tốt: OJS vẫn là hệ thống nguồn, plugin `publicPublications` chỉ chiếu dữ liệu đã xuất bản, portal không dùng khóa đặc quyền, các URL và response được giới hạn, OAI chỉ làm giàu các bài đã được REST projection xác nhận. Đây là nền tảng đúng để tiếp tục.

Tuy nhiên, kiến trúc runtime hiện tại không đáp ứng mục tiêu 100+ tạp chí/500+ RPS: mỗi tìm kiếm có thể đọc toàn bộ số và bài từ mọi tạp chí; projection và OAI đều `no-store`; một trang có thể lặp lại danh sách số nhiều lần. Ở 100 tạp chí, chỉ một truy vấn tìm kiếm có thể phát sinh hàng trăm đến hàng nghìn request về OJS. OJS và một máy chủ không thể an toàn tiếp nhận mô hình fan-out này ở 500 RPS.

Khuyến nghị là giữ **modular monolith**, không tách microservice, nhưng thêm một **public catalog materialized** được đồng bộ bất đồng bộ từ projection/OAI. Nginx phục vụ TLS/rate limit/cache phía trước; Next.js đọc catalog cục bộ cho browse/search; OJS chỉ chịu lưu lượng đồng bộ nền và các liên kết landing/galley do chính OJS kiểm soát. Trạng thái hiển thị luôn do projection quyết định; OAI không được tạo hoặc phục hồi bài.

## 2. Bằng chứng và mức trưởng thành hiện tại

### Đã làm tốt

1. **Ranh giới công khai tối thiểu:** DTO không chứa email, reviewer, workflow, file riêng hoặc token.
2. **Kiểm tra ownership/status:** issue, submission, current publication, section và context được đối chiếu.
3. **URL và mạng được siết:** allowlist journal, cùng origin/path, cấm credentials/query/hash, timeout, giới hạn kích thước, cấm redirect.
4. **OAI fail-safe:** chỉ enrich bài đã tồn tại trong projection; URL phải khớp chính xác; parser giới hạn byte/page/depth/node và từ chối DTD.
5. **Khả năng chịu lỗi từng tạp chí:** aggregate dùng `Promise.allSettled`.
6. **Plugin triển khai không lệch mã:** bản repository và bản trong OJS giống nhau ở thời điểm audit.
7. **Chất lượng build hiện tại:** ngày 2026-12-07, unit 23/23, PHP predicate 29/29, TypeScript, lint, build 63 trang đều PASS.

### Khai thác OJS tốt nhưng chưa đầy đủ

- Đã dùng đúng OJS làm nguồn publication visibility và canonical landing URL.
- Đã dùng OAI-PMH cho abstract/subject nhưng live state hiện chưa kiểm tra lại được.
- Chưa chiếu DOI, license, structured authors/ORCID, ISSN, journal identity, abstract/keywords trực tiếp, hoặc galley entitlement.
- Việc chưa chiếu galley là **đúng về bảo mật**: publication công khai không chứng minh PDF được tải ẩn danh; OJS còn kiểm tra login/subscription/payment/access status.
- Chưa kiểm tra database upgrade state, runtime plugin settings hiện tại, Crossref queue, ORCID core, usage statistics job hoặc backup.

### Nợ/rủi ro phải xử lý trước production

- UI hard-code CC BY-NC 4.0 cho mọi bài dù contract không có license.
- Trang About/Policy khẳng định toàn văn mở và double-blind cho mọi tạp chí mà chưa có nguồn được phê duyệt.
- Form liên hệ chặn submit nhưng không gửi dữ liệu và không báo lỗi.
- Search fan-out toàn corpus; bài chi tiết cũng quét toàn archive.
- Không có metadata động/ScholarlyArticle/citation meta cho trang bài.
- Tab citation thiếu keyboard pattern; copy status không được screen reader thông báo.
- Registry dùng slug như `tapchi1` làm tên tạp chí và citation journal title.
- Legacy hooks/client/users và status hiển thị 7 vẫn tồn tại cạnh kiến trúc mới.
- Không CI/CD, không health/readiness, monitoring, deployment/rollback/backup runbook.
- Tài liệu hiện mâu thuẫn về OAI, malformed ID, plugin version và trạng thái triển khai.

## 3. Bất biến bắt buộc

1. **Visibility authority:** Chỉ bài/số mà projection OJS hiện tại xác nhận công khai mới xuất hiện. OAI, cache và search index không được mở rộng visibility.
2. **Current publication:** Chỉ publication đúng `currentPublicationId` và status published được chiếu.
3. **No privilege:** Portal/synchronizer không giữ admin token, cookie người dùng hoặc đọc DB OJS trực tiếp.
4. **No invention:** DOI, license, ORCID verified, peer-review model, open-access/PDF và usage count chỉ hiển thị khi nguồn có thẩm quyền xác nhận.
5. **Tenant isolation:** Mọi issue/article/section phải thuộc đúng context/journal; sai scope trả 404 chung.
6. **Withdrawal SLA:** bài/số bị rút phải biến mất khỏi portal/search trong SLA đã công bố; đề xuất P0 là dưới 5 phút, có nút purge khẩn cấp dưới 1 phút.
7. **Bounded work:** request người đọc không được fan-out sang mọi journal/OJS; mọi pagination, payload, timeout và concurrency đều có trần.
8. **File entitlement:** Không tạo link PDF từ metadata. Chỉ dùng URL do OJS phát hành sau khi entitlement công khai được chứng minh.
9. **Privacy/logging:** không log payload OJS, abstract đầy đủ, email, cookie, token hoặc query người dùng dưới dạng metric label.

## 4. Capacity envelope

Các con số dưới đây là planning envelope, cần thay bằng đo production:

- 100–150 tạp chí.
- Giả định 1.000 bài/tạp chí trong 12 tháng: 100.000–150.000 bài trong catalog.
- Đỉnh 500 request/giây, 80% browse/article, 15% search, 5% API/assets động.
- Nếu kiến trúc hiện tại chạy 75 search RPS và mỗi search đọc 100 journal × tối thiểu 2 request, OJS nhận ít nhất **15.000 upstream RPS**, chưa tính từng issue detail. Không khả thi.
- Mục tiêu sau materialization: trên 99% request người đọc không gọi OJS; OJS sync trung bình dưới 5 RPS, burst có giới hạn dưới 20 RPS.
- Với 150.000 record × 5 KiB metadata normalized ≈ 750 MiB trước index; dự trù 2–4 GiB cho catalog/index và lịch sử snapshot.
- 500 RPS × 50 KiB HTML trung bình ≈ 25 MiB/s egress trước nén/assets; reverse proxy cache và Brotli/Gzip là bắt buộc.
- Mục tiêu SLO ban đầu: availability portal 99,9%; p95 cached browse <300 ms; p95 search <500 ms; sync freshness <5 phút; zero private-record exposure.

## 5. Các phương án

### A. Giữ direct fan-out hiện tại

Next.js gọi projection/OAI theo request; thêm một ít memoization.

- Ưu: ít thay đổi nhất, withdrawal gần tức thời.
- Nhược: vi phạm bounded-work ở 100+ journals; OJS trở thành bottleneck; failure amplification; không phù hợp 500 RPS.
- Kết luận: chỉ phù hợp pilot nhỏ, loại cho production mục tiêu.

### B. Cache response Next.js theo journal, vẫn aggregate lúc request

Dùng `use cache`, `cacheLife`, tags và reverse proxy. Search ghép cache journal.

- Ưu: ít thành phần, đúng hướng dẫn Next.js 16.4.6; giảm request lặp.
- Nhược: cache miss đồng thời vẫn tạo fan-out lớn; search 100 journal vẫn tải/deserialize nhiều entry; invalidation withdrawal phức tạp; không có full-text index thực.
- Kết luận: bước chuyển tiếp hữu ích, không phải kiến trúc cuối cho 150.000 bài/500 RPS.

### C. Public catalog materialized cục bộ — khuyến nghị

Một synchronizer nền đọc projection theo journal, tùy chọn enrich OAI, chuẩn hóa vào snapshot catalog có index tìm kiếm. Next.js browse/search chỉ đọc catalog. Nginx cache HTML/assets và rate-limit. Các landing/PDF vẫn ở OJS.

- Ưu: request người đọc O(1)/O(log N), cô lập OJS, search/facet/pagination thật, phù hợp một máy chủ và đội nhỏ, có thể atomic snapshot/rollback.
- Nhược: eventual consistency, cần sync/purge/monitoring; thêm datastore/index cục bộ.
- Kết luận: đơn giản nhất còn đáp ứng envelope và bất biến.

### D. Event-driven microservices + Elasticsearch/Redis/Kafka

- Ưu: scale ngang và realtime mạnh.
- Nhược: quá nhiều thành phần cho một máy chủ/1–2 người; chi phí vận hành và failure modes lớn hơn lợi ích ở envelope hiện tại.
- Kết luận: loại theo nguyên tắc overengineering; chỉ xem lại khi multi-node hoặc hàng triệu bài/traffic bền vững cao hơn nhiều.

## 6. Kiến trúc khuyến nghị

```text
Internet
  -> Nginx (TLS, compression, rate limit, security headers, static/cache)
      -> Next.js 16 modular monolith
          -> Public Catalog Reader (browse/article/search/metadata)
          -> Health/Readiness + metrics
      -> OJS reader/galley URLs (OJS tự thực thi entitlement)

Background scheduler (cùng host, process riêng có lock)
  -> publicPublications projection per journal (visibility authority)
  -> OAI-PMH incremental enrichment (optional, never visibility)
  -> validate + normalize + build search index
  -> atomic catalog snapshot publish
  -> purge/revalidate affected Next/Nginx entries

OJS + DB
  -> system of record; editorial workflow; DOI/Crossref; ORCID; files; usage stats
```

### Catalog implementation

Giai đoạn đầu nên dùng SQLite có FTS5 hoặc một snapshot DB tương đương, chỉ một writer và nhiều reader; publish bằng file/version atomic. Không cho request web ghi catalog. Nếu stack production không hỗ trợ FTS5/atomic swap đáng tin cậy, dùng PostgreSQL/MySQL riêng schema với unique keys và transaction swap, nhưng không đọc trực tiếp schema OJS.

Key tối thiểu: `(journal_path, submission_id, publication_id)`. Bảng journal/issue/article/author/subject/license/galley-public phải có provenance và `source_updated_at`. Search index không chứa dữ liệu chưa được projection xác nhận.

### Đồng bộ

1. Registry được quản trị bằng cấu hình/setting có review, không hard-code path trong source.
2. Mỗi journal có cursor, last success, ETag/hash nếu có, error/backoff.
3. Projection full reconciliation theo chu kỳ; OAI incremental dùng datestamp/resumption token và xử lý tombstone/error XML.
4. Xây snapshot mới ngoài luồng; validate count, schema, duplicates, cross-journal ownership; chỉ atomic publish khi đạt.
5. Journal lỗi giữ snapshot cũ trong freshness window và gắn degraded; quá SLA thì ẩn hoặc cảnh báo theo policy, không biến lỗi thành empty.
6. Emergency purge xóa record khỏi active catalog trước, sau đó reconcile OJS.

### Cache

- Request-scoped memoization ngay lập tức để bỏ request list/detail lặp.
- Catalog browse/article: cache ngắn theo tag journal/issue/article.
- Search: cache query normalized ngắn, giới hạn query length/facets/page.
- Không cache error như empty.
- Single server có persistent local cache là đủ ở pha đầu; chưa cần Redis.
- Nginx chỉ cache public GET an toàn; bypass admin/health/purge.

## 7. Contract OJS cần phát triển

Giữ `public-publications-v1` ổn định hoặc tạo v2. Mỗi trường mới phải allowlist và test privacy:

- Journal: localized title, ISSN, publisher, canonical URL, approved policy/submission links.
- Article: localized title/subtitle/abstract/keywords, structured public authors, authenticated ORCID flag, DOI, license URL/text, language, pages/article number.
- Galley: chỉ label/locale/MIME/public URL nếu OJS xác nhận anonymous entitlement; không proxy file ở pha đầu.
- Optional `updatedAt`/version token để sync hiệu quả.

Controller cần dùng named published constant, xử lý `JsonException`, giảm N+1 section lookup, thêm integration tests và revalidation cuối response nếu yêu cầu race-free withdrawal.

## 8. Security, legal và content governance

P0 phải xóa hard-code CC BY-NC 4.0 và các khẳng định global về open access/double-blind trước khi có xác nhận. Form contact phải chuyển thành mail link rõ ràng hoặc backend thật có validation, anti-abuse, privacy notice và trạng thái thành công/thất bại.

Nginx/Next cần HSTS sau khi hoàn tất HTTPS, CSP được thử ở staging, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, frame protection, rate limit và body/header timeout. Không log raw OJS response.

## 9. SEO, accessibility và UX

- `generateMetadata` dùng cùng memoized loader với page; canonical/hreflang theo route.
- Server-render JSON-LD `ScholarlyArticle` và citation meta chỉ từ trường verified.
- Hoàn thiện WAI-ARIA tabs: roving tabindex, Arrow/Home/End; `role=status` cho copy/error.
- WCAG 2.2 AA: axe + keyboard + zoom 200/400% + text spacing + NVDA/VoiceOver + Firefox/WebKit.
- Journal name/identity phải là metadata được quản trị, không dùng slug.
- Cover `next/image` chỉ với remotePatterns exact origin/path hoặc giữ raw image có dimensions và lý do được ghi lại.

## 10. Vận hành trên một máy chủ

- Nginx -> Next.js Node service -> OJS/PHP-FPM/Apache và DB, phân bổ CPU/RAM riêng và giới hạn concurrency.
- Process manager tự restart; graceful shutdown; health/liveness/readiness.
- `instrumentation.ts` ghi duration/status/timeout/cache outcome theo journal slug, không ghi payload.
- Dashboard: p95 latency, 5xx, OJS sync lag, sync failure, catalog age/count, purge result, disk/RAM/CPU, backup age.
- Backup: OJS DB/files/config + plugin + portal env + active catalog; catalog có thể rebuild nhưng snapshot giúp RTO.
- Đề xuất ban đầu: RPO OJS ≤24h nếu backup ngày cộng binlog tùy khả năng; RTO ≤4h; catalog rebuild ≤1h. Chủ hệ thống phải phê duyệt.
- Staging bắt buộc trước OJS/Next upgrade. Pin compatibility OJS 3.5.0.x/PHP/Node và chạy contract suite.

## 11. Roadmap và tiêu chí nghiệm thu

### P0 — 1–2 tuần: tính đúng và trung thực

- Bỏ license/policy không có nguồn; sửa contact no-op.
- Chốt current-state docs; live recheck OJS, DB/source version, plugin contexts.
- Test withdrawal, current-publication switch, unapproved/restricted/disabled journal và private galley.
- CI: install, unit, PHP, typecheck, lint, build, deterministic browser.
- Tiêu chí: không metadata pháp lý bị bịa; negative visibility suite đạt; release manifest gắn SHA.

### P1 — 2–4 tuần: hiệu năng nền

- Request memoization, bỏ duplicate list/detail và article full-archive lookup.
- Prototype materialized catalog + FTS; synchronizer bounded/backoff/atomic snapshot.
- Nginx reverse proxy/security/rate limits; health/metrics.
- Load test 150.000 record và 500 RPS.
- Tiêu chí: OJS <5 RPS trung bình khi portal ở 500 RPS; p95 browse <300ms, search <500ms; error rate <0,1% trong 30 phút.

### P2 — 2–4 tuần: metadata học thuật

- Projection v2: journal identity, DOI, license, structured authors/verified ORCID, abstract/keywords.
- Dynamic metadata, citation meta, JSON-LD.
- Galley chỉ sau entitlement tests.
- Tiêu chí: schema/field allowlist tests, Crossref/DOI resolution sample, no unsupported PDF link.

### P3 — 2–3 tuần: accessibility và release operations

- Tabs/status fixes, axe, Firefox/WebKit, NVDA/VoiceOver, zoom/text spacing.
- Deployment/rollback/backup/incident runbooks; restore rehearsal.
- Tiêu chí: WCAG 2.2 AA evidence matrix; rollback và restore exercise pass.

## 12. Kết quả kiểm tra ngày 2026-12-07

| Kiểm tra | Kết quả |
|---|---|
| `npm test` | PASS 23/23 |
| `C:\xampp\php\php.exe integrations\ojs-public-publications\tests\visibility.php` | PASS 29/29; synthetic only |
| `npx tsc --noEmit` | PASS |
| `npm run lint` | PASS |
| `npm run build` | PASS; Next 16.4.6; 63 trang; 2,4s compile, 2,0s static generation |
| Live projection tapchi1/tapchi2 | BLOCKED: localhost OJS không kết nối được |
| Live OAI Identify | BLOCKED: localhost OJS không kết nối được |
| Browser acceptance mới | NOT RUN; OJS live bị chặn và Playwright không phải dependency pinned |
| Firefox/WebKit/screen reader/load/security headers | NOT RUN |

## 13. Nguồn đối chiếu

- OJS 3.5 source: https://github.com/pkp/ojs/tree/stable-3_5_0
- OAI-PMH 2.0: https://www.openarchives.org/OAI/openarchivesprotocol.html
- Crossref OJS 3.5: https://www.crossref.org/documentation/register-maintain-records/ojs-plugin/ojs-3.5/
- PKP ORCID core note: https://github.com/pkp/orcidProfile
- Next.js 16.4.6 installed docs: `node_modules/next/dist/docs/01-app/01-getting-started/08-caching.md`, `14-metadata-and-og-images.md`, `02-guides/self-hosting.md`, `02-guides/instrumentation.md`
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- WAI-ARIA tabs: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
- Schema.org ScholarlyArticle: https://schema.org/ScholarlyArticle
