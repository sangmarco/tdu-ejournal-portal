# Bắt đầu tại đây — bàn giao cho phiên tiếp theo

## Kiểm thử tổng thể mới nhất (2026-12-17)
- Nhánh `test/FE/merge-api-ojs`; chưa commit/push. Unit 43/43, TypeScript, full lint, production build 72 trang, Playwright Chromium 44/44 tại 1440/1024/768/375 và PHP visibility synthetic 38/38 đều đạt.
- Live OJS/Portal entitlement đạt: TC-D `testsub` article 9 fail-closed 404; TC-E article 10 trả projection v2/available và Portal BFF 200, viewer OJS hợp lệ, no-store/private.
- Sửa hồi quy article 404: dùng `notFound()` thay redirect nội dung; kiểm thử xác nhận invalid ID, zero, ID không tồn tại và journal ngoài allowlist có UI 404, `noindex`, không lộ trường nội bộ.
- Browser VI/EN cho homepage, search, article, author-guidelines, submissions và 404 không tràn ngang. Nút submissions chỉ báo tính năng đang phát triển, không chuyển URL/không liên kết OJS. Xem `docs/TEST_REPORT.md` để biết lệnh, điểm Lighthouse và giới hạn còn lại.

## Tích hợp API công khai vào UI đã hợp nhất (2026-12-10)
- Nhánh thực tế: `test/FE/merge-api-ojs`. Trang chủ, danh mục/tạp chí/số/bài và tìm kiếm đã được đối chiếu với `multiJournal` + projection `public-publications-v1`/OAI; dữ liệu được tải server-side, có trạng thái rỗng/lỗi và cô lập lỗi tổng hợp.
- Trang bài nay có metadata động, canonical nội bộ và JSON-LD `ScholarlyArticle` từ trường công khai thực. Đã gỡ tuyên bố CC BY-NC 4.0 hard-code vì API hiện không trả giấy phép. Không hiển thị DOI/ORCID/PDF/galley khi contract chưa cung cấp.
- Kiểm tra: unit 23/23, TypeScript, lint file thay đổi, build 63 trang, diff-check đạt. Lint toàn repo còn lỗi có sẵn trong `.github/prompts/**`; live/browser/PHP chưa chạy. Không sửa OJS/env, không commit/push/merge. Giữ `release-manifest.json` untracked của người dùng.
- Năm tài liệu P2/operations/UI được yêu cầu nhưng không có trong repository; xem DEVELOPMENT_LOG/TEST_REPORT cho phạm vi rà soát và kết quả chính xác.

## Đầu trang Landing (2026-12-10; đã được người dùng duyệt)
- Chữ điều hướng được tăng cỡ; mục Tác giả & Phản biện dẫn thẳng tới hướng dẫn tác giả, không còn menu xổ xuống.
- Kiểm tra kiểu, ESLint, kiểm thử 20/20 và trình duyệt VI/EN ở 1280/1440px cùng menu di động đạt; không tràn ngang.

## Chân trang Landing (2026-12-10; đã được người dùng duyệt)
- Logo, khối thông tin và hai tiêu đề chính được căn chỉnh theo thiết kế; email nằm một hàng ở màn hình rộng và không lấn bản đồ.
- Kiểm tra kiểu, ESLint, kiểm thử 20/20, trình duyệt responsive 1440/1280/1024/768/375px và `git diff --check` đạt.

## Khu vực bài báo mới nhất và sidebar (2026-12-10; mới nhất)
- Bố cục desktop chia nội dung bài báo và sidebar; trên màn nhỏ tự xếp dọc. Sidebar có nút đỏ “Gửi bài báo”, logo Trường Đại học Thành Đông và logo Khoa Công nghệ thông tin.
- Hoàn thiện sidebar theo Figma; hai thẻ nhận diện đồng nhất, responsive, chữ không tràn.
- Khi OJS chưa trả bài công khai, hiển thị hai thẻ demo từ `public/images/mock-demo/demo1.png` và `demo2.jpg`; ghi rõ đây không phải dữ liệu TDU, nút PDF/trích dẫn bị vô hiệu hóa. Nếu có bài công khai, hiển thị tối đa hai bài thật.
- Đã xóa gallery bìa mẫu bị lặp; hai ảnh chỉ còn trong thẻ bài demo khi không có bài OJS thật.
- Đã gỡ khối “Danh mục tạp chí” khỏi Landing theo yêu cầu; không xóa route/trang danh mục riêng.
- TypeScript, ESLint component, tests (20/20), browser responsive 1440/1024/768/375px và GET `/vi` (HTTP 200) đạt; production build chưa chạy.

## Tái bố cục thống kê Landing theo Figma (2026-12-09; mới nhất)
- Đã bỏ thanh tìm kiếm khỏi phần nội dung; chức năng tìm kiếm vẫn ở header và các liên kết tìm kiếm hiện có.
- Đặt tiêu đề ngay dưới hero; bố cục thống kê responsive gồm 1000 bài báo Việt Nam, 600 bài báo quốc tế, hạng 100 tại Việt Nam và hạng 6.969 thế giới về Giáo dục chất lượng.
- Các chỉ số do người dùng cung cấp, chưa được xác minh từ OJS hoặc THE; quả địa cầu là họa tiết. CTA gửi bài đặt trong sidebar bài mới nhất.
- Dùng `banner-small.jpg` (bản 1600×803, khoảng 328 KB) làm banner thu nhỏ riêng, tránh dùng lại URL hero 8.8 MB trong Next Image; quả địa cầu tiếp tục chỉ là họa tiết.
- Thêm hàng xếp hạng thế giới bên dưới khối quả địa cầu, responsive theo viewport. `npm test` (20/20), `npx tsc --noEmit`, lint component và HTTP cục bộ (200) đạt; browser bị chặn do thiếu Playwright Chromium, production build chưa chạy lại. OJS live integration bị chặn do môi trường chưa cấu hình journal công khai. Chi tiết trong TEST_REPORT.

