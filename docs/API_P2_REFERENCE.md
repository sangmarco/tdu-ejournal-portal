# Tham chiếu API và hợp đồng trước P2

Ngày rà soát: **2026-12-07**. Phạm vi: tài liệu, không triển khai P2. Đối chiếu working tree P0/P1 trên `feature/multi-journal-ojs`, HEAD `0f96c07`; các thay đổi chưa commit được giữ nguyên. Không đọc `.env.local`, không đổi OJS/DB/cấu hình, không commit/deploy.

## 1. Cách đọc và nguồn sự thật

- **IMPLEMENTED**: có mã trong working tree, không đồng nghĩa đã triển khai hoặc nghiệm thu live.
- **PROPOSED**: hợp đồng cần review/phê duyệt và triển khai riêng; không phải endpoint đang tồn tại.
- **UNVERIFIED**: chưa đủ bằng chứng runtime, dữ liệu hay quyền truy cập. Các PASS lịch sử trong API_ENDPOINTS/HANDOFF không phải PASS phiên này.
- OJS là hệ thống xuất bản chuẩn. Registry được cấu hình/duyệt, không khám phá bằng privileged contexts/users API. OAI chỉ bổ sung metadata cho tập bài đã qua projection, không quyết định xuất bản hay quyền tải.
- Ưu tiên mã hiện tại, [CURRENT_STATE](CURRENT_STATE.md), [P1_CATALOG](P1_CATALOG.md), tài liệu này; giữ [API_ENDPOINTS](API_ENDPOINTS.md) và [OJS_API_CONTEXT](OJS_API_CONTEXT.md) như chuỗi bằng chứng lịch sử.

### Danh mục giao diện

| Giao diện | Trạng thái | Vai trò |
|---|---|---|
| OJS `/{journal}/api/v1/publicPublications/issues`, `/issues/{id}` | IMPLEMENTED v1 | Projection công khai độc lập |
| Stock `/{journal}/api/v1/issues` | Có trong OJS, yêu cầu user | Không phải anonymous fallback |
| Portal `/api/ojs/...` | IMPLEMENTED | Adapter tương thích, không proxy tùy ý |
| Portal `/api/health`, `/api/ready` | IMPLEMENTED | Liveness và probe hạn chế |
| OJS `/{journal}/[locale/]oai` | Mã OJS và client ListRecords có sẵn; live phiên này UNVERIFIED | Enrichment tùy chọn |
| Catalog P1 TypeScript/PostgreSQL | IMPLEMENTED prototype | **Không phải HTTP API**, chưa nối UI/driver/DB |
| Projection v2, journal metadata, article lookup, galleys | PROPOSED | Không có endpoint v2 được xác nhận |

## 2. URL, xác thực và canonical

Ký hiệu `OJS_BASE` là base đã được operator duyệt, có `/index.php` nếu deployment yêu cầu; `PORTAL_BASE` là portal. Không lấy giá trị cục bộ làm cấu hình mẫu. Ví dụ tổng hợp: `https://journals.example.org/index.php/demo`; `demo` chỉ minh họa, **không có trong allowlist plugin hiện tại**.

- REST đặt ngay sau journal, không chèn locale: `OJS_BASE/{journal}/api/v1/publicPublications/issues`.
- Landing canonical do OJS `getBestIssueId()`/submission `getBestId()` và Dispatcher sinh: `OJS_BASE/{journal}/issue/view/{bestId}`, `/article/view/{bestId}`. `bestId` có thể là custom slug; không suy từ số ID.
- Plugin `readerUrl()` truyền `urlLocaleForPage: ''`. Không tự thêm `/vi` để làm canonical. OAI endpoint có thể cần locale riêng do cấu hình routing; không đồng nhất locale endpoint với locale article URL.
- Portal `safePublicUrl()` chỉ nhận origin/base-path journal đã duyệt, reader `article|issue/view`, locale tùy chọn, không credentials/query/hash; sau đó dịch sang public base đã duyệt. Cùng phép dịch được áp dụng lên OAI identifier trước exact merge.
- Fetch projection/OAI anonymous, `credentials: omit`, không token/cookie, redirect bị từ chối. Không thay bằng admin key khi gặp 401. Không cho client truyền upstream URL tùy ý.

## 3. Projection public-publications-v1 — IMPLEMENTED

