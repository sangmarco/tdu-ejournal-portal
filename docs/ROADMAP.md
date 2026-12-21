# Lộ trình

## Trạng thái nghiệm thu tổng thể (2026-12-17)
- ĐẠT: unit 43/43, TypeScript, full lint, production build 72 trang, Playwright Chromium 44/44 trên 1440/1024/768/375 và PHP visibility synthetic 38/38.
- ĐẠT: live projection và quyền PDF fail-closed với TC-D negative/TC-E positive; article 404 dùng Next.js `notFound()`, có `noindex` và không lộ dữ liệu workflow.
- ĐẠT: live-view VI/EN cho các luồng chính và hai trang author/submissions; CTA submissions chỉ hiện thông báo đang phát triển.
- TIẾP THEO: Firefox/WebKit, NVDA/VoiceOver, TC-C nếu OJS có private-galley mode độc lập; hoàn thiện PostgreSQL catalog khi có DB/schema/driver/transaction environment.

## Tích hợp API/UI trên nhánh merge (2026-12-10)
- HOÀN TẤT: đối chiếu các route portal, journal, issue, article, search với adapter projection/OAI server-side; giữ nguyên thiết kế đã hợp nhất.
- HOÀN TẤT: metadata/canonical/JSON-LD bài báo từ dữ liệu công khai; gỡ giấy phép hard-code chưa có bằng chứng. Không phát DOI/ORCID/PDF/galley khi P2 v1 chưa cung cấp.
- ĐẠT: 23/23 unit tests, TypeScript, lint file thay đổi, production build 63 trang, `git diff --check`.
- CHỜ: live read-only và browser acceptance khi registry/OJS công khai khả dụng; P2 mở rộng DOI/license/author objects chỉ tích hợp sau khi endpoint triển khai trả trường tùy chọn hợp lệ. Lint toàn repo còn 15 lỗi/1 cảnh báo có sẵn trong `.github/prompts/**`.

## Đầu trang Landing (2026-12-10)
- HOÀN TẤT VÀ ĐƯỢC DUYỆT: điều hướng cỡ chữ lớn hơn, mục Tác giả & Phản biện không còn xổ xuống.
- ĐẠT: kiểm tra trình duyệt VI/EN ở 1280/1440px, menu di động, TypeScript, ESLint và kiểm thử 20/20.

## Chân trang Landing (2026-12-10)
- HOÀN TẤT VÀ ĐƯỢC DUYỆT: bố cục logo, thông tin, tiêu đề và liên hệ; email không lấn bản đồ ở màn hình rộng.
- ĐẠT: kiểm tra trình duyệt responsive, TypeScript, ESLint và kiểm thử 20/20.

## Bài báo mới nhất và sidebar Landing (2026-12-10; mới nhất)
- HOÀN TẤT: trình bày tối đa hai bài OJS thật; khi chưa có dữ liệu công khai, dùng hai thẻ minh họa có cảnh báo, không giả lập PDF/trích dẫn.
- HOÀN TẤT: bố trí CTA Gửi bài báo cùng logo trường và logo Khoa Công nghệ thông tin ở sidebar; responsive desktop/mobile.
- HOÀN TẤT: hoàn thiện sidebar theo Figma; hai thẻ trường/khoa đồng nhất, responsive và không tràn chữ.
- HOÀN TẤT: xóa gallery bìa demo bị trùng với hai thẻ minh họa trong bài mới nhất.
- HOÀN TẤT: bỏ riêng khối Danh mục tạp chí khỏi Landing; không thay đổi trang danh mục riêng.
- ĐẠT: `npm test` 20/20, TypeScript, lint component, browser responsive 1440/1024/768/375px, `git diff --check`, GET `/vi` HTTP 200.
- Production build chưa chạy.

## Tái bố cục thống kê Landing (2026-12-09; mới nhất)
- HOÀN TẤT: bỏ thanh tìm kiếm trong content, giữ chức năng tìm kiếm ở header; đặt tiêu đề ngay dưới banner và bố cục thống kê responsive theo Figma.
- HOÀN TẤT: hiển thị 1000 bài báo Việt Nam, 600 bài báo quốc tế, hạng 100 Việt Nam và 6.969 thế giới về Giáo dục chất lượng theo số liệu người dùng cung cấp; chưa xác minh trực tiếp từ OJS/THE. CTA gửi bài nằm trong sidebar bài mới nhất.
- HOÀN TẤT: banner nhỏ dùng bản 1600×803 riêng để tránh trùng nguồn hero và giảm tải ảnh.
- ĐẠT: `npm test` 20/20, TypeScript, lint component và HTTP cục bộ 200.
- CHỜ: browser bị chặn do thiếu Playwright Chromium; production build chưa chạy lại. Xác minh số liệu bằng nguồn chính thức trước khi trình bày như dữ liệu OJS/THE.
- CÒN TỒN TẠI: `npm run lint` toàn dự án thất bại ở 15 lỗi và 1 cảnh báo `.cjs` dưới `.github/prompts/`.