## Tích hợp assets Landing (2026-12-09)
- Đã tích hợp `public/images/banners/banner.png` vào vùng banner đầu trang, giữ đúng tỷ lệ 4096×2057 gần khớp vùng Figma 1481×744; banner co giãn theo viewport và không bị cắt chữ.
- Đã thay monogram header bằng logo trường `public/images/logos/logo_truong.png`.
- Dùng `nua_qua_cau.png` làm họa tiết trang trí. Hai bìa trong `mock-demo/` được đưa vào mục riêng, có nhãn rõ đây chỉ là ảnh minh họa không thuộc TDU; không gán cho bài/số OJS.
- Kiểm tra mới: unit tests 20/20, TypeScript, lint hai component và browser VI 1920/1440/1024/768/375 + EN 375 đạt; ảnh tải được và không tràn ngang. Production build ĐẠT trong bản sao cô lập để giữ nguyên `.next` của dev server. `npm run lint` toàn dự án vẫn lỗi từ script `.cjs` trong `.github/prompts/`; OJS live integration bị chặn do chưa cấu hình journal công khai. Xem TEST_REPORT mới nhất.

## Header theo ảnh tham chiếu (2026-12-09)
- Header gồm đúng các mục Trang chủ, Giới thiệu, Số mới nhất, Các số đã xuất bản, Tác giả & Phản biện; có icon tìm kiếm, nút Đăng nhập/Đăng ký, chuyển VI/EN và menu mobile.
- Hai mục cuối về tác giả/phản biện mở submenu đến các route hướng dẫn hiện có. Route `/current-issue` và `/archives` hiện chuyển tiếp về danh mục tạp chí.
- Logo chính thức đã được thêm vào header. Theo xác nhận của người dùng, nút Đăng nhập/Đăng ký chỉ dựng giao diện và để disabled đến khi có URL hợp lệ; không dùng URL localhost.
- Các kiểm tra riêng cho header trước khi tích hợp logo: lint component, TypeScript, unit tests và browser 375/768/1024/1440/1920; menu mobile hiển thị đủ nhãn, không tràn ngang. Production build mới nhất đã đạt trong bản sao cô lập như mục trên.

## Landing page theo Figma (2026-12-09)
- Đã triển khai trang chủ portal tại `app/[locale]/PortalContent.tsx` theo frame Figma “TRANG CHỦ 2” (1481×5616). Banner node `8:206` (1481×744) hiện dùng `banner.png`, giữ nguyên tỷ lệ ảnh.
- Dùng màu xanh `#1B6392`, nền `#FBFBFB`, viền `#E2E2E2`, card bo góc khoảng 23px; giữ nguyên footer, font, VI/EN và tìm kiếm ở header. Bố cục mới không có form tìm kiếm trong content.
- Danh mục và bài mới lấy từ registry OJS công khai; thống kê được tính từ dữ liệu thực đã tải. Ẩn số bài báo nếu có journal lỗi và hiển thị `—` khi chưa có dữ liệu; không đưa số liệu/xếp hạng/bài mẫu trong Figma lên giao diện khi chưa có nguồn được xác minh. Không tự thêm nút tải PDF.
- Các bìa mock demo không được xem là dữ liệu OJS; chúng chỉ xuất hiện trong mục hình minh họa có ghi chú.
- `npm test` 20/20, TypeScript, lint file thay đổi và `npm run build` đã đạt ở lần triển khai Landing ban đầu. Kết quả mới sau tích hợp assets được ghi trong phần đầu tài liệu và TEST_REPORT.

## Tích hợp công cụ trích dẫn học thuật tự động (APA/BibTeX/RIS) và chia sẻ bài báo (2026-11-26)
- **ĐÃ HOÀN TẤT & ĐẠT CHUẨN UI/UX WIREFRAME**:
  - **Module trích dẫn học thuật tự động (`src/lib/citation.ts`)**:
    - Định dạng **APA 7th edition**: Định dạng chuẩn tắc tác giả, năm xuất bản `(Year)`, tiêu đề bài báo, tên tạp chí, tập(số), số trang và DOI/URL. Hỗ trợ fallback linh hoạt khi thiếu tập/số.
    - Định dạng **BibTeX (`@article`)**: Tự sinh khóa trích dẫn theo họ tác giả đầu và năm, định dạng đầy đủ các trường `title`, `author`, `journal`, `year`, `volume`, `number`, `pages`, `doi`, `url`.
    - Định dạng **RIS (`TY - JOUR`)**: Định dạng chuẩn theo hệ thống Research Information Systems với các thẻ `TI`, `AU`, `JO`, `PY`, `VL`, `IS`, `SP`, `EP`, `DO`, `UR`, `ER` sẵn sàng nhập trực tiếp vào Zotero, Mendeley, EndNote.
  - **Kiểm thử đơn vị chuyên sâu (`src/lib/citation.test.ts`)**:
    - Xác minh thuật toán sinh trích dẫn cho cả ba định dạng với dữ liệu học thuật đầy đủ và tối giản.
    - Cập nhật kịch bản kiểm thử trong `package.json` lên toàn bộ `src/lib/**/*.test.ts`, nâng tổng số kiểm thử đơn vị lên **23/23 ĐẠT** (100%).
  - **Giao diện tương tác chuẩn trợ năng (`src/components/article/ArticleActions.tsx`)**:
    - Bổ sung khối "Trích dẫn & Chia sẻ" vào trang chi tiết bài báo (`app/[locale]/journals/[slug]/articles/[id]/page.tsx`).
    - Tab chọn APA / BibTeX / RIS có cấu trúc ngữ nghĩa ARIA (`role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`).
    - Tính năng "Sao chép trích dẫn" (Copy to clipboard) có phản hồi thị giác trực quan.
    - Tính năng "Tải .bib / .ris" cho phép tải trực tiếp tệp trích dẫn vào máy tính.
    - Tính năng "Sao chép liên kết" và "Chia sẻ qua Email" (mailto với tiêu đề và URL bài viết).
    - Tuyên bố giấy phép truy cập mở Creative Commons CC BY-NC 4.0 chuẩn mực.
