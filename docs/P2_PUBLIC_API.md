<<<<<<< Updated upstream
# Public OJS projection contract

## v2 — Phase 1 PDF entitlement
`GET /{journal}/api/v1/publicPublications/articles/{positiveInteger}/pdf` performs a fresh anonymous entitlement check and returns `Cache-Control: no-store`.

Allowed response: `{ "contract":"public-publications-v2", "available":true, "viewerUrl":"…/article/view/{article}/{galley}", "articleUrl":"…/article/view/{article}" }`.

Missing, cross-journal, withdrawn/non-current, restricted/login-required, subscription/payment-only, remote, absent, or non-PDF galleys are indistinguishable `404 {"error":"Not available"}`. The endpoint never emits file IDs, paths, tokens, payment state, workflow fields, or raw file URLs. v1 issue list/detail remain unchanged.


## Browser gate
Playwright production PASS 8/8: live denial, BFF 404, synthetic allowed/recheck/viewer, stale denial VI/EN tr�n desktop v� 375px. URL viewer c� th? canonical-redirect th�m locale OJS nhung ph?i gi? d�ng origin/journal/article/view path.
=======
# Hợp đồng public metadata P2 — triển khai cộng thêm trên v1

Ngày rà soát: 2026-12-10. Schema máy đọc: [`public-publications-v1.schema.json`](public-publications-v1.schema.json).

## Quyết định tương thích

Giữ marker `public-publications-v1` vì endpoint, envelope, visibility và phân trang không đổi; metadata P2 là trường **optional cộng thêm** và consumer v1 hiện đọc allowlist. Không đổi marker in-place thành v2 vì consumer hiện từ chối contract khác. Một v2 chỉ cần khi thay pagination/lookup/error/required fields. Trạng thái này là **IMPLEMENTED trong source**, chưa đồng nghĩa plugin đang chạy đã được deploy/copy.

## Trường và ngữ nghĩa

- `authors`: tối đa 100; tên 500 ký tự; tối đa 20 affiliation/tác giả, 1.000 ký tự/mục. Không chiếu email, user/account ID, biography hoặc token.
- `orcid`: URI HTTPS có checksum ISO 7064 MOD 11-2 hợp lệ. Đây chỉ là identifier nguồn upstream công khai, **không phải OAuth/identity verification**; không có `orcidVerified`.
- `abstract`: tối đa 8 locale, 20.000 ký tự/locale.
- `keywords`: tối đa 8 locale, 100 mục/locale, 500 ký tự/mục. Chuỗi nguồn được giữ là một mục, không tự tách dấu phẩy.
- DOI nhận value, `doi:` hoặc URL doi.org, chuẩn hóa thành value `10....`; giới hạn 255, từ chối query/hash/whitespace/control-like delimiters. Cú pháp không chứng minh DOI đã đăng ký.
- ISSN phải qua checksum; giữ print/online riêng. License chỉ nhận HTTP(S) không credentials; license metadata không cấp quyền tải galley.
- Payload toàn response vẫn tối đa 1 MiB, detail tối đa 200 bài; list `count` 1..100, `offset` 0..9900.

## Ví dụ synthetic an toàn

```json
{"contract":"public-publications-v1","itemsMax":0,"items":[]}
```

```json
{
  "id": 101,
  "submissionId": 101,
  "status": 3,
  "issueId": 12,
  "sectionId": 3,
  "title": {"vi": "Bài minh họa tổng hợp"},
  "datePublished": "2026-01-01",
  "urlPublished": "https://journals.example.org/index.php/demo/article/view/synthetic",
  "authors": [{"displayName": "Tác giả minh họa"}],
  "abstract": {"vi": "Nội dung tổng hợp, không phải dữ liệu live."},
  "keywords": {"vi": ["minh họa"]},
  "identifiers": []
}
```

Cố ý không tạo ORCID/DOI/ISSN/license giả. Error công khai: 400 `Invalid pagination`; 404 `Not available`; 413 `Projection article limit|Projection size limit`. Lỗi route/policy trước controller còn phụ thuộc OJS và cần nghiệm thu live.

## Bằng chứng và phần chưa xác minh

- **IMPLEMENTED/source + synthetic:** checksum/normalization/bounds, current publication/status/context/section predicates, hideAuthor, không galley, schema và unit/PHP tests.
- **LIVE read-only:** chỉ status list/malformed/pagination/OAI Identify trên hai journal; không đọc/lưu payload riêng tư.
- **BLOCKED:** withdrawn, old current publication, unapproved/restricted/disabled context, private galley và metadata P2 live vì chưa có fixture/staging được duyệt. Không thay publication/access để tạo test.
- PostgreSQL catalog vẫn BLOCKED: repository chưa có driver/pool hay DB portal riêng/test transaction; không thêm worker/driver dựa trên DB tưởng tượng.
>>>>>>> Stashed changes