## Cập nhật Header theo ảnh tham chiếu (2026-12-09)
- HOÀN TẤT: header có đúng 5 mục điều hướng, icon tìm kiếm, nút Đăng nhập/Đăng ký dạng UI, chuyển ngôn ngữ và menu mobile.
- HOÀN TẤT: thay monogram TDU bằng logo chính thức `public/images/logos/logo_truong.png`; kiểm tra ảnh header tải được ở browser.
- ĐẠT: kiểm tra trình duyệt tại 375/768/1024/1440/1920px; menu mobile có đủ mục, không tràn ngang; lint component, TypeScript và unit tests đều đạt.
- CHỜ: kích hoạt các nút tài khoản khi có URL OJS hợp lệ.

## Cập nhật Landing page Figma (2026-12-09)
- HOÀN TẤT: xây dựng bố cục trang chủ VI/EN theo frame “TRANG CHỦ 2”; thay vùng banner 1481×744 bằng ảnh banner đã cung cấp, dùng logo trường và họa tiết quả địa cầu.
- HOÀN TẤT: thêm bìa demo trong khu vực minh họa có ghi rõ không phải ấn phẩm TDU; không đưa chúng vào danh sách dữ liệu OJS.
- ĐẠT: unit tests 20/20, TypeScript, lint component và kiểm tra trình duyệt VI 1920/1440/1024/768/375 + EN 375; ảnh tải được và không tràn ngang.
- HOÀN TẤT: production build trong bản sao cô lập, không ảnh hưởng dev server.
- CHỜ: live OJS integration khi có journal công khai được cấu hình.
- CHỜ: sửa lỗi lint toàn dự án ở các script `.cjs` dưới `.github/prompts/`.

## Cập nhật công cụ trích dẫn học thuật tự động và chia sẻ bài báo (2026-11-26)
- HOÀN TẤT: Xây dựng module trích dẫn học thuật độc lập `src/lib/citation.ts` hỗ trợ 3 chuẩn định dạng quốc tế APA 7th Edition, BibTeX và RIS.
- HOÀN TẤT: Kiểm thử đơn vị tự động 23/23 ĐẠT với 3 ca kiểm thử định dạng học thuật trong `src/lib/citation.test.ts`.
- HOÀN TẤT: Thiết kế component tương tác `ArticleActions.tsx` (sao chép trích dẫn, tải tệp `.bib`/`.ris`, sao chép liên kết, chia sẻ qua email, bản quyền CC BY-NC 4.0).
- HOÀN TẤT: Nghiệm thu Playwright Chromium trên bản dựng thật cổng 3101: 88/88 nhóm ĐẠT (0 lỗi console, 0 lỗi layout) ở cả 4 khung nhìn 1440/1024/768/375px.
- HOÀN TẤT: Toàn bộ kiểm thử chất lượng: `npm test` 23/23 ĐẠT, PHP visibility 29/29 ĐẠT, TypeScript ĐẠT, lint ĐẠT, build 63 trang tĩnh Turbopack ĐẠT.
- TIẾP THEO: Kiểm toán khả năng tiếp cận sâu (trình đọc màn hình NVDA/VoiceOver, kiểm thử phím chuyển đổi bàn phím mở rộng), kiểm thử đa trình duyệt (Firefox, WebKit); kiểm thử quyền truy cập PDF nếu OJS cấu hình tệp toàn văn thực tế.