- **Kết quả kiểm tra toàn diện**:
  - `npm test`: **ĐẠT 23/23** kiểm thử đơn vị.
  - `php integrations/ojs-public-publications/tests/visibility.php`: **ĐẠT 29/29** khẳng định.
  - `npx tsc --noEmit`: **ĐẠT** (0 lỗi TypeScript).
  - `npm run lint`: **ĐẠT** (0 cảnh báo, 0 lỗi).
  - `npm run build`: **ĐẠT** (63 trang tĩnh Turbopack chỉ trong 1.7s).

## Tích hợp và hiển thị ảnh bìa (Cover Images) cho Số và Bài báo từ OJS (2026-11-26)
- **ĐÃ TRIỂN KHAI VÀ XÁC MINH TOÀN DIỆN**:
  - **Trích xuất ảnh bìa an toàn từ OJS 3.5.0.6**:
    - Số tạp chí (Issue): lấy trường `coverImage` (ví dụ `cover_issue_2_vi.jpg`), xác thực định dạng an toàn (jpg, png, webp), chiếu thành `coverUrl` công khai dạng `http://localhost/ojs/public/journals/{contextId}/{filename}`.
    - Bài báo (Publication): lấy trường `coverImage` (ví dụ `submission_2_2_coverImage_en.png`, `submission_1_1_coverImage_vi.jpg`), xác thực tên tệp an toàn và chiếu thành `coverUrl` công khai.
    - Cập nhật đồng bộ trong `integrations/ojs-public-publications/publicPublications/PublicPublicationsController.php` và plugin thực tế tại `C:\xampp\htdocs\ojs\plugins\generic\publicPublications`.
  - **Tầng dữ liệu an toàn Next.js**:
    - `src/lib/ojs/publicModel.ts`: bổ sung trường `coverUrl` vào kết quả của `mapIssue` và `mapArticles`.
    - `src/lib/ojs/multiJournal.ts`: bổ sung hàm bảo mật `safeCoverUrl` kiểm tra nguồn gốc OJS base URL, mẫu đường dẫn `/public/journals/\d+/...`, đuôi tệp hợp lệ, từ chối mọi kỹ thuật path traversal (`..`) hoặc tham số giả mạo.
    - `src/lib/ojs/publicModel.test.ts`: bổ sung ca kiểm thử bảo mật `safeCoverUrl` (nâng tổng số kiểm thử đơn vị lên 20/20 ĐẠT).
  - **Hiển thị giao diện người dùng đồng bộ (Responsive UI Covers)**:
    - Trang chủ (`app/[locale]/PortalContent.tsx`): hiển thị thumbnail ảnh bìa bài báo mới nhất.
    - Danh mục chuyên san (`app/[locale]/journals/[slug]/page.tsx`): hiển thị ảnh bìa nổi bật của Số hiện tại / số mới nhất và thumbnail cho danh sách bài báo.
    - Mục lục số báo (`app/[locale]/journals/[slug]/issues/[id]/page.tsx`): hiển thị ảnh bìa số báo kích thước đầy đủ kèm chi tiết phát hành, và thumbnail cho từng bài viết.
    - Chi tiết bài báo (`app/[locale]/journals/[slug]/articles/[id]/page.tsx`): hiển thị ảnh bìa bài báo trong cột thông tin bên cạnh (aside), tự động co giãn theo tỷ lệ ảnh.
    - Tìm kiếm liên tạp chí (`app/[locale]/search/page.tsx`): hiển thị thumbnail ảnh bìa trong danh sách kết quả tìm kiếm.
    - Toàn bộ ảnh dùng `loading="lazy"` chuẩn mực, không gây tràn màn hình 375px.
- **Kết quả kiểm thử toàn diện**:
  - `scripts/browser-acceptance.cjs`: **ĐẠT 88/88 nhóm** trên cả 4 khung nhìn 1440/1024/768/375px với bản build production thực tế trên cổng 3101 (0 lỗi).
  - `npm test`: **ĐẠT 20/20** (100% kiểm thử đơn vị).
  - `php integrations/ojs-public-publications/tests/visibility.php`: **ĐẠT 29/29** khẳng định.
  - `npx tsc --noEmit`: **ĐẠT** (0 lỗi TypeScript).
  - `npm run lint`: **ĐẠT** (0 cảnh báo, 0 lỗi).
  - `npm run build`: **ĐẠT** (63 trang tĩnh Turbopack chỉ trong 1.6s).