Nguồn: `integrations/ojs-public-publications/publicPublications/{PublicPublicationsPlugin,PublicPublicationsController,Visibility}.php`; consumer `src/lib/ojs/{multiJournal,publicModel}.ts`.

### Request và giới hạn

| GET | Tham số thực tế | Kết quả |
|---|---|---|
| `/issues` | `count`: mặc định 100, 1..100; `offset`: mặc định 0, 0..9900 | `{contract, itemsMax, items}` |
| `/issues/{issueId}` | ID 1..999999999 | Issue + `articles`, `sections`, `contract` |

Parser số chỉ chấp nhận chuỗi thập phân canonical `0` hoặc chữ số đầu khác 0, tối đa 9 chữ số; không dấu, số thực, khoảng trắng, leading zero hoặc array. Không có `current`, article lookup, search, sort, cursor, `updatedSince` trong plugin v1. `isPublished=1` do client gửi không phải filter được controller đọc: collector luôn published. Query ngoài count/offset không có cơ chế reject unknown được triển khai; không coi đó là tính năng.

- `itemsMax` là count collector trước chiếu DTO. List không khai báo ordering ổn định riêng trong controller; không hứa snapshot nhất quán giữa nhiều request.
- Detail: collector >200 submissions trả 413, không cắt TOC âm thầm. Re-read issue/context trước trả nhưng không phải transaction khóa toàn bộ publication; race switch/withdrawal cần nghiệm thu riêng.
- Plugin giới hạn **1.048.576 byte** trên `json_encode` trước output; `Cache-Control: no-store`, `X-Content-Type-Options: nosniff` trên output của controller.
- Portal consumer giới hạn **4 MiB/request**, timeout 10s, tối đa 100 trang list ×100; incomplete pagination/contract khác v1 là lỗi. Projection fetch no-store; React `cache` P1 chỉ memoize trong render request, không cache liên request. Nhánh stock khi projection chưa bật vẫn có `revalidate:60` trong mã nhưng **không phải phương án anonymous được phê duyệt**.

### HTTP status và lỗi

| Status | Ý nghĩa trong mã |
|---|---|
| 200 | List/detail thành công; list rỗng hợp lệ khác lỗi nguồn |
| 400 | `{ "error": "Invalid pagination" }` |
| 404 | ID malformed/không tồn tại/khác journal/issue không public: `{ "error": "Not available" }` qua handler |
| 413 | `Projection article limit` hoặc `Projection size limit` |
| 401/404 hoặc lỗi routing khác | Denial trước handler phụ thuộc global PolicyAuthorizer/router/context/plugin registration; **không hứa mọi context denial đều 404/no-store** |
| 5xx/network | Lỗi nguồn, không chuyển thành danh sách rỗng |

Chỉ hai GET được đăng ký. Status cho method/tuyến không đăng ký phụ thuộc OJS routing, UNVERIFIED live; không dùng POST/PUT/DELETE.

### Visibility bắt buộc

`Visibility::context`: path khớp chính xác allowlist hiện tại `tapchi1`, `tapchi2`; journal enabled, plugin enabled, không restrictSiteAccess; publishingMode tồn tại và đúng một trong `null`, `0`, `1`. Explicit null được schema cho phép; missing, string số, malformed hoặc NONE=2 bị từ chối. Không diễn giải null là “miễn phí”.

Issue: ID dương, journalId đúng context, published=true. Article: submission context đúng; submission và current publication đều status **3**; currentPublicationId=publication.id; publication.submissionId=submission.id; issueId đúng issue; sectionId đúng section, section.contextId đúng context. Không fallback sang publication cũ. `hideAuthor` làm author string rỗng; `hideTitle` làm title/abbrev section rỗng. Auth user không được mở rộng tập public.

### Allowlist thực tế

| Object | Trường được chiếu |
|---|---|
| List envelope | `contract: "public-publications-v1"`, `itemsMax`, `items` |
| Issue | `id`, `journalId`, `published`, `title`, `description`, `volume`, `number`, `year`, `datePublished`, `current`, `publishedUrl`, optional `coverUrl` |
| Detail thêm | `contract`, `articles`, `sections` |
| Submission | `id`, `contextId`, `status`, `currentPublicationId`, `publications` (chỉ current) |
| Publication | `id`, `submissionId`, `status`, `issueId`, `sectionId`, `title` (full titles), `datePublished`, `pages`, `locale`, `authorsStringIncludeInBrowse`, `urlPublished`, optional `coverUrl` |
| Section | `id`, `contextId`, `title`, `abbrev` |

