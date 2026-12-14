<<<<<<< Updated upstream
# Hướng dẫn kiểm tra UI trực tiếp

## Phase 1 PDF
1. Mở trang chi tiết bài VI/EN ở 1440, 1024, 768 và 375px.
2. Bài không có quyền PDF công khai không được hiện nút PDF.
3. Nếu nút hiện, nhấn nút: Portal gọi lại BFF `GET /api/pdf-access/{journal}/{article}` với `no-store`; khi được phép, tab mới phải là OJS `article/view`, không phải `article/download` hay URL Portal.
4. Với mock BFF trả 404, thông báo bản địa hóa phải xuất hiện và liên kết “Xem bài trên OJS/View article on OJS” hoạt động.
5. Không thay đổi dữ liệu xuất bản/quyền truy cập trong OJS để tạo fixture.


## T? d?ng h�a d� ch?y
`npx playwright test` tr�n production port 3117: PASS 8/8; hai project Chromium desktop VI v� Chromium 375px EN. Kh�ng c?n thay d?i d? li?u OJS.
=======
# Hướng dẫn kiểm thử UI trực tiếp với dữ liệu OJS live

Ngày cập nhật: 10/12/2026. Thực hiện trên máy có OJS localhost và cấu hình portal hiện hành; không cần đăng nhập, không thay DB/publication/access.

## 1. Khởi động và tuyến cần mở

1. Xác nhận cổng dự kiến còn trống, sau đó chạy `npm run dev -- --port 3102` (hoặc một cổng trống khác). Chỉ dừng đúng tiến trình vừa khởi động.
2. Mở lần lượt ở VI và EN:
   - `/vi`, `/en`
   - `/vi/journals/tapchi1`, `/en/journals/tapchi1`
   - `/vi/journals/tapchi1/issues/1`, `/en/journals/tapchi1/issues/1`
   - `/vi/journals/tapchi1/articles/1`, `/en/journals/tapchi1/articles/1`
   - `/vi/journals/tapchi2`, `/en/journals/tapchi2` và số/bài được liên kết thật từ trang tạp chí.
   - `/vi/search`, `/en/search`.
3. Dùng Responsive Design Mode ở 1440, 1024, 768 và 375 px. Kỳ vọng: không tràn ngang; header/menu, breadcrumbs, thẻ bài, abstract, từ khóa và sidebar đọc được; VI/EN giữ đúng route.

## 2. Dữ liệu và hành vi kỳ vọng

- Chỉ bài/số công khai từ hai journal được duyệt xuất hiện. Không có DOI, ORCID, license, abstract hoặc keywords thì trường tương ứng phải ẩn hoặc báo chưa có; không tạo giá trị giả.
- Nếu payload có DOI/license/structured authors/ORCID/keywords thì trang bài hiển thị đúng giá trị. ORCID là liên kết định danh nguồn, không phải tuyên bố đã xác minh danh tính.
- Nút “Đọc toàn văn trên OJS” chỉ tới landing page bài công khai. Không được có nút PDF/galley nếu payload không có URL đã qua kiểm tra entitlement.
- Thử tìm từ khóa có thật và chuỗi chắc chắn không có; trạng thái kết quả/rỗng phải rõ ràng.

## 3. DevTools và metadata

1. Network: reload không đăng nhập; các route portal phải 200. Endpoint public projection list/detail phải 200 và có `contract: public-publications-v1`; không có Bearer/API key/cookie bắt buộc.
2. Console: không có lỗi React/Next, mixed-content hoặc CSP.
3. Elements/Console trên trang bài:
   - Có canonical trỏ về route Portal hiện tại, không trỏ canonical sang OJS.
   - Kiểm tra `document.querySelector('link[rel="canonical"]')?.href`.
   - Kiểm tra `JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent)`.
   - `@type` là `ScholarlyArticle`; mỗi structured author là một `Person`. Không được biến cả chuỗi tác giả ghép thành một `Person`.
   - `citation_author` lặp theo từng structured author; DOI/license/keywords chỉ có khi payload thật cung cấp.

