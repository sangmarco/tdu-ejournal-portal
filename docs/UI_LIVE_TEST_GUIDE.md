# Hướng dẫn kiểm tra UI trực tiếp

## Phase 1 PDF
1. Mở trang chi tiết bài VI/EN ở 1440, 1024, 768 và 375px.
2. Bài không có quyền PDF công khai không được hiện nút PDF.
3. Nếu nút hiện, nhấn nút: Portal gọi lại BFF `GET /api/pdf-access/{journal}/{article}` với `no-store`; khi được phép, tab mới phải là OJS `article/view`, không phải `article/download` hay URL Portal.
4. Với mock BFF trả 404, thông báo bản địa hóa phải xuất hiện và liên kết “Xem bài trên OJS/View article on OJS” hoạt động.
5. Không thay đổi dữ liệu xuất bản/quyền truy cập trong OJS để tạo fixture.


## T? d?ng h�a d� ch?y
`npx playwright test` tr�n production port 3117: PASS 8/8; hai project Chromium desktop VI v� Chromium 375px EN. Kh�ng c?n thay d?i d? li?u OJS.