## Cập nhật tích hợp ảnh bìa và xác minh trình duyệt thực tế (2026-11-26)
- HOÀN TẤT: Trích xuất và chiếu trường `coverUrl` an toàn từ OJS 3.5.0.6 cho cả số báo và bài báo.
- HOÀN TẤT: Thẩm định bảo mật `safeCoverUrl` chống tấn công path traversal, kiểm tra định dạng hình ảnh và origin hợp lệ.
- HOÀN TẤT: Hiển thị giao diện ảnh bìa đồng bộ trên Trang chủ, Trang chuyên san, Trang mục lục số báo, Trang bài báo và Trang tìm kiếm.
- HOÀN TẤT: Kiểm thử đơn vị 20/20 ĐẠT, PHP visibility 29/29 ĐẠT, TypeScript ĐẠT, lint ĐẠT, build 63 trang tĩnh Turbopack ĐẠT.
- HOÀN TẤT: Nghiệm thu Chromium tự động trên bản dựng sản phẩm thực tế: 88/88 nhóm ĐẠT (0 lỗi) trên cả 4 khung nhìn 1440/1024/768/375px.
- TIẾP THEO: Kiểm toán khả năng tiếp cận sâu (trình đọc màn hình NVDA/VoiceOver, độ tương phản màu sắc toàn diện), kiểm thử đa trình duyệt (Firefox, WebKit); kiểm thử quyền truy cập PDF nếu OJS cấu hình tệp toàn văn thực tế.

## Cập nhật dọn dẹp mã kế thừa và tối ưu hóa build (2026-11-26)
- HOÀN TẤT: Xóa mã chết `HomeContent.tsx` và các component thừa `ArchivesContent.tsx`, `CurrentIssueContent.tsx`, `IssueContent.tsx`, `ArticleContent.tsx`.
- HOÀN TẤT: Cấu hình chuyển hướng an toàn (Graceful Redirects) cho các tuyến cũ: `/archives` và `/current-issue` chuyển hướng về `/journals`; `/articles/[id]` và `/issues/[id]` tự động tra cứu tạp chí sở hữu và chuyển hướng đến các tuyến đa tạp chí chuẩn.
- HOÀN TẤT: Chuẩn hóa các trang thông tin `about`, `editorial-board`, `contact` loại bỏ các hook gọi API users bị chặn 404, cung cấp đầy đủ thông tin chuẩn của Trường Đại học Thành Đông.
- HOÀN TẤT: Tối ưu hóa build vượt bậc — giảm từ 563 trang tĩnh xuống **63 trang tĩnh**, thời gian biên dịch Turbopack giảm từ 4.6s xuống **1.7s**.
- HOÀN TẤT: Kiểm thử đơn vị 19/19 ĐẠT, PHP visibility 29/29 ĐẠT, TypeScript ĐẠT, lint ĐẠT, build ĐẠT.
- TIẾP THEO: Kiểm toán khả năng tiếp cận sâu (trình đọc màn hình, độ tương phản màu sắc toàn diện), kiểm thử đa trình duyệt (Firefox, WebKit); kiểm thử quyền truy cập PDF/bìa nếu được cấu hình trên OJS.

## Cập nhật làm giàu siêu dữ liệu OAI thực tế thành công (2026-11-26)
- HOÀN TẤT: Chuẩn hóa `readerUrl()` trong `PublicPublicationsController` dùng `urlLocaleForPage: ''` khớp chính xác với định danh Dublin Core OAI `dc:identifier` của OJS 3.5.0.6.
- HOÀN TẤT: Xác minh làm giàu siêu dữ liệu OAI thực tế 100% (3/3 bài báo thuộc cả hai tạp chí tapchi1 và tapchi2): tóm tắt `abstract` theo từng ngôn ngữ và từ khóa `subjects` được hợp nhất đầy đủ vào kết quả của cổng thông tin.
- HOÀN TẤT: Kiểm thử đơn vị 19/19 ĐẠT, PHP visibility 29/29 ĐẠT, TypeScript ĐẠT, lint ĐẠT, build 563 trang tĩnh Turbopack ĐẠT.
- TIẾP THEO: Kiểm toán khả năng tiếp cận sâu (trình đọc màn hình, độ tương phản màu sắc toàn diện), kiểm thử đa trình duyệt (Firefox, WebKit); kiểm thử quyền truy cập PDF/bìa nếu được cấu hình trên OJS.