Localized fields theo dữ liệu nguồn, có thể thiếu/null; không giả định luôn đủ vi/en. Cover là map locale→URL `/public/journals/{contextId}/{file}` jpg/jpeg/png/webp được lọc; không chứng minh license ảnh. V1 **không chiếu** structured author, email, affiliation, ORCID, DOI, abstract, keywords, license, galleys, file path, workflow URL hay reviewer data. Kiểu publicModel có thể rộng hơn projection thực tế: có property không chứng minh nguồn đã cung cấp.

Ví dụ synthetic hợp lệ cho list rỗng (không phải live response):

```json
{"contract":"public-publications-v1","itemsMax":0,"items":[]}
```

## 4. Portal compatibility catchall — IMPLEMENTED

Nguồn `app/api/ojs/[...path]/route.ts`. Chỉ export GET; framework xử lý method không hỗ trợ (405 theo Next guide; HEAD/OPTIONS có thể do framework cung cấp). Mọi JSON qua helper dùng no-store.

Tham số chung: `journal` phải trong registry, bỏ trống chọn journal đầu. Registry hiện trả `{path,name:path}` chứ chưa có tên học thuật xác minh. Không có registry/slug lạ →404. `perPage` parseInt, mặc định 20, clamp 1..100; `page` parseInt, mặc định/min 1; offset=(page−1)×limit. Không validation strict như upstream, không max page riêng; phân trang sau khi tải dữ liệu. Không coi đây là bounded catalog search.

| Path sau `/api/ojs/` | Response/hành vi |
|---|---|
| `journals/1`, `journals/1/settings` | `{name:{vi,en},issues,sections:[],categories:[],supportedLocales:['vi','en']}`; `1` là alias legacy, không phải discovery/context ID |
| `issues` | `{data,total,limit,offset}`, optional `filter[year]` so chuỗi chính xác |
| `issues/current` | Detail của issue có current=true; không có →200 `null`, không chọn newest thay current |
| `issues/{digits}` | Detail hoặc404 `Published issue not found` |
| `issues/{digits}/articles` | Page articles hoặc404 |
| `articles/{digits}` | Tìm trong `journalArticles`, hoặc404 `Published article not found` |
| `articles`, `articles/search` | Page; `filter[q]` lowercase tìm substring tiêu đề vi/en + author string |
| `users`, `contexts`, `sections`, đường dẫn khác |404 `Unsupported public resource`; không proxy stock resource |

Exception trong dispatch →502 `{message:'Cannot load public OJS data'}`; registry được lấy trước try, nên không hứa mọi exception đều qua wrapper. Adapter thêm `status:7` cho article legacy để tương thích UI cũ. **7 không phải trạng thái xuất bản OJS**; upstream và predicate vẫn dùng3. Không dựa vào status7 để quyết định visibility hoặc ghi vào catalog. Direct article service mới early-stop theo issue nhưng catchall article lookup vẫn gọi aggregate `journalArticles`.

## 5. Health/readiness — IMPLEMENTED, không phải acceptance

- `GET /api/health`:200 `{"status":"ok"}`, no-store; `connection()` buộc runtime; không kiểm tra OJS/DB.
- `GET /api/ready`:200 `{"status":"ready"}` hoặc503 `{"status":"unavailable"}`, no-store. Registry không rỗng, mode unset/direct, `issueList(firstJournal,1)` thành công mới ready. Có thể ready khi journal rỗng hợp lệ; archive >100 issue có thể fail bởi page budget. Không probe mọi journal, OAI, entitlement hay PostgreSQL.
- Log chỉ event/outcome/durationMs. Mode catalog chưa được hỗ trợ; không bật để “thử production”. Nginx template hạn chế ready loopback nhưng chưa deploy/nginx -t; không tuyên bố endpoint đã được bảo vệ trên runtime hiện tại. Không poll dày gây tải OJS.

## 6. OAI-PMH 2.0 — giao thức và subset hiện tại

Canonical tài liệu: https://www.openarchives.org/OAI/openarchivesprotocol.html . Endpoint OJS có dạng `OJS_BASE/{journal}/oai` hoặc `/{journal}/{locale}/oai` đã được operator xác minh, không tự follow redirect.