## Dọn dẹp trang và hook cũ, chuẩn hóa trang thông tin và tối ưu hóa build (2026-11-26)
- **ĐÃ HOÀN TẤT DỌN DẸP & TỐI ƯU**:
  - Đã xóa mã chết `app/[locale]/HomeContent.tsx` không còn sử dụng.
  - Chuyển hướng an toàn (Graceful Redirects) cho các tuyến đơn tạp chí cũ để tương thích ngược hoàn toàn và bảo đảm cấu trúc đa tạp chí chuẩn:
    - `/[locale]/archives` -> `/[locale]/journals` (xóa `ArchivesContent.tsx`).
    - `/[locale]/current-issue` -> `/[locale]/journals` (xóa `CurrentIssueContent.tsx`).
    - `/[locale]/issues/[id]` -> tự động tra cứu và chuyển hướng tới `/[locale]/journals/[slug]/issues/[id]` nếu số tồn tại, 404 nếu không (xóa `IssueContent.tsx`).
    - `/[locale]/articles/[id]` -> tự động tra cứu và chuyển hướng tới `/[locale]/journals/[slug]/articles/[id]` nếu bài tồn tại, 404 nếu không (xóa `ArticleContent.tsx`).
  - **Tối ưu hóa build vượt bậc**: Loại bỏ các vòng lặp sinh tham số tĩnh giả `generateStaticParams()` (trước đây sinh 400 trang tĩnh cho articles và 100 trang tĩnh cho issues). Số trang tĩnh khi build giảm từ 563 trang xuống còn **63 trang**, thời gian biên dịch chỉ còn **1.7 giây**!
  - **Chuẩn hóa các trang thông tin**:
    - `app/[locale]/about/AboutContent.tsx`: Loại bỏ các hook cũ gọi API người dùng nội bộ, trình bày thông tin giới thiệu chính thức về Cổng tạp chí TDU, sứ mệnh xuất bản, tiêu chuẩn COPE, truy cập mở Open Access và cơ quan xuất bản Trường Đại học Thành Đông.
    - `app/[locale]/editorial-board/EditorialBoardContent.tsx`: Bỏ gọi `useUsers` (vốn bị lỗi 404 do OJS bảo mật thông tin người dùng nội bộ), trình bày cơ cấu Hội đồng chỉ đạo, Ban cố vấn khoa học và hướng dẫn tra cứu ban biên tập chi tiết theo từng chuyên san.
    - `app/[locale]/contact/ContactContent.tsx`: Trình bày thông tin liên hệ chính thức của Trường Đại học Thành Đông (Số 3 Vũ Công Đán, P. Tứ Minh, TP. Hải Dương), email tòa soạn, thời gian làm việc và biểu mẫu liên hệ trực tuyến.
- **Kết quả kiểm tra toàn diện**:
  - `npm test`: ĐẠT 19/19 (100%).
  - `php integrations/ojs-public-publications/tests/visibility.php`: ĐẠT 29/29 khẳng định.
  - `npx tsc --noEmit`: ĐẠT (0 lỗi).
  - `npm run lint`: ĐẠT (0 cảnh báo, 0 lỗi).
  - `npm run build`: ĐẠT (63 trang tĩnh Turbopack sạch sẽ).

## Làm giàu siêu dữ liệu OAI thực tế thành công trên cả hai tạp chí (2026-11-26)
- **ĐÃ GIẢI QUYẾT**: Nguyên nhân trước đó OAI trả về 0 bản ghi được làm giàu là do `PublicPublicationsController::readerUrl()` mặc định tạo URL mang mã ngôn ngữ cố định (ví dụ `/tapchi1/vi/article/view/2`), trong khi Dublin Core OAI của OJS 3.5.0.6 (`Dc11SchemaArticleAdapter.php:163`) dùng `urlLocaleForPage: ''` để tạo URL định danh chuẩn hóa không gắn ngôn ngữ (`/tapchi1/article/view/2`). Do cơ chế `mergeOaiMetadata` so khớp chính xác tuyệt đối theo URL định danh, sự lệch tiền tố ngôn ngữ đã khiến phép so khớp không tìm thấy bản ghi.
- **ĐÃ THỰC THI**: Cập nhật `readerUrl()` trong `PublicPublicationsController` truyền tham số `urlLocaleForPage: ''` theo chuẩn OJS `Dispatcher::url()`.
- **ĐÃ XÁC MINH TRỰC TIẾP (100% 3/3 bài báo)**:
  - `tapchi1` (2 bài):
    - Bài 2 (`/tapchi1/article/view/2`): Đã làm giàu tóm tắt `abstract` (vi, en) và 6 từ khóa `subjects` (3 tiếng Anh: aa, bb, cc; 3 tiếng Việt: aa, bb, cc).
    - Bài 1 (`/tapchi1/article/view/tapchi1`): Đã làm giàu tóm tắt `abstract` (vi, en) và 1 chuỗi từ khóa `subjects` ("RAG, LLM, AI").
  - `tapchi2` (1 bài):
    - Bài 3 (`/tapchi2/article/view/3`): Đã làm giàu tóm tắt `abstract` (vi) và 3 từ khóa `subjects` ("â", "a", "b").
  - Toàn bộ 3/3 bài báo thuộc cả hai tạp chí đều được làm giàu siêu dữ liệu OAI thành công!
- **Các bộ kiểm tra**:
  - `scripts/browser-acceptance.cjs`: ĐẠT 88/88 nhóm trên cả 4 khung nhìn 1440/1024/768/375px (đã xử lý lỗi tràn ngang 375px trên bài 2 khi hiển thị tóm tắt OAI thực tế).
  - `npm test`: ĐẠT 19/19 kiểm thử tổng hợp.
  - `php integrations/ojs-public-publications/tests/visibility.php`: ĐẠT 29/29 khẳng định.
  - `npx tsc --noEmit`: ĐẠT (0 lỗi).
  - `npm run lint`: ĐẠT (0 cảnh báo, 0 lỗi).
  - `npm run build`: ĐẠT (biên dịch thành công 563 trang tĩnh với Turbopack).