## Cập nhật bản dựng triển khai thực tế (2026-11-26)
- HOÀN TẤT: dựng, kiểm thử đơn vị 19/19, kiểm tra kiểu, lint; phiên bản triển khai riêng 3101 và tám ảnh trang chủ VI/EN bốn khung nhìn. Đã xem ảnh 375 VI và 1440 EN; viền tiêu điểm liên kết bỏ qua nhìn thấy, bố cục không chồng lấn trong hai ảnh.
- HOÀN TẤT: nghiệm thu Chromium trên bản dựng triển khai riêng ĐẠT 88/88 nhóm, không có lỗi (không tái sử dụng kết quả máy chủ phát triển). Đã dừng riêng máy chủ triển khai vừa tạo và xác nhận cổng 3101 không còn tiến trình lắng nghe; máy chủ phát triển không bị dừng.
- TIẾP THEO: xem toàn bộ ảnh/tuyến và tiêu điểm các điều khiển, trình đọc màn hình, kiểm thử đa trình duyệt; chẩn đoán OAI 0 độc lập, kiểm thử âm quyền truy cập/rút xuất bản và xác minh PDF/bìa. Không thay dữ liệu xuất bản để tạo bằng chứng.
- Tài liệu mới dùng tiếng Việt; bản ghi trước còn lịch sử tiếng Anh cần dịch bảo toàn bằng chứng và đính chính. Lượt tài liệu này đã hoàn tất phần dịch lịch sử, không thay đổi các kết quả lịch sử.

## Tiếp tục kiểm thử trình duyệt (2026-11-26)
- HOÀN TẤT (phạm vi Chromium tự động/máy chủ phát triển): sửa tối thiểu lỗi đích liên kết bỏ qua không nhận tiêu điểm và bài tràn trên di động đã xác nhận; lần chạy lại trình duyệt thực cuối ĐẠT 88/88 nhóm ở bốn khung nhìn thực VI/EN. Bao gồm tràn/lỗi trang, tiêu điểm liên kết bỏ qua, điều hướng ngôn ngữ/truy vấn, số lượng tìm kiếm/không kết quả và trình đơn di động bằng bàn phím. Nghiệm thu thủ công hình ảnh/kiểu tiêu điểm, trình đọc màn hình, bản dựng triển khai và đa trình duyệt vẫn chờ.
- Đã thêm bộ chạy Playwright bên ngoài có thể chạy lặp lại; kiểm thử đơn vị/kiểm tra kiểu/lint/dựng đạt sau sửa. Trình duyệt trên bản dựng triển khai, rà soát thiết kế hình ảnh và phạm vi công nghệ hỗ trợ vẫn tách riêng; OAI không có dữ liệu làm giàu vẫn chờ.

## Kết quả kiểm tra lại mới (2026-11-26; thay thế trở ngại tạp chí thứ hai bên dưới)
- HOÀN TẤT: xác minh số 2 thực đã xuất bản / một bài của tapchi2 không xác thực và qua dịch vụ cổng thông tin; tapchi1 số 1 / hai bài vẫn sẵn có.
- HOÀN TẤT: từ chối số thực đã xuất bản thuộc tạp chí khác ở CẢ HAI chiều (HTTP 404, dịch vụ trả null). Không tạo bản ghi kiểm thử hoặc đổi cài đặt.
- HOÀN TẤT (chỉ kiểm tra HTML sơ bộ): trang của cả hai tạp chí VI/EN và sáu liên kết bài thực HTTP 200, kết xuất đúng URL công khai nguồn.
- TIẾP THEO: nghiệm thu trình duyệt thực/đáp ứng/bàn phím và bản dựng triển khai; chẩn đoán định danh OAI (cả hai tạp chí vẫn không có dữ liệu làm giàu), kiểm thử âm rút xuất bản/trạng thái truy cập thực, quyền PDF/bìa. Không suy ra đã hoàn tất trình duyệt hoặc tích hợp kết hợp.

## Kết quả tạp chí thứ hai mới nhất (2026-11-26)
- HOÀN TẤT: danh sách cho phép/cấu hình tapchi2 đã phê duyệt và kích hoạt phần bổ trợ đúng phạm vi; xác minh danh sách công khai rỗng. Từ chối số thuộc tapchi1. Không đổi bản ghi/cài đặt truy cập.
- HOÀN TẤT: số abc sai định dạng trả 404 có kiểm soát ở cả hai ngữ cảnh; kiểm tra chế độ nhận null theo lược đồ/chính sách đã cài, bỏ ép kiểu sai định dạng; 29 khẳng định PHP ĐẠT.
- BỊ CHẶN: kiểm thử dương xuất bản/chi tiết tạp chí thứ hai và cách ly chiều ngược cho tới khi chủ dự án cung cấp nội dung thực đã xuất bản. Không tạo/xuất bản dữ liệu mẫu kiểm thử.
- TIẾP THEO: trình duyệt VI/EN, đáp ứng/bàn phím, kiểm thử âm rút xuất bản/trạng thái truy cập thực, chẩn đoán định danh chuẩn OAI. Kiểm tra HTTP sơ bộ không phải nghiệm thu trình duyệt. Số kiểm thử npm mới nhất 19 ĐẠT.