| Request | Giao thức | Portal hiện tại |
|---|---|---|
| `?verb=Identify` | repositoryName, baseURL, protocolVersion, earliestDatestamp, granularity, deletedRecord; còn adminEmail | Chưa có Identify client/parser chuyên dụng; không dùng adminEmail làm contact portal |
| `?verb=ListRecords&metadataPrefix=oai_dc` | Có thể thêm from/until/set theo protocol | Client chỉ full bounded ListRecords, không incremental from/until/set |
| `?verb=ListRecords&resumptionToken=...` | Token opaque, URL-encode; không gửi metadataPrefix/from/until/set cùng token | IMPLEMENTED URLSearchParams; token lặp gây lỗi, token rỗng kết thúc |

Protocol errors trong XML có thể đi với HTTP200: `badArgument`, `badVerb`, `badResumptionToken`, `cannotDisseminateFormat`, `idDoesNotExist`, `noMetadataFormats`, `noRecordsMatch`, `noSetHierarchy`. Client chỉ coi đúng một `noRecordsMatch` và không có ListRecords là empty hợp lệ; lỗi khác throw. HTTP/network/redirect/timeout cũng lỗi. Không suy HTTP200 là merge thành công.

Namespace kiểm tra bằng URI, không theo tên prefix: OAI `http://www.openarchives.org/OAI/2.0/`; oai_dc `http://www.openarchives.org/OAI/2.0/oai_dc/`; DC `http://purl.org/dc/elements/1.1/`; XML lang `http://www.w3.org/XML/1998/namespace`. Parser Saxes từ chối DTD, sai namespace, nested markup trong DC, độ sâu≥32, >50.000 nodes; UTF-8 fatal. Đây là parser subset, không tuyên bố full XSD validation.

Default client: **2.000.000 byte tổng toàn harvest**, tối đa10 trang, timeout10s toàn harvest; configurable ceilings10.000.000 byte/100 trang/60s. Token tối đa4096 ký tự; hết page budget không trả tập partial. Dedup theo OAI header identifier, metadata trùng mâu thuẫn gây lỗi; tombstone thắng duplicate. Identify `deletedRecord` có thể no/transient/persistent: chưa đo runtime, không giả định persistent.

Merge (`metadataMerge.ts`): chỉ `dc:identifier` là URL canonical hợp lệ khớp **chính xác** article.urlPublished sau cùng phép public-base translation. Không match title, suffix ID, creator hay tự bỏ locale. URL trùng giữa hai record bị coi ambiguous. Tombstone không enrich; không xóa/thêm article REST. `dc:description`/`dc:subject` giữ value + optional lang; abstract chỉ điền khoảng trống cho ngôn ngữ explicit và duy nhất, không ghi đè REST. Không gán vi/en theo thứ tự. OAI lỗi làm metadata unavailable, vẫn giữ bài projection hợp lệ.

Nguồn OJS OAI có query published submission/current publication/published issue/enabled journal/enableOai và tombstones, nhưng không tương đương predicate ownership/p.status của projection. OAI không cấp quyền PDF; không dùng làm fallback resurrect bài đã rút.

## 7. P1 catalog — interface nội bộ, KHÔNG HTTP

Nguồn `src/lib/catalog/{catalog,projectionSource,postgres}.ts`, `integrations/portal-catalog/schema.sql`.

```ts
// Trích kiểu thực tế; không phải response endpoint.
type CatalogArticle = {
  journalPath: string; id: number; publicationId: number; issueId: number;
  title: Record<string,string>; authorsString: string;
  datePublished: string; urlPublished: string;
};
type Snapshot = {
  journal: string; observedAt: number; expiresAt: number;
  articles: CatalogArticle[];
};
```

`CatalogStore`: `acquire(journal,now,leaseMs): Promise<string|null>`, `publish(token,snapshot,now)`, `fail(journal,token,now)`, `purge(journal)`, `read(journal,now): Promise<Snapshot|null>`. Milliseconds epoch; null read nghĩa unavailable/expired, khác snapshot articles=[] hợp lệ. `ProjectionSource(journal,signal)` trả public DTO[]. `synchronize(...)` trả `skipped|published|failed`.

Lease120s, source deadline90s kiểm tra giữa request (không abort ngay request 10s đang chạy), exponential backoff tối đa120s, TTL240s từ lúc bắt đầu source read. Failure không gia hạn TTL. Publish atomic replace gồm xóa bản ghi vắng mặt; fence token ngăn writer cũ. Purge journal hủy token/xóa active records nhưng lần sync sau có thể repopulate nếu nguồn còn public; **chưa có durable emergency hold**.