## Kiểm thử bản dựng triển khai thực tế và rà soát ảnh (2026-11-26)
- Đã đọc tài liệu bắt buộc và hướng dẫn triển khai Next.js cài đặt. Nhánh `feature/multi-journal-ojs`, HEAD `982c3e9`; `git status` báo sạch nhưng `git diff --stat` cho thấy nhiều thay đổi có sẵn: phải bảo toàn, không suy luận cây làm việc sạch từ tóm tắt trạng thái.
- ĐẠT: `npm run build` kết thúc thành công (đầu ra chỉ hiển thị TypeScript 1969ms); `npm test` 19/19; `npx tsc --noEmit`; `npm run lint`.
- Khởi chạy riêng `node node_modules/next/dist/bin/next start --port 3101` sau khi xác nhận cổng trống; không dừng máy chủ phát triển của người dùng. Bộ nghiệm thu dùng `ACCEPTANCE_BASE_URL=http://localhost:3101`, ĐẠT 88/88 nhóm, không có lỗi: 80 nhóm trang và tám nhóm tương tác trên bản dựng triển khai thực tế. Đã xác minh tiến trình Node PID 24868 thuộc shell 24420, đúng lệnh/cổng 3101, rồi dừng riêng PID 24868; kiểm tra lại không còn tiến trình lắng nghe cổng 3101. Mã thoát 1 của máy chủ là sau thao tác dừng chủ động, không phải bằng chứng ứng dụng lỗi.
- Đã chụp tám ảnh trang chủ VI/EN tại 1440/1024/768/375 × 900 bằng Chromium trên bản dựng triển khai thực tế. Đã xem ảnh 375 VI và 1440 EN: bố cục dễ đọc, danh mục hai tạp chí và ba bài hiển thị, không thấy chồng lấn; liên kết bỏ qua có viền tiêu điểm nhìn thấy. Đây là rà soát ảnh bởi tác nhân, không phải nghiệm thu thủ công bởi người dùng hoặc trình đọc màn hình.
- Đo tiêu điểm DOM trên tám trường hợp: Tab đầu đến `#main-content`, vùng tiêu điểm nằm trong khung nhìn, outline `1px auto`. Chưa kiểm toán toàn bộ kiểu tiêu điểm/tương phản trên mọi điều khiển.
- OAI vẫn riêng: bằng chứng gần nhất là 0 bản ghi được làm giàu; phiên này không kiểm tra lại và không tuyên bố tích hợp OAI đạt. Không sửa OJS, cấu hình môi trường hoặc dữ liệu xuất bản; không tạo commit/hợp nhất nhánh.
- Lịch sử bên dưới đã được dịch sang tiếng Việt, giữ nguyên bằng chứng và các đính chính; các kết luận mới ở đầu tài liệu được ưu tiên. Bản ghi trước từng nêu việc dịch toàn bộ lịch sử chưa hoàn tất; lượt tài liệu này hoàn tất phần dịch, không thay đổi kết quả kiểm thử lịch sử.

## Tiếp tục nghiệm thu trình duyệt (2026-11-26; kết quả tự động cuối cùng)
- ĐẠT lần cuối với `node scripts/browser-acceptance.cjs`: 88/88 nhóm trên máy chủ phát triển đang chạy, dùng Playwright Chromium bên ngoài, khung nhìn thực 1440/1024/768/375 x 900. Trang chủ/danh mục/cả hai tạp chí/cả hai số/cả ba bài/tìm kiếm VI/EN: HTTP 200, tiêu đề, không có cảnh báo nguồn trong nội dung chính, không tràn ngang, Tab đầu tới liên kết bỏ qua và tiêu điểm nội dung chính, href ngôn ngữ đúng dự kiến, không có lỗi bảng điều khiển/trang trong kiểm tra trang. Các nhóm tương tác xác minh bộ lọc tạp chí cho số lượng 1, đổi ngôn ngữ giữ truy vấn, tìm kiếm không kết quả và mở/điều hướng/đóng trình đơn di động bằng bàn phím.
- Kết quả này thay thế các phát biểu chờ chạy lại bên dưới. Không tuyên bố nghiệm thu ảnh/thiết kế, trình đọc màn hình, trình duyệt khác hoặc môi trường chạy bản dựng triển khai. Rà soát phản hồi Next: không có lỗi khung ứng dụng đã xác minh; lỗi bộ thông báo tuyến và bộ chọn DOM được giữ lại là lỗi kiểm thử, không cần CLI phản hồi.
- Lần chạy Chromium thực ở 1440/1024/768/375 phát hiện đích liên kết bỏ qua không nhận tiêu điểm và bài 3 tràn ngang ở 375 trong cả hai ngôn ngữ. Sửa tối thiểu: main tabIndex=-1; chiều rộng vùng chứa bài và ngắt từ ở bất kỳ vị trí nào. Tại thời điểm ghi mục này, lần chạy lại trình duyệt cuối cùng còn chờ.
- Đã thêm scripts/browser-acceptance.cjs có thể chạy lặp lại; Playwright nằm ngoài dự án trong vùng tạm được phê duyệt, không đổi gói/môi trường. Ban đầu bộ chạy tính bộ thông báo tuyến Next là cảnh báo nguồn và chọn các ô nhập ẩn được giữ lại; đã sửa bộ chọn kiểm thử, không sửa hành vi nguồn.
- Sau sửa: npm test ĐẠT 19/19, kiểm tra kiểu/lint ĐẠT, dựng thành công theo mã thoát (đầu ra giới hạn). Không sửa OJS/cài đặt/xuất bản hoặc tạo commit. OAI không có dữ liệu làm giàu vẫn chờ xử lý riêng.