## 4. Kiểm thử âm an toàn

- Mở article ID `abc`, `0`, số rất lớn và journal không được cấu hình: kỳ vọng 404, không lộ payload upstream.
- Gọi projection với `count=101` hoặc offset sai: kỳ vọng 400; `/issues/abc`: 404.
- Thử issue ID của `tapchi1` dưới `tapchi2` và ngược lại: kỳ vọng 404.
- Tắt OAI hoặc gây lỗi OAI trong môi trường thử riêng: bài REST đã xác nhận vẫn hiển thị; chỉ metadata tùy chọn biến mất.

## 5. Hoàn tác plugin

Bản sao trước deploy nằm ngoài repository tại `C:\Users\Admin\AppData\Local\Temp\opencode\publicPublications-20261210-162115`. Khi cần rollback, sao chép lại riêng `PublicPublicationsController.php` vào `C:\xampp\htdocs\ojs\plugins\generic\publicPublications`, chạy `C:\xampp\php\php.exe -l` và lặp list/detail/negative probes. Không sửa DB, env, publication/access và không khởi động lại dịch vụ không liên quan.

## 2026-12-14 � s�u h?ng m?c theo r� so�t ?nh
- HO�N T?T (1): t�m t?t OJS du?c chuy?n HTML sang van b?n thu?n cho UI, metadata v� JSON-LD; lo?i n?i dung script/style/template, gi?i m� entity v� gi?i h?n d? d�i metadata. C� ki?m th? XSS/th?/entity.
- HO�N T?T (2): tr�ch d?n d�ng `journal.name` t? registry c�ng khai d� c?u h�nh, kh�ng d�ng technical path v� kh�ng t? d?t t�n.
- HO�N T?T (3): canonical, Open Graph, JSON-LD v� URL tr�ch d?n d�ng URL Portal tuy?t d?i t? `NEXT_PUBLIC_SITE_URL`; localhost ch? fallback development, production thi?u c?u h�nh s? fail r� r�ng; layout d�ng `metadataBase` theo hu?ng d?n Next 16.4.6.
- �� X�C MINH (4): ti�u d?/t�c gi? hi?n t?i d?n t? projection/OAI OJS th? nghi?m; kh�ng s?a d? li?u xu?t b?n. M?i thay d?i n?i dung ph?i th?c hi?n t?i OJS.
- HO�N T?T (5): DOI/license/ORCID ch? hi?n khi gi� tr? ngu?n qua ki?m tra h?p l?; ki?m th? optional/invalid hi?n c� d?t.
- HO�N T?T (6): n�t ch? m? landing OJS, kh�ng t?o PDF/galley; UI n�i r� t?p to�n van ch? xu?t hi?n khi quy?n truy c?p cho ph�p.
- Ki?m tra: `npm test` �?T 37/37; `npx tsc --noEmit` �?T; targeted ESLint �?T; `npm run build` �?T 63 trang; live probe ch? d?c �?T 12/12. `npm run lint` to�n repo FAIL do 15 l?i require + 1 warning c� s?n trong `.github/prompts/**`. PHP BLOCKED do `php` kh�ng c� trong PATH. Browser BLOCKED do package `playwright` kh�ng du?c c�i. Kh�ng d?i DB/env c?c b?/publication/access, kh�ng commit/push/merge/deploy.

## Playwright reusable (2026-12-14)
- One-time browser setup: `npx playwright install chromium`.
- Full run: `npm run test:e2e`. The runner checks that port 3101 is free, builds production with `NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3101`, starts Next, and stops only its own server; port 3000 is untouched.
- Alternate port: PowerShell `$env:PLAYWRIGHT_PORT='3102'; npm run test:e2e`.
- Explicit existing server (no automatic build/start): `$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:3102'; npm run test:e2e`.
- Headed/report: `npm run test:e2e:headed`; `npm run test:e2e:report`. Failure screenshots, videos and traces are gitignored.
- Tests are read-only, derive journal/issue/article routes from UI links, and allow only the configured public journals tapchi1/tapchi2.
>>>>>>> Stashed changes
