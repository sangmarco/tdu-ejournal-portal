# Decision log
- D28 (2026-12-10): UI chỉ hiển thị và xuất metadata có trong projection công khai/OAI đã xác minh. Gỡ tuyên bố giấy phép CC BY-NC hard-code; DOI, license, author objects/ORCID và galley/PDF tiếp tục bị ẩn đến khi contract công khai cung cấp trường tùy chọn và URL entitlement-backed. Canonical portal và JSON-LD bài báo được tạo từ route/DTO công khai, không gọi OJS trực tiếp từ browser.
- D20 (2026-12-09): Landing bỏ thanh tìm kiếm khỏi content nhưng giữ tìm kiếm header. CTA gửi bài đặt trong sidebar bài mới nhất. Banner nhỏ dùng ảnh derivative riêng nhằm tránh cùng URL Next Image với hero.
- D21 (2026-12-09): Landing hiển thị 1000 bài báo Việt Nam, 600 bài báo quốc tế, hạng 100 Việt Nam và hạng 6.969 thế giới về Giáo dục chất lượng / THE Impact Rankings – SDG 4 theo số liệu/ảnh người dùng cung cấp. Đây không phải số đếm trực tiếp từ OJS hay xếp hạng đã xác minh từ THE; không thêm năm nếu chưa có nguồn. Hình nửa quả cầu là họa tiết trang trí.
- D22 (2026-12-09): Khu vực bài mới ưu tiên tối đa hai bản ghi OJS công khai. Chỉ khi chưa có bài, hiển thị hai nội dung minh họa từ ảnh demo; phải ghi rõ không phải ấn phẩm/dữ liệu TDU và vô hiệu hóa nút PDF/trích dẫn. Không để mẫu giả thành dữ liệu bài báo thật.
- D23 (2026-12-09): Không hiển thị gallery bìa demo riêng nếu hai ảnh đã xuất hiện trong fallback bài báo minh họa; tránh lặp ảnh và kéo dài Landing không cần thiết.
- D24 (2026-12-09): Không hiển thị section Danh mục tạp chí trên Landing theo yêu cầu người dùng; giữ nguyên route/trang danh mục riêng và việc tải registry cần cho bài OJS.
- D25 (2026-12-10): Sidebar Landing theo Figma, hai thẻ nhận diện trường/khoa đồng nhất và responsive, bảo đảm nội dung không tràn.
- D26 (2026-12-10): Chân trang Landing được người dùng duyệt với logo và khối thông tin cùng lề trái, hai tiêu đề chính thẳng hàng; email một hàng ở màn hình rộng, tự xuống dòng ở màn hẹp để không lấn bản đồ.
- D27 (2026-12-10): Đầu trang dùng chữ điều hướng 16px; mục “Tác giả & Phản biện” là liên kết trực tiếp đến hướng dẫn tác giả, không dùng danh sách xổ xuống.
- D19 (2026-12-09): Tích hợp banner và logo do người dùng cung cấp vào Landing/header. Các ảnh trong `public/images/mock-demo/` không được gán làm bìa của bản ghi OJS; chỉ hiển thị trong vùng minh họa có thông báo không phải ấn phẩm TDU. Quả địa cầu là họa tiết trang trí.
- D18 (2026-12-09): Ban đầu dùng monogram TDU khi chưa có logo chính thức; D19 ghi nhận đã thay bằng logo được cung cấp. Theo xác nhận của người dùng, hiển thị nút Đăng nhập/Đăng ký nhưng để disabled khi chưa có URL OJS hợp lệ; không dùng liên kết localhost. Mục Tác giả & Phản biện mở các route hướng dẫn hiện có.
- D17 (2026-12-09): Landing page Figma dùng dữ liệu công khai có kiểm chứng thay vì số liệu/xếp hạng/bài mẫu trong mockup. Thống kê journal lấy từ registry đã duyệt; thống kê bài chỉ hiển thị khi toàn bộ journal đọc thành công. Ban đầu giữ placeholder tại banner node `8:206` (1481×744); D19 ghi nhận banner đã được tích hợp. Không thêm giả lập PDF/DOI.
- D16 (2026-11-26, live integration): Deployed and activated independent GenericPlugin `publicPublications` in `C:\xampp\htdocs\ojs\plugins\generic\publicPublications` for pilot context `tapchi1`.
  - Registered via `APIHandler::endpoints::plugin` (`function ($hook, $router)` in OJS 3.5.0.6).
  - Controller `PublicPublicationsController` extends `PKPBaseController` with `authorize()` returning true and fail-closed `Visibility::context()`.
  - `Visibility::context()` handles `publishingMode` defaulting to 0 (OPEN) when null in OJS DB.
  - Endpoints live and verified anonymously without authentication:
    - `GET /tapchi1/api/v1/publicPublications/issues` -> 200 OK (`contract: "public-publications-v1"`).
    - `GET /tapchi1/api/v1/publicPublications/issues/1` -> 200 OK (returns issue detail with 2 published articles).
  - Negative security verification passed: non-existent journal yields 404, invalid issue id yields 404, malformed pagination yields 400 Bad Request.
  - Live Next.js service integration verified: `issueList`, `issueDetail`, and `journalArticles` (merging live REST articles with live OAI metadata) succeed end-to-end.