## Kiểm tra lại mới ở chế độ chỉ đọc (2026-11-26; mới nhất, thay thế kết quả tapchi2 rỗng)
- ĐẠT lớp dữ liệu công khai/dịch vụ thực không xác thực: tapchi1 số 1 chứa 2 bài; tapchi2 hiện có số 2 đã xuất bản với 1 bài. Danh mục cấu hình gồm cả hai tạp chí; tổng cộng 2 số / 3 bài.
- ĐẠT cách ly số đã xuất bản hai chiều: tapchi1 yêu cầu số 2 và tapchi2 yêu cầu số 1 đều HTTP 404; dịch vụ trả null cả hai chiều.
- ĐẠT kiểm tra sơ bộ HTML đã kết xuất: trang tạp chí VI/EN của cả hai tạp chí và cả 6 trang bài theo ngôn ngữ đều HTTP 200; liên kết tạp chí truy cập được và HTML mỗi bài chứa liên kết công khai tới nguồn đã được dịch vụ xác nhận. Không phải nghiệm thu trình duyệt/hình ảnh.
- OAI: cả hai tạp chí có 0 bài được làm giàu/mô tả/chủ đề; nghiệm thu kết hợp dữ liệu thực vẫn chưa được xác minh. Không đổi ứng dụng/nguồn/cài đặt/xuất bản hoặc tạo commit. Nhánh feature/multi-journal-ojs, HEAD 982c3e9; trạng thái ban đầu báo sạch. Xem TEST_REPORT mới nhất.

## Tiếp tục tạp chí thứ hai đã được phê duyệt (2026-11-26; mới nhất)
- Người dùng phê duyệt rõ tapchi2. Danh sách cho phép khớp chính xác của phần bổ trợ và một cài đặt danh mục cục bộ được Git bỏ qua hiện chứa tapchi1,tapchi2. Đã kiểm tra trạng thái trước khi chỉ bật phần bổ trợ cho tapchi2 qua Plugin::updateSetting(contextId, enabled, true, bool). Không đổi cài đặt truy cập tạp chí hoặc bản ghi xuất bản.
- Dữ liệu thực tapchi1: 1 số, 2 bài; tapchi2: 0 số/bài đã xuất bản. tapchi2 yêu cầu số 1 của tapchi1 trả 404; dịch vụ trả null. Cách ly bản ghi xuất bản chiều ngược lại BỊ CHẶN vì tapchi2 chưa có số đã xuất bản.
- Bỏ ràng buộc tuyến chỉ nhận số và giữ xác thực số nguyên trong bộ xử lý: abc sai định dạng hiện trả 404 trong cả hai ngữ cảnh, trước đó là 500.
- Lược đồ ngữ cảnh đã cài cho phép rõ publishingMode nhận null (0/1/2); OjsJournalMustPublishPolicy không xác thực từ chối NONE=2. Giữ null tường minh nhất quán với chính sách đã cài; từ chối giá trị thiếu, sai định dạng, chuỗi số/số thập phân mà không ép kiểu. Các khẳng định PHP hiện ĐẠT 29.
- npm test ĐẠT 19/19, kiểm tra kiểu/lint ĐẠT, dựng thành công theo mã thoát (đầu ra giới hạn). Kiểm tra HTTP sơ bộ trang chủ VI/EN và tạp chí tapchi2 trả 200, có tạp chí. Nghiệm thu trình duyệt CHƯA CHẠY. Làm giàu OAI thực vẫn bằng 0, chưa được xác minh.
- Không tạo commit/hợp nhất nhánh; .env.local vẫn riêng tư. Xem TEST_REPORT mới nhất.

## Đính chính lượt tiếp tục (2026-11-26; thay thế các tuyên bố bên dưới)
- Tái hiện lỗi cổng thông tin: địa chỉ gốc OJS cục bộ thiếu `/index.php`; yêu cầu lớp dữ liệu công khai trả 404 mặc dù đường dẫn công khai không xác thực đúng trả 200. Chỉ sửa OJS_BASE_URL trong .env.local được Git bỏ qua; không đổi hoặc ghi lại thông tin xác thực.
- Dịch vụ thực kiểm tra mới: 2 bài REST, **0 bài được làm giàu, 0 mô tả OAI, 0 chủ đề**. Rút lại các tuyên bố trước đó về thành công kết hợp dữ liệu thực/tóm tắt/từ khóa. Không nới quy tắc khớp URL chính xác để ép làm giàu dữ liệu.
- Sau sửa, Node fetch trang phát triển /vi trả 200, không có thông báo lỗi nguồn và có 4 lần xuất hiện liên kết bài. Đây là kiểm tra HTML sơ bộ, không phải nghiệm thu xuất bản trên trình duyệt. Điểm Lighthouse 100 về khả năng tiếp cận/thực hành tốt/SEO do người dùng báo chỉ áp dụng cho trang chủ ở trạng thái lỗi trước đó.
- npm test ĐẠT 19/19 (không phải 16); kiểm tra kiểu và lint ĐẠT. Lệnh dựng thoát thành công nhưng công cụ chỉ hiển thị hoàn tất TypeScript; không có bản tổng kết đầy đủ tuyến.
- Số sai định dạng `abc` của lớp dữ liệu công khai vừa kiểm tra trả HTTP 500: còn thiếu xử lý lỗi/định tuyến phía nguồn. Tạp chí không tồn tại trả 404 không chứng minh việc từ chối tạp chí tồn tại nhưng chưa được phê duyệt.
- publishingMode nhận null/sai định dạng hiện mặc định OPEN; PHP tổng hợp 20/20 bao gồm chấp nhận null, không chứng minh ngữ nghĩa mặc định từ chối khi không chắc chắn. Xác định mặc định đã cài và thêm kiểm thử ranh giới chuẩn hóa trước khi đổi chính sách.
- Không tạo commit hoặc thay đổi nguồn trong lượt này. Nhánh feature/multi-journal-ojs; trạng thái ban đầu báo sạch tại 982c3e9, trái với bản chụp thay đổi chưa commit cũ bên dưới.