Source P1 opt-in projection, một trang issue list, tối đa50 issues/20.000 articles, detail tuần tự, không OAI. Catalog hiện không giữ issue DTO, cover, DOI, abstract, author objects hay license. Validator hiện kiểm tra thời gian/identity/count, không phải full sanitizing schema cho mọi string; P2 không được coi interface type là validation runtime đầy đủ.

PostgreSQL adapter inject `SqlDatabase.query` và `transaction(callback)` phải pin cùng connection/rollback khi throw. Bảng `portal_catalog.journal` giữ lease/TTL; `article` khóa `(journal,id)`, publication_id, payload JSONB, tsvector, GIN. Search là method thêm của PostgresCatalog, không có trong CatalogStore: `search(approved,query,now,offset=0)`, query≤200 ký tự, registry≤150, offset integer0..1000, LIMIT20, order journal/id, chỉ snapshot chưa hết hạn; `simple` FTS không phải tuyên bố linguistic Vietnamese ranking. SQL dùng parameter binding.

**UNVERIFIED/BLOCKED:** chưa driver/pool/runtime DB, chưa apply schema, chưa nối UI/reader/scheduler vận hành; không `/api/catalog/search`. MemoryCatalog chỉ reference test. Benchmark memory không chứng minh PostgreSQL/HTTP500RPS. Chỉ DB portal riêng sau phê duyệt, không OJS DB; role reader SELECT/writer tối thiểu, statement_timeout5s/lock_timeout2s cần cấu hình/test thật.

## 8. Hợp đồng metadata P2 — tất cả PROPOSED

Không chốt URL v2 trước review plugin hook, pagination và migration. Tên contract dự kiến `public-publications-v2`, **chưa được consumer v1 chấp nhận**. Không tự thêm `/journals`, `/articles/{id}` hoặc `/galleys` vào danh mục endpoint implemented.

### Quy tắc chung

Mọi field phải gắn identity journal/submission/currentPublication; chỉ projection allowlist từ nguồn công khai đủ điều kiện. Chuỗi rỗng/null/thiếu không biến thành giá trị thật. Đề xuất optional omitted khi unknown/not public, array rỗng chỉ khi nguồn xác nhận không có phần tử; trạng thái lỗi nguồn riêng với empty. Giữ provenance/sourceVersion/observedAt trong tầng nội bộ phục vụ audit, không đưa private URLs/IDs/log vào public DTO. Không tự dịch metadata thiếu locale, không suy ngày nhận/chấp nhận từ datePublished. Escape/sanitize trước HTML/JSON-LD/meta tags.

| Field dự kiến | Nguồn cần đọc/review | Visibility/privacy | Unknown/validation/version |
|---|---|---|---|
| journal `{path,id,name,abbreviation,publisher,url}` | context đã duyệt, schema context/localized settings công khai | chỉ enabled/public context; không toàn bộ settings/contact | giữ path identity; name thiếu không giả tên chính thức; migration khỏi `name:path` |
| `issn:{print?,online?}` | OJS context printIssn/onlineIssn | journal identity công khai | normalize/check digit, phân biệt print/online; không tự cấp ISSN từ tên |
| `doi` ở đúng article/issue | current publication/issue getDoi + DOI object | đã public đúng entity; không dump deposit state | syntax/URL `https://doi.org/{doi}` không chứng minh đã đăng ký; không lấy issue DOI cho article; đối chiếu agency sau phê duyệt |
| `license:{url,label?,copyrightHolder?,copyrightYear?}` | publication licenseUrl/copyright fields; review fallback context nếu OJS công khai rõ | theo publication hiện hành; không suy từ OA flag/giấy phép website | thiếu thì ẩn; URL allowlist/safe scheme; không hard-code Creative Commons |
| `authors:[{displayName,givenName?,familyName?,affiliations?,orcid?}]` | author objects của publication hiện hành, thứ tự nguồn | tuân hideAuthor và quyết định public affiliation; loại email, user ID, account, biography/private settings | không tách authorsString bằng dấu phẩy thành author objects; không đoán họ/tên/affiliation; fallback display string v1 |
| `authors[].orcid` | author.orcid công khai, không user discovery | chỉ identifier; không OAuth access/refresh token/scope | kiểm tra dạng URI/checksum; không gắn badge authenticated từ chuỗi đơn thuần; không tìm theo tên để tự ghép |
| `abstract:Record<locale,string>` | publication abstract; OAI descriptions chỉ fill gaps exact identity | public current publication, sanitize HTML | locale explicit, không flatten mất ngôn ngữ; mô tả OAI không mặc nhiên toàn bộ là abstract chuẩn |
| `keywords:Record<locale,string[]>` | publication keywords/controlled vocab; OAI subjects có provenance | không taxonomy nội bộ/private | không tách dấu phẩy nếu nguồn chỉ một chuỗi; giữ unknown lang riêng; dedup không mất nghĩa |
| `galleys:[{id,label,locale?,mimeType?,url}]` | galley/current publication + reader entitlement OJS | **chỉ sau kiểm chứng quyền anonymous tương ứng**; không file path/submissionFileId/token/private download | default omit; không dựng URL từ ID/file; URL external cần policy riêng; entitlement thay đổi phải invalidate |