## Ưu tiên đã đính chính (2026-11-26; thay thế các tuyên bố hoàn tất bên dưới)
1. Đã sửa cấu hình đường dẫn gốc cổng thông tin cục bộ; xác minh kết xuất xuất bản trên trình duyệt thực và môi trường chạy bản dựng triển khai riêng với kiểm tra HTML sơ bộ.
2. REST thực trả 2 bài, nhưng số làm giàu OAI bằng 0. Rút lại nghiệm thu kết hợp đầy đủ trước đó. Chẩn đoán sai khớp định danh chuẩn chỉ bằng bằng chứng tổng hợp; không bao giờ đoán slug hoặc nới quy tắc khớp.
3. Sửa HTTP 500 của số abc sai định dạng bằng từ chối có kiểm soát và kiểm thử hồi quy trong OJS đã cài; kiểm tra hành vi bộ định tuyến trước.
4. Làm rõ ngữ nghĩa publishingMode nhận null/sai định dạng từ mặc định đã cài; kiểm thử chuẩn hóa bộ điều khiển và chính sách mặc định từ chối khi không chắc chắn. Hoàn tất kiểm thử âm hiển thị/rút xuất bản thực với dữ liệu mẫu được phê duyệt.
5. Bộ npm hiện ĐẠT 19/19, không phải 16. Điểm Lighthouse 100 chỉ áp dụng trạng thái lỗi trước đó. Nghiệm thu tạp chí thứ hai, đáp ứng/bàn phím, PDF/bìa/số hiện hành vẫn chờ.

## Các mốc lịch sử (chịu sự đính chính bên trên)

1. HOÀN TẤT: danh mục cấu hình, lớp dữ liệu REST số đã xuất bản và tài liệu ghi nhớ chung ban đầu.
2. HOÀN TẤT (2026-11-26): chạy/sửa đường cơ sở — kiểm thử đơn vị, kiểm tra kiểu, lint và dựng đạt; ứng dụng phát triển chạy được.
3. HOÀN TẤT (2026-11-26): Đã triển khai mã, cài đặt và xác minh GenericPlugin `publicPublications` độc lập trong OJS 3.5.0.6 (`C:\xampp\htdocs\ojs\plugins\generic\publicPublications`). Bộ điều khiển `PublicPublicationsController` đăng ký qua `APIHandler::endpoints::plugin` (`function ($hook, $router)`), cung cấp `GET /{journal}/api/v1/publicPublications/issues` và `/issues/{id}` không xác thực, thực thi phạm vi tạp chí, trạng thái xuất bản nghiêm ngặt (STATUS_PUBLISHED = 3) và URL độc giả đã xác minh. Đạt kiểm thử hiển thị tổng hợp (20) và kiểm tra âm thực (400/404).
4. HOÀN TẤT (triển khai + kiểm thử tổng hợp): trình khách OAI có giới hạn, nhận biết không gian tên, phân trang/xóa, kết hợp an toàn theo định danh và tích hợp dịch vụ tùy chọn. OAI thực theo ngôn ngữ phân tích được 2 bản ghi; kết hợp REST/OAI thực nay đã được xác minh qua phần bổ trợ lớp dữ liệu công khai!
5. HOÀN TẤT (triển khai ban đầu): chi tiết bài theo tạp chí, tìm kiếm/lọc/phân trang/cách ly lỗi liên tạp chí; trang chủ/đầu trang/chân trang cổng thông tin và bố cục tạp chí. CHƯA hoàn tất nghiệm thu theo bản phác thảo giao diện.
6. HOÀN TẤT (tích hợp thực): xác minh khớp URL REST/OAI thực và kết hợp siêu dữ liệu đầu cuối trên `tapchi1`. 16 kiểm thử đơn vị đạt. TIẾP THEO: tạp chí thực thứ hai được phê duyệt; bằng chứng số hiện hành, PDF và bìa.
7. TIẾP THEO: kiểm thử đáp ứng/bàn phím/khả năng tiếp cận/trình duyệt tại 1440/1024/768/375, kiểm tra HTTP sơ bộ bản dựng triển khai HOÀN TẤT (cổng 3100, 2026-11-26), kiểm tra HTTP sơ bộ phát triển 200 trên cổng 3000, nghiệm thu trình duyệt trên bản dựng triển khai còn chờ; cải thiện trải nghiệm siêu dữ liệu/trích dẫn bài chỉ từ nguồn đã xác minh.
8. TIẾP THEO: chuyển đổi các trang/hook cũ còn lại và an toàn HTML định dạng phong phú; bỏ bộ chuyển đổi trạng thái tạm sau chuyển đổi. Rà soát TTL bộ nhớ đệm và chi phí tải lặp lại.
9. TIẾP THEO: rà soát các commit tập trung và soạn PR; main giữ nguyên tới khi được phê duyệt và các kiểm tra đạt.