## Bản chụp trạng thái (2026-11-26; lịch sử, ưu tiên các đính chính bên trên)
- CHỈ làm việc trên feature/multi-journal-ojs; main không đổi. Phiên bắt đầu tại 982c3e9. Các thay đổi triển khai hiện chưa được commit trên nhánh tính năng; kiểm tra git status/diff và bảo toàn chúng.
- Đọc AGENTS.md và PROJECT_CONTEXT, ARCHITECTURE, API_ENDPOINTS, OJS_API_CONTEXT, UI_UX_GUIDELINES, DECISIONS, ROADMAP, TEST_REPORT trước khi sửa.
- Máy chủ phát triển đang chạy bằng `npm run dev` trên localhost:3000. Xác minh tiến trình trước khi khởi chạy phiên bản khác.
- .env.local cục bộ được cấu hình `OJS_PUBLIC_JOURNALS=tapchi1`, `OJS_PUBLIC_PROJECTION=true`, `OJS_OAI_ENABLED=true`, `OJS_OAI_LOCALE=vi`. Không bao giờ in hoặc commit bí mật; không dùng khóa API cho đọc công khai.

## Trạng thái lớp dữ liệu công khai và tích hợp thực (2026-11-26)
- **Đánh giá PDF**: Đã đánh giá PDF tham khảo `D:\WEBSITE TAP CHI - SANG KIEN NCKH\g.pdf` (151 trang, luận văn Đại học Sao Đỏ về hệ thống tạp chí Laravel+React tùy chỉnh). Kết luận bỏ OJS không phù hợp yêu cầu kiến trúc của TDU về OJS là hệ thống dữ liệu xuất bản chuẩn và tổng hợp nhiều tạp chí. Giữ kiến trúc cổng tổng hợp Next.js.
- **Đã triển khai GenericPlugin**: GenericPlugin `publicPublications` được triển khai mã tại `integrations/ojs-public-publications/publicPublications` và đưa vào `C:\xampp\htdocs\ojs\plugins\generic\publicPublications`. Kích hoạt trong cơ sở dữ liệu OJS cho ngữ cảnh `tapchi1`.
- **Đã xác minh lớp dữ liệu công khai thực không xác thực**:
  - `GET /tapchi1/api/v1/publicPublications/issues` -> 200 OK (`contract: "public-publications-v1"`, itemsMax: 1).
  - `GET /tapchi1/api/v1/publicPublications/issues/1` -> 200 OK (2 bài, tiêu đề, tác giả, publishedUrl).
  - Kiểm tra bảo mật âm đạt: tạp chí chưa phê duyệt 404, số không hợp lệ 404, phân trang sai định dạng 400.
- **Đã xác minh tích hợp cổng thông tin thực**: Xác minh tích hợp đầu cuối bằng kiểm thử dịch vụ thực — `journals()`, `issueList()`, `issueDetail()`, và `journalArticles()` kết hợp thành công lớp dữ liệu REST thực với làm giàu XML OAI thực (tóm tắt và từ khóa).
- **Các bộ kiểm thử**:
  - `npm test`: 16/16 ĐẠT.
  - `npx tsc --noEmit`: ĐẠT (0 lỗi).
  - `npm run lint`: ĐẠT (0 lỗi).
  - `npm run build`: ĐẠT (Turbopack, 563 trang tĩnh biên dịch thành công trong 13.7s).
  - Kiểm tra HTTP máy chủ phát triển: `http://localhost:3000/vi` trả HTTP 200 OK.

## Các bước tiếp theo nhỏ nhất
1. Có tạp chí OJS thực thứ hai được phê duyệt rõ ràng; xác minh cách ly liên tạp chí, lỗi từng phần, tính sẵn có PDF/bìa và siêu dữ liệu số hiện hành thực.
2. Hoàn tất kiểm toán đáp ứng (1440/1024/768/375) và khả năng tiếp cận đầy đủ bằng bàn phím/trình đơn trên dữ liệu thực.
3. Hoàn tất chuyển đổi tuyến/hook cũ và bỏ bộ chuyển đổi trạng thái tạm sau khi các thành phần sử dụng đã chuyển đổi; kiểm toán kết xuất HTML định dạng phong phú cũ.
4. Rà soát khác biệt và tạo các commit tập trung trên nhánh tính năng `feature/multi-journal-ojs`; không hợp nhất main khi chưa được phê duyệt.

## Quy trình bàn giao
Cập nhật DEVELOPMENT_LOG, TEST_REPORT, ROADMAP và các quyết định mỗi giai đoạn. Không lưu dữ liệu phản hồi/XML đặc quyền thô hoặc tài liệu riêng trong kho mã. Không bao giờ commit .env.local.

## 2026-12-14 � Phase 1 PDF/galley
- �� tri?n khai endpoint plugin ki?m tra quy?n anonymous fail-closed v� BFF no-store; ch? URL viewer OJS `article/view`, kh�ng proxy/t?p th�. Live 3 probe d?u 404 n�n UI kh�ng l? n�t; kh�ng s?a d? li?u/quy?n OJS.
- Backup tri?n khai: `C:\Users\Admin\AppData\Local\Temp\opencode\publicPublications-20261214-114410`; rollback b?ng c�ch ch�p l?i hai t?p plugin t? backup. Hash ngu?n v� deployed tr�ng nhau.
- Raw `<p>` trong ?nh l� v?n d? render/sanitize HTML ph�a theme OJS ri�ng; Phase 1 kh�ng s?a theme.