- D15 (2026-11-26): Evaluated user-provided reference PDF (`D:\WEBSITE TAP CHI - SANG KIEN NCKH\g.pdf`, 151 pages, Sao Do University thesis on a standalone Laravel+React journal system). Concluded that a custom standalone rebuild discarding OJS does not fit TDU's architectural requirement to aggregate multiple existing OJS journals while preserving OJS 3.5.0.6 as the publication system of record. Retained Next.js portal aggregation architecture with OJS backend projection.
- D13 (2026-11-26, verified diagnosis / proposal implemented in D16): installed OJS 3.5.0.6 intentionally denies anonymous stock issue REST through global policy and route middleware. Do not weaken stock authorization, introduce admin tokens, or assume a public-access setting fixes it. Proposed independent GenericPlugin publicPublications controller uses APIHandler::endpoints::plugin and registerPluginApiControllers, explicit public DTOs and strict current-publication/journal ownership checks. Owner approval received ("tiếp tục thực hiện"). Implemented and verified in D16.
- D14 (2026-11-26): source and HTTP reachability are separate from integration acceptance. OAI's installed query checks published submission/issue and enabled/OAI-enabled journal but not explicit p.status or issue/section context equality; retain exact-current-publication/ownership validation and no OAI-only fallback. HTML landing access does not prove galley entitlement.
- D01: Preserve OJS as system of record; portal read-only, submit/review/editorial links return to correct OJS journal.
- D02: Retain Next.js/TypeScript modular monolith, no new framework or database initially.
- D03: Configured OJS_PUBLIC_JOURNALS registry now because contexts requests denied; automatic discovery deferred, only opt-in public paths.
- D04: Use published issue list/detail, not unavailable submissions/sections APIs; exact current publication matching. OAI supplements metadata rather than overriding publication visibility.
- D05: Anonymous server-side reads preferred; no admin token in browser or proxy. User directory proxy disabled. Fail closed on uncertain publication visibility.
- D06: Keep wireframe journal layout and extend separate portal level. No invented ISSN/DOI/statistics/PDF availability.
- D07: Keep feature branch separate, preserve main; shared docs are portable project memory, not implicit cross-tool conversation memory.
- D08: Preserve existing legacy status adapter temporarily; migrate UI to public DTOs before removing it. Installed OJS source now confirms STATUS_PUBLISHED=3 (2026-11-26); status 7 remains display-only.
- D09 (2026-11-26): Use saxes namespace-aware parsing; reject DTDs and redirects. Configure a directly verified OAI locale endpoint rather than following arbitrary redirects. OAI enrichment is optional and off by default; its failure never suppresses REST-confirmed records.
- D10: Merge only exact canonical reader URL identities after the same approved public-base transformation. Preserve explicit xml:lang; unlabelled descriptions stay unlabelled. No numeric-ID/title guessing and no OAI-only publication fallback when REST is denied.
- D11: Retain Cache Components; replace incompatible dynamic exports with loading/Suspense boundaries. New public metadata is rendered as React text, not raw HTML.
- D12: Portal navigation exposes working directory/search routes; retain legacy pages for staged migration but remove unverified footer contacts/policy links. Do not claim full wireframe acceptance until live and responsive tests pass.

<<<<<<< Updated upstream
- D28 (2026-12-14): PDF ch? hi?n sau entitlement anonymous do OJS ch?ng minh; click ki?m tra l?i no-store v� m? viewer OJS. 404 che m?i l� do t? ch?i; Phase 2 ho�n.
=======
## 2026-12-14 � s�u h?ng m?c theo r� so�t ?nh
- HO�N T?T (1): t�m t?t OJS du?c chuy?n HTML sang van b?n thu?n cho UI, metadata v� JSON-LD; lo?i n?i dung script/style/template, gi?i m� entity v� gi?i h?n d? d�i metadata. C� ki?m th? XSS/th?/entity.
- HO�N T?T (2): tr�ch d?n d�ng `journal.name` t? registry c�ng khai d� c?u h�nh, kh�ng d�ng technical path v� kh�ng t? d?t t�n.
- HO�N T?T (3): canonical, Open Graph, JSON-LD v� URL tr�ch d?n d�ng URL Portal tuy?t d?i t? `NEXT_PUBLIC_SITE_URL`; localhost ch? fallback development, production thi?u c?u h�nh s? fail r� r�ng; layout d�ng `metadataBase` theo hu?ng d?n Next 16.4.6.
- �� X�C MINH (4): ti�u d?/t�c gi? hi?n t?i d?n t? projection/OAI OJS th? nghi?m; kh�ng s?a d? li?u xu?t b?n. M?i thay d?i n?i dung ph?i th?c hi?n t?i OJS.
- HO�N T?T (5): DOI/license/ORCID ch? hi?n khi gi� tr? ngu?n qua ki?m tra h?p l?; ki?m th? optional/invalid hi?n c� d?t.
- HO�N T?T (6): n�t ch? m? landing OJS, kh�ng t?o PDF/galley; UI n�i r� t?p to�n van ch? xu?t hi?n khi quy?n truy c?p cho ph�p.
- Ki?m tra: `npm test` �?T 37/37; `npx tsc --noEmit` �?T; targeted ESLint �?T; `npm run build` �?T 63 trang; live probe ch? d?c �?T 12/12. `npm run lint` to�n repo FAIL do 15 l?i require + 1 warning c� s?n trong `.github/prompts/**`. PHP BLOCKED do `php` kh�ng c� trong PATH. Browser BLOCKED do package `playwright` kh�ng du?c c�i. Kh�ng d?i DB/env c?c b?/publication/access, kh�ng commit/push/merge/deploy.
>>>>>>> Stashed changes