## Phase 1 PDF (2026-12-14)
- HO�N T?T m� v� tri?n khai fail-closed; fixture live kh�ng c� PDF anonymous n�n positive live BLOCKED t? nhi�n. Phase 2 ho�n.


## C?ng t? d?ng Phase 1 PDF
- HO�N T?T: Playwright production c� l?p PASS 8/8 desktop VI + mobile-width EN; Phase 1 d?t c?ng E2E. Positive live th?t v?n BLOCKED do kh�ng c� fixture entitlement t? nhi�n; positive synthetic d� PASS.
- [x] 2026-12-10: Ch?n l?c backend hardening, deploy projection c�ng khai, live probes v� hu?ng d?n UI tr?c ti?p. Browser th? c�ng da viewport c�n c?n operator x�c nh?n theo docs/UI_LIVE_TEST_GUIDE.md.

## 2026-12-14 � s�u h?ng m?c theo r� so�t ?nh
- HO�N T?T (1): t�m t?t OJS du?c chuy?n HTML sang van b?n thu?n cho UI, metadata v� JSON-LD; lo?i n?i dung script/style/template, gi?i m� entity v� gi?i h?n d? d�i metadata. C� ki?m th? XSS/th?/entity.
- HO�N T?T (2): tr�ch d?n d�ng `journal.name` t? registry c�ng khai d� c?u h�nh, kh�ng d�ng technical path v� kh�ng t? d?t t�n.
- HO�N T?T (3): canonical, Open Graph, JSON-LD v� URL tr�ch d?n d�ng URL Portal tuy?t d?i t? `NEXT_PUBLIC_SITE_URL`; localhost ch? fallback development, production thi?u c?u h�nh s? fail r� r�ng; layout d�ng `metadataBase` theo hu?ng d?n Next 16.4.6.
- �� X�C MINH (4): ti�u d?/t�c gi? hi?n t?i d?n t? projection/OAI OJS th? nghi?m; kh�ng s?a d? li?u xu?t b?n. M?i thay d?i n?i dung ph?i th?c hi?n t?i OJS.
- HO�N T?T (5): DOI/license/ORCID ch? hi?n khi gi� tr? ngu?n qua ki?m tra h?p l?; ki?m th? optional/invalid hi?n c� d?t.
- HO�N T?T (6): n�t ch? m? landing OJS, kh�ng t?o PDF/galley; UI n�i r� t?p to�n van ch? xu?t hi?n khi quy?n truy c?p cho ph�p.
- Ki?m tra: `npm test` �?T 37/37; `npx tsc --noEmit` �?T; targeted ESLint �?T; `npm run build` �?T 63 trang; live probe ch? d?c �?T 12/12. `npm run lint` to�n repo FAIL do 15 l?i require + 1 warning c� s?n trong `.github/prompts/**`. PHP BLOCKED do `php` kh�ng c� trong PATH. Browser BLOCKED do package `playwright` kh�ng du?c c�i. Kh�ng d?i DB/env c?c b?/publication/access, kh�ng commit/push/merge/deploy.

## Playwright E2E (2026-12-14)
- COMPLETE: reusable isolated production setup and external `PLAYWRIGHT_BASE_URL` mode; Chromium 1440/1024/768/375 acceptance is 28/28 PASS.
- COMPLETE: fixed EN homepage horizontal overflow detected at 375px.
- NEXT: optionally add Firefox/WebKit projects in CI after installing those browsers; keep tests read-only and live-route-derived.