## 2026-12-14 � C?ng Playwright Phase 1 PDF ho�n t?t
- B?n build production ch?y c� l?p t?i c?ng 3117; `npx playwright test` cu?i c�ng PASS 8/8 trong 17,6 gi�y tr�n desktop Chromium VI v� Chromium viewport 375px EN.
- Bao ph?: fixture live t? nhi�n kh�ng entitlement kh�ng hi?n PDF; BFF 404 fail-closed; discovery synthetic allowed + click t�i ki?m tra m? OJS viewer; entitlement stale hi?n th? th�ng b�o VI/EN v� link landing. Kh�ng ghi OJS.
- L?n ch?y d?u ph�t hi?n c?u h�nh mobile d�ng WebKit chua c�i v� test d?m request kh�ng ?n d?nh; chuy?n mobile project sang Chromium 375px v� d?ng b? stale theo click. L?n ch?y th? hai ph�t hi?n OJS canonical redirect th�m locale v� locator alert tr�ng Next announcer; assertions du?c gi?i h?n d�ng h�nh vi. K?t qu? cu?i PASS.
## 2026-12-10 � t�ch h?p backend hardening v� deploy projection
- �� ch?n l?c DTO/parser/tests/metadata/schema/controller t? `feature/backend-hardening`, kh�ng merge to�n nh�nh v� kh�ng ghi d� Landing/team UI. S?a tuong th�ch OJS c�i th?c: d�ng `getData('keywords')`; structured authors d? r?ng khi API publication c�i d?t kh�ng cung c?p entity c�ng khai, tr�nh truy v?n d? li?u t�c gi? ri�ng.
- Deploy duy nh?t `PublicPublicationsController.php`; backup ngo�i repo: `C:\Users\Admin\AppData\Local\Temp\opencode\publicPublications-20261210-162115`. SHA-256 tru?c: `8A27F95AAF9D058023C20748F0A61CD2562708E7C6291ACE983DABBADB9C29F7`; sau/source: `58E85BC5B2BA23931D51EBC3CAA5353AE07FC933C0E98B6B8CCB3C31EA20E82D`.
- Live anonymous: list/detail tapchi1 (1 s?/2 b�i), tapchi2 (1 s?/1 b�i), malformed 404, pagination 400, c�ch ly ch�o 404, OAI Identify 302 locale redirect: �?T. Kh�ng d?i DB/env/publication/access.
- UI d�ng metadata optional th?t; canonical/citation URL l� Portal; JSON-LD ch? t?o Person t? structured authors, kh�ng bi?n chu?i gh�p th�nh m?t Person; kh�ng th�m PDF/galley.
- Ki?m tra: npm test 38/38, PHP 29/29 + syntax, tsc, targeted lint, build 63 trang, diff-check �?T. Full lint c�n FAIL do 15 l?i require v� 1 warning c� s?n trong `.github/prompts/**`. Browser responsive chua ch?y v� chua x�c nh?n browser runner trong lu?t n�y; hu?ng d?n tr?c ti?p t?i `docs/UI_LIVE_TEST_GUIDE.md`.

## 2026-12-14 � s�u h?ng m?c theo r� so�t ?nh
- HO�N T?T (1): t�m t?t OJS du?c chuy?n HTML sang van b?n thu?n cho UI, metadata v� JSON-LD; lo?i n?i dung script/style/template, gi?i m� entity v� gi?i h?n d? d�i metadata. C� ki?m th? XSS/th?/entity.
- HO�N T?T (2): tr�ch d?n d�ng `journal.name` t? registry c�ng khai d� c?u h�nh, kh�ng d�ng technical path v� kh�ng t? d?t t�n.
- HO�N T?T (3): canonical, Open Graph, JSON-LD v� URL tr�ch d?n d�ng URL Portal tuy?t d?i t? `NEXT_PUBLIC_SITE_URL`; localhost ch? fallback development, production thi?u c?u h�nh s? fail r� r�ng; layout d�ng `metadataBase` theo hu?ng d?n Next 16.4.6.
- �� X�C MINH (4): ti�u d?/t�c gi? hi?n t?i d?n t? projection/OAI OJS th? nghi?m; kh�ng s?a d? li?u xu?t b?n. M?i thay d?i n?i dung ph?i th?c hi?n t?i OJS.
- HO�N T?T (5): DOI/license/ORCID ch? hi?n khi gi� tr? ngu?n qua ki?m tra h?p l?; ki?m th? optional/invalid hi?n c� d?t.
- HO�N T?T (6): n�t ch? m? landing OJS, kh�ng t?o PDF/galley; UI n�i r� t?p to�n van ch? xu?t hi?n khi quy?n truy c?p cho ph�p.
- Ki?m tra: `npm test` �?T 37/37; `npx tsc --noEmit` �?T; targeted ESLint �?T; `npm run build` �?T 63 trang; live probe ch? d?c �?T 12/12. `npm run lint` to�n repo FAIL do 15 l?i require + 1 warning c� s?n trong `.github/prompts/**`. PHP BLOCKED do `php` kh�ng c� trong PATH. Browser BLOCKED do package `playwright` kh�ng du?c c�i. Kh�ng d?i DB/env c?c b?/publication/access, kh�ng commit/push/merge/deploy.

## 2026-12-14 — reusable Playwright acceptance
- Added `playwright.config.ts`, `scripts/playwright-server.cjs`, and `tests/e2e/portal.spec.ts`; scripts are in package.json. Default run owns free port 3101 and production build, while `PLAYWRIGHT_BASE_URL` explicitly reuses an existing server.
- Final results: unit 37/37 PASS; Playwright 28/28 PASS with Playwright 1.57.0 / Chromium 143.0.7499.4 at 1440/1024/768/375. Fixed EN homepage 375px overflow in PortalContent. No commit/push/deploy or OJS/DB/env/publication/access changes.

## 2026-12-14 — final conflict-resolution verification
- Removed all genuine committed conflict markers and retained both the latest article UI and Phase 1 metadata/PDF/Playwright behavior.
- Final result: unit 43/43, targeted and full lint, TypeScript, 63-page production build, and isolated Playwright 44/44 PASS at 1440/1024/768/375. PDF entitlement scenarios account for 16/16 browser passes.
- Restored journal/issue breadcrumb navigation, tested citation disclosure before its tabs, and added localized accessible names to copy-link/email actions. Generated Playwright output is excluded from ESLint consistently with `.gitignore`.
- No OJS/DB/environment/publication/access changes and no commit/push/merge.