Các candidate source trên là vị trí model/schema, **không phải bằng chứng trường đang populated hoặc API anonymous có sẵn**. Crossref chỉ có thể corroborate DOI/metadata, không override OJS visibility, không suy license của bài từ license metadata endpoint. ORCID integration mới/read OAuth là công việc riêng; P2 ban đầu chỉ hiển thị identifier nguồn public đã xác minh, không tự gọi/ghi profile.

Galley không được triển khai bằng `published=true ⇒ free PDF`. OJS ArticleHandler kiểm tra restrictArticleAccess, subscriptions/domain/IP/user/purchase/membership và preview roles. Public snapshot dùng chung không được cache entitlement cá nhân/IP của một request. Với quyền chưa rõ, chỉ cung cấp canonical landing link “Xem tại OJS”, không nút PDF hoặc isAccessibleForFree=true.

### Ví dụ hình dạng P2 synthetic, KHÔNG response hiện hành

```json
{
  "contract": "public-publications-v2",
  "journal": {"path":"demo","name":{"vi":"Tạp chí minh họa"}},
  "article": {
    "id":101,"publicationId":201,"issueId":301,
    "title":{"vi":"Bài minh họa"},
    "urlPublished":"https://journals.example.org/index.php/demo/article/view/example",
    "authors":[{"displayName":"Tác giả minh họa"}],
    "abstract":{"vi":"Nội dung tổng hợp để minh họa schema."},
    "keywords":{"vi":["minh họa"]}
  }
}
```

Cố ý bỏ DOI/ISSN/ORCID/license/galleys vì ví dụ không có nguồn xác minh; không đặt identifier giả giống dữ liệu đã đăng ký.

## 9. Tương thích và migration đề xuất

1. Chốt JSON schema allowlist + unknown/error semantics + limits trước code. Mọi field ngoài allowlist không serialize; metadata public không đồng nghĩa toàn bộ model public.
2. Giữ v1 phục vụ consumer cũ; version negotiation/path riêng cần quyết định. Consumer hiện so exact contract v1 nên đổi marker in-place sẽ làm lỗi. Không silent fallback v2 sang stock authenticated API/OAI-only.
3. Contract tests v1/v2, đặc biệt hideAuthor/hideTitle, current publication, cross-context và unknown fields. V2 cần lookup/paging bounded được review nếu dùng cho P1 scale, không hứa endpoint này đã có.
4. Migrate catalog schema/DTO có version rõ và backfill từ public projection; không copy raw privileged JSON. Reader phải nhận biết version và expiry; schema rollback không hồi sinh snapshot cũ đã rút. Không nối v2 vào UI khi P1 runtime gates chưa đóng.
5. Citation/SEO/ScholarlyArticle dùng cùng DTO kiểm chứng; không tạo DOI/license/author meta giả. Chuyển consumer legacy status7 sang mô hình public mới theo từng caller; chưa xóa adapter trong task này.
6. Quan sát an toàn theo outcome/latency/count, không payload/query cá nhân/token. Cutover opt-in sau review, positive/negative/live và withdrawal tests; rollback về v1 vẫn phải giữ visibility hiện hành.

## 10. Nguồn phiên bản và tài liệu chính thức

Đọc source cài tại `C:\xampp\htdocs\ojs` ở chế độ read-only; không đọc config.inc.php, DB hay private files. `dbscripts/xml/version.xml:13–18` xác nhận source **3.5.0.6**, tag **3_5_0-6**; không xác nhận upgrade state DB.

