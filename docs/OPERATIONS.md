# Runbook phát hành, triển khai, rollback và sao lưu

## Bổ sung P1 2026-12-07
Có `/api/health` liveness và `/api/ready` dependency probe no-store (journal đầu tiên, không full acceptance); giới hạn readiness ở loopback qua template `integrations/portal-catalog/nginx.conf.example`. Probe tối đa một trang nên archive lớn có thể 503; không poll dày vào OJS. Log chỉ outcome/duration. Template chưa nginx -t/deploy, cần hostname/cert và staging review. PostgreSQL catalog chỉ prototype adapter/schema, **chưa nối UI/chưa apply schema**; không bật catalog mode. Xem `P1_CATALOG.md` cho roles/transaction/timeout/purge/expiry và blockers. Mọi mô tả chưa có health/catalog ở lịch sử bên dưới được thay bởi mục này; không thay cổng P0 hoặc phê duyệt triển khai.

## Trạng thái và trách nhiệm
Đây là quy trình để người vận hành thực hiện sau phê duyệt, không phải bằng chứng đã triển khai. P0 chưa đủ điều kiện production. Chủ hệ thống duyệt nội dung pháp lý, môi trường, cửa sổ thay đổi, RPO/RTO và quyết định go/no-go. Người vận hành ghi SHA, thời gian, người duyệt, kết quả từng bước; người thứ hai rà soát khi có thể. Không ghi bí mật vào Git, manifest hay log.

## Cổng phát hành
1. Chọn SHA đã review trên feature branch; không tự merge main. Kiểm tra `git status --short --branch`, `git log`; cây release phải sạch. Không phát hành artifact từ working tree bẩn.
2. Trên môi trường build sạch: Node 22.16.0, PHP 8.2, `npm ci`, `npm test`, `php integrations/ojs-public-publications/tests/visibility.php`, `npx tsc --noEmit`, `npm run lint`, `npm run build`. Lockfile là nguồn dependency chính xác; lưu phiên bản PHP thực tế. CI không truy cập OJS riêng và không thay thế live acceptance.
3. `node scripts/release-manifest.cjs`: lưu commit, dirty=false, SHA256 lockfile, Node/Next, BUILD_ID và ngày dựng. Manifest không chứa env. `deploymentApproved=false` cố ý: người duyệt phải tạo biên bản phê duyệt riêng. Lưu checksum artifact cùng manifest trong kho artifact hạn chế quyền; không xuất `.env.local`.
4. Staging phải kiểm tra VI/EN/contact/chính sách, dữ liệu projection/OAI thật, cách ly hai chiều và negative matrix bên dưới. Browser tự động cần dependency/browser pinned trước khi coi là reproducible; workflow hiện chưa có gate này. Đây là blocker, không ghi PASS từ unit.
5. Đóng mọi blocker visibility/legal/backup; phê duyệt bằng văn bản trước chuyển traffic. Chưa chốt hostname, reverse proxy, service manager hoặc storage nên không cung cấp lệnh production giả định.

## Triển khai được phê duyệt
- Sao lưu và xác minh bản phục hồi trước; giữ artifact/config phiên bản trước. Tách release directory theo SHA, dùng cùng artifact đã nghiệm thu, không build đè thư mục đang phục vụ.
- Thiết lập env riêng ngoài Git với quyền đọc tối thiểu. Chỉ registry đã duyệt, public base đúng `/index.php` nếu nguồn cần, projection opt-in, OAI locale được xác minh. Không token/cookie quản trị; không đưa bí mật vào `NEXT_PUBLIC_*` (bị đóng vào bundle lúc build).
- Người vận hành cấu hình reverse proxy TLS/rate limit/body timeout trước Next; không expose Node trực tiếp. Không cache public dữ liệu động vượt chính sách rút bài; tôn trọng no-store. Catalog/cache mới không thuộc P0.
- Khởi động release mới trên cổng staging do người vận hành cấp; không tự dừng service khác. `npm start -- --port <cổng-đã-duyệt>` là mẫu, phải thay placeholder có kiểm soát.
- Kiểm tra readiness thủ công: HTTP VI/EN, danh mục, bài/số thật, truy vấn không kết quả, lỗi nguồn không giả empty, liên kết canonical và không dữ liệu đặc quyền. Chưa có health endpoint chuyên dụng.
- Chuyển upstream proxy có kiểm soát; theo dõi 5xx/latency/lỗi OJS/tài nguyên. Lưu bản ghi smoke test và người duyệt. Không cài plugin hoặc đổi OJS cùng đợt portal nếu chưa có kế hoạch riêng.

## Rollback
- Kích hoạt khi có rò rỉ visibility, nội dung pháp lý sai, 5xx tăng hoặc smoke test fail. Rò rỉ: cô lập route/traffic trước, không phục vụ snapshot cũ có bài đã rút.
- Người vận hành chuyển proxy về artifact/config trước đã xác minh tương thích; không `git reset --hard`, không downgrade DB hay restore OJS chỉ để rollback portal.
- Xóa/purge cache của lớp proxy nếu đã cấu hình, kiểm tra lại bản ghi bị rút không xuất hiện. Vì OJS vẫn là nguồn chuẩn, artifact cũ phải thỏa bất biến visibility hiện tại; nếu không, dùng trang bảo trì thay vì rollback không an toàn.
- Chạy smoke VI/EN/negative, ghi thời gian phục hồi và SHA; giữ artifact lỗi để điều tra an toàn. Diễn tập rollback: NOT RUN.

## Backup và restore
- Phạm vi OJS: DB snapshot nhất quán + files_dir riêng + public files + config + plugin/version. Portal: artifact/manifest, env được mã hóa, cấu hình proxy/service. Không có catalog để backup ở P0.
- Người quản trị OJS chọn phương pháp backup phù hợp DB đang dùng; snapshot DB/files cùng mốc nhất quán. Không đọc DB/config đặc quyền trong phiên code này. Không sao chép private files vào webroot/Git.
- Đề xuất cần duyệt: backup ngày, RPO <=24h, RTO <=4h; bản mã hóa ngoài máy chủ, kiểm tra checksum, giới hạn quyền và retention 30 ngày. Đây chưa phải SLA cam kết.
- Restore rehearsal tại môi trường cô lập, tắt mail/job/integration ghi ngoài, không nối production: phục hồi DB/files/config/plugin cùng phiên bản; kiểm tra checksum, đăng nhập quản trị bởi người có quyền, số/bài công khai và negative visibility; đo RPO/RTO, xóa dữ liệu diễn tập theo chính sách.
- Backup không được coi đạt nếu chỉ tạo file mà chưa restore. Backup/restore thực: NOT RUN; cần quản trị viên và phê duyệt.

## Ma trận live chỉ đọc
`node scripts/live-readonly-check.cjs` dùng env cục bộ, anonymous GET, không redirect, bỏ body và chỉ ghi status/nhãn tạp chí; chạy lại khi nguồn sẵn sàng. Đây chỉ là probe, không full acceptance.

Cần người quản trị cung cấp ID/URL fixture có sẵn và trạng thái kỳ vọng (không raw private payload): published hai context, unpublished, withdrawn, current-publication cũ, unapproved/restricted/disabled context và private galley. Kiểm tra 404/denial chung, không dữ liệu trong response/HTML, scope hai chiều, OAI không phục hồi bài bị rút. Muốn chứng minh chuyển trạng thái/SLA phải có staging và phê duyệt thay đổi riêng; read-only hiện tại không chứng minh được. Không tự xuất bản/rút bài/đổi access setting/start service.
