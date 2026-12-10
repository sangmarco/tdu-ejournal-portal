# Hiện trạng có thẩm quyền — P0/P1, 2026-12-07

## Cập nhật P1 (ưu tiên hơn mô tả chưa có catalog bên dưới)
Đã có nền tảng catalog PostgreSQL dạng code/schema/interface và synchronizer có lease/backoff/TTL/purge; **chưa kết nối PostgreSQL, chưa nối reader vào UI, chưa production**. Direct mode giảm duplicate và early-stop article lookup nhưng worst-case vẫn scan. Health/readiness và Nginx template có sẵn, chưa triển khai. Chi tiết giới hạn và bằng chứng: `P1_CATALOG.md`. Không SQLite, giữ nguyên OJS DB. P0 gates vẫn mở; không đạt nghiệm thu 500 RPS.

Tài liệu này thay thế mọi mô tả hiện trạng mâu thuẫn trong bản ghi lịch sử. Lịch sử kiểm thử không phải nghiệm thu cho bản phát hành mới. Thiết kế trong `design/tdu-ejournal-production-evolution/DESIGN.md` là kiến trúc đề xuất, không phải catalog đã triển khai.

## Đã triển khai
- Next.js 16.4.6/React, cổng VI/EN, registry tạp chí cấu hình; OJS là nguồn xuất bản chuẩn.
- Plugin độc lập `publicPublications`, contract `public-publications-v1`, chỉ GET số đã xuất bản/chi tiết. Stock issues REST yêu cầu xác thực, không dùng token quản trị để vượt qua.
- Kiểm tra đúng context, issue, section, current publication và status=3. `publishingMode=null` tường minh được chấp nhận theo schema OJS; thiếu/sai kiểu bị từ chối. ID sai định dạng được controller từ chối.
- Projection và OAI dùng `no-store`; OAI tùy chọn chỉ làm giàu theo URL chính xác, không mở rộng visibility. Chưa có catalog, PostgreSQL hoặc synchronizer.
- Bìa chỉ từ URL công khai được kiểm tra; chưa có bằng chứng quyền tải PDF, license, mô hình phản biện hoặc miễn phí xuất bản chung.
- P0 thay toàn bộ trang chính sách mẫu bằng thông báo VI/EN giới hạn theo nguồn; bỏ license cứng ở bài; contact không còn form, email, địa chỉ hay giờ làm việc chưa xác minh. Privacy/terms/hướng dẫn tác giả/gửi bài cũng không công bố cam kết mẫu như chính sách thật.
- CI mới chạy `npm ci`, unit, PHP, TypeScript, lint, build và xuất manifest SHA/lockfile/build ID. Chưa chạy trên GitHub; không tự triển khai.

## Bằng chứng và giới hạn
- Lịch sử 2026-11-26 ghi nhận 2 tạp chí, 2 số, 3 bài, cách ly hai chiều và cuối cùng OAI làm giàu 3/3. Các kết quả OAI=0 trước đó đã được sửa bằng canonical URL không có locale; không lấy lịch sử làm PASS hiện tại.
- Lượt kiểm tra chỉ đọc 2026-12-07: xem `TEST_REPORT.md`; HTTP status không chứng minh payload/merge/entitlement.
- Chưa nghiệm thu withdrawal, đổi current publication, tạp chí tồn tại nhưng chưa được cho phép/restricted/disabled, private galley, backup/restore và SLA. Không tự thay dữ liệu hay quyền truy cập để tạo bằng chứng.
- Không đáp ứng mục tiêu 100+ tạp chí/500+ RPS: aggregate còn fan-out. P1 xử lý riêng.

## Nguồn đọc tiếp
- `HANDOFF.md`: công việc tiếp theo và ràng buộc.
- `TEST_REPORT.md`: kết quả lệnh thực tế, không đồng nhất fixture với live.
- `OPERATIONS.md`: cổng phát hành, triển khai, rollback, backup; chỉ thực thi sau phê duyệt.
- `API_ENDPOINTS.md`, `OJS_API_CONTEXT.md`: bằng chứng kỹ thuật lịch sử, ưu tiên hiện trạng ở đây khi mâu thuẫn.

## Cập nhật kiểm tra backend P2 — 2026-12-10
Source projection có metadata optional bounded, checksum ORCID/ISSN, DOI chuẩn hóa và không tuyên bố ORCID verified; contract additive vẫn v1. Bản deployed **chưa phải source này**: controller khác hash và live payload không có trường P2. Projection v1, bounds/cách ly và OAI public hoạt động trong phạm vi dữ liệu tự nhiên; negative visibility đặc biệt vẫn BLOCKED. PostgreSQL 19 runtime đã chạy, nhưng ứng dụng chưa có driver/pool/cấu hình test/database riêng nên catalog integration vẫn BLOCKED.