| Vị trí chính xác tương đối từ OJS root | Vai trò cần giữ khi triển khai P2 |
|---|---|
| `lib/pkp/classes/core/APIRouter.php:104–120` | hook `APIHandler::endpoints::plugin`, dispatch plugin controller; registration API phụ thuộc version |
| `plugins/generic/publicPublications/PublicPublicationsPlugin.php` | GenericPlugin đăng ký controller độc lập; không mở stock IssueController |
| `api/v1/issues/IssueController.php`; `lib/pkp/classes/security/authorization/UserRolesRequiredPolicy.php`; `lib/pkp/classes/middleware/PolicyAuthorizer.php` | Chuỗi authorization stock, nguồn lịch sử được ghi trong API_ENDPOINTS |
| `schemas/context.json:199,212`; `lib/pkp/schemas/context.json` | print/online ISSN, localized journal/public settings candidates |
| `lib/pkp/schemas/publication.json:16,73,193,227`; `lib/pkp/classes/publication/PKPPublication.php:375` | abstract/copyright/keywords/licenseUrl/getDoi candidates |
| `lib/pkp/schemas/author.json:53,67,91`; `lib/pkp/classes/identity/Identity.php:247` | given/family name, ORCID; không dùng user schema làm public author API |
| `classes/issue/Issue.php:316`; `classes/submission/Submission.php:149`; `lib/pkp/classes/submission/Representation.php:115` | DOI/galley model, chưa phải entitlement |
| `pages/article/ArticleHandler.php:532–619` | `userCanViewGalley`, đọc lại trực tiếp phiên này; entitlement riêng |
| `pages/oai/OAIHandler.php`; `classes/oai/ojs/OAIDAO.php` | OAI enablement/query/tombstones; phân tích chi tiết từ OJS_API_CONTEXT |

Không dựa tên hook/method của bản OJS khác; khi upgrade phải kiểm tra lại source, schema, authorization và contract. Những vị trí metadata tìm thấy qua source/schema không thay thế review đầy đủ cách getter/public rendering hoạt động.

| Tài liệu chính thức | Kết quả truy cập phiên này |
|---|---|
| https://docs.pkp.sfu.ca/dev/plugin-guide/en/ | **BLOCKED nội dung**: trang Anubis challenge, không coi đã đọc guide |
| https://github.com/pkp/ojs/blob/3_5_0-6/api/v1/issues/IssueController.php | Link tagged tham khảo lịch sử; **NOT FETCHED** phiên này; ưu tiên installed source |
| https://www.openarchives.org/OAI/openarchivesprotocol.html | FETCHED: protocol2.0, Identify/deletedRecord/errors/token |
| https://www.crossref.org/documentation/retrieve-metadata/rest-api/ | FETCHED: REST public metadata; `/works/{doi}`, `/journals/{issn}` là **Crossref**, không OJS/portal; không gọi dữ liệu thật |
| https://info.orcid.org/documentation/integration-guide/ | FETCHED: integration/API version/permissions; không gọi API profile hoặc OAuth |
| https://nextjs.org/docs/app/getting-started/route-handlers | URL chính thức, **NOT FETCHED web**; đã đọc bản cài `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md`, gồm Cache Components |

Không có sự cố Next mới được xác minh trong lượt tài liệu; không có ứng viên agent-feedback cần gửi. Các khó khăn PKP challenge không phải lỗi Next.

## 11. Mẫu operator GET anonymous — chưa thực thi

Thay host/journal/ID bằng **nguồn công khai đã duyệt**, không lấy từ bí mật; `demo` không được plugin hiện tại cho phép. Dùng `curl.exe -q` để bỏ curlrc, không -L, không cookie/token, không Authorization. Mẫu đầu chỉ kiểm tra status/headers và bỏ body, **không chứng minh payload/merge**. Trên Windows `NUL`; hệ khác thay đích bỏ body phù hợp.

```powershell
curl.exe -q --max-time 10 --max-redirs 0 -sS -D - -o NUL "https://journals.example.org/index.php/demo/api/v1/publicPublications/issues?count=1&offset=0"
curl.exe -q --max-time 10 --max-redirs 0 -sS -D - -o NUL "https://journals.example.org/index.php/demo/api/v1/publicPublications/issues/101"
curl.exe -q --max-time 10 --max-redirs 0 -sS -D - -o NUL "https://journals.example.org/index.php/demo/api/v1/publicPublications/issues?count=0"
curl.exe -q --max-time 10 --max-redirs 0 -sS -D - -o NUL "https://journals.example.org/index.php/demo/api/v1/publicPublications/issues/abc"
curl.exe -q --max-time 10 --max-redirs 0 -sS -D - -o NUL "https://portal.example.org/api/ojs/issues?journal=demo&page=1&perPage=20"
curl.exe -q --max-time 10 --max-redirs 0 -sS -D - -o NUL "https://portal.example.org/api/ojs/users?journal=demo"
curl.exe -q --max-time 10 --max-redirs 0 -sS -D - -o NUL "https://portal.example.org/api/health"
```

Readiness chỉ từ loopback/operator network được duyệt; không mở endpoint ra internet để thử. Với OAI, dưới đây cũng bỏ body; cần phiên đọc XML riêng có kiểm soát để kiểm chứng namespace/errors/merge, chỉ ghi summary không raw XML/adminEmail.

```powershell
curl.exe -q --max-time 10 --max-redirs 0 -sS -D - -o NUL "https://journals.example.org/index.php/demo/vi/oai?verb=Identify"
curl.exe -q --max-time 10 --max-redirs 0 -sS -D - -o NUL "https://journals.example.org/index.php/demo/vi/oai?verb=ListRecords&metadataPrefix=oai_dc"
curl.exe -q --max-time 10 --max-redirs 0 -sS -D - -o NUL --get --data-urlencode "verb=ListRecords" --data-urlencode "resumptionToken=SYNTHETIC-NOT-A-REAL-TOKEN" "https://journals.example.org/index.php/demo/vi/oai"
```

Token mẫu không hợp lệ, không kỳ vọng200 metadata. Không đoán ID private hoặc thay access setting để tạo negative fixture; operator phải cấp tập fixture đã biết và phạm vi thử.

## 12. Cổng trước P2 và ma trận nghiệm thu

P0 còn mở: negative live đầy đủ, withdrawal/current-publication switch, restricted/disabled/unapproved contexts, browser pinned/CI thực, duyệt legal/contact, backup/restore và release approval. P1 còn mở: DB portal riêng/driver/pool/transaction tests, reader UI/worker global budget, durable purge hold, bounded lookup, tải HTTP150k/500RPS. Việc viết tài liệu **không đóng** cổng nào; P2 metadata không được làm mất ưu tiên visibility/expiry.

| Nhóm acceptance cần có | Kỳ vọng | Trạng thái phiên tài liệu |
|---|---|---|
| v1 positive hai journal | payload đúng allowlist/contract, isolation hai chiều | NOT RUN live |
| malformed/count/offset/oversize |400/404/413 đúng boundary; không truncate | NOT RUN |
| private/unpublished/withdrawn/old publication | không JSON/HTML/SEO/citation leak; OAI không resurrect | BLOCKED: fixture/staging phê duyệt |
| context restricted/disabled/unapproved | denial trước và trong handler; kiểm tra headers thực | BLOCKED: fixture/phê duyệt |
| P2 metadata missing/null/locale | ẩn unknown, không đoán; author order/hide flags; DOI/ORCID validation | PROPOSED, NOT RUN |
| OAI Identify/errors/token/deleted/ambiguous URL | không merge sai, giới hạn byte/page/time, noRecordsMatch khác lỗi | NOT RUN mới; có mã/test lịch sử |
| galley private/subscription/IP/payment | không public URL trái quyền; không shared-cache entitlement | BLOCKED trước triển khai galley |
| PostgreSQL atomic/purge/fencing/expiry/crash | đúng read consistency, không gia hạn stale/revive | BLOCKED DB/runtime |
| compatibility v1/status7 và migration v2 | không đổi ngữ nghĩa upstream3, không break caller ngầm | PROPOSED tests |
| UI/SEO/citation VI/EN | cùng public DTO, sanitized, thiếu dữ liệu trung thực | NOT RUN |
| unit/PHP/typecheck/lint/build/browser/load | chạy lại khi triển khai code; không tái dùng PASS cũ | NOT RUN trong task chỉ tài liệu |

Kiểm tra của phiên này: đọc source/schema/docs và fetch tài liệu chính thức như bảng trên; **không probe live OJS/portal**, không chạy test/build vì không đổi code. Diff whitespace được ghi ở TEST_REPORT sau khi thực hiện. Không coi những giới hạn hiện tại là lời hứa endpoint/SLA P2.
