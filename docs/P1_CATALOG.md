# P1 nền tảng tăng dần — 2026-12-07

## Phạm vi đã làm, chưa phải release
- Direct mode: React `cache` chỉ trong render request cho list/detail; aggregate truyền issue đã kiểm tra, không tải lại list cho từng issue. Trang bài dừng khi tìm thấy issue chứa bài và tái sử dụng issue đó; **worst case vẫn quét archive** vì projection v1 không có article lookup. OAI tùy chọn vẫn có thể quét metadata; chưa giải quyết toàn bộ chi phí direct mode.
- `src/lib/catalog/catalog.ts`: interface public DTO, synchronizer theo journal, lease/fencing, exponential backoff tối đa 120 giây, atomic replace contract, TTL cứng 240 giây tính từ lúc bắt đầu đọc nguồn (không từ lúc publish), purge journal fence writer đang chạy. Failure không gia hạn TTL. Snapshot rỗng hợp lệ xóa toàn bộ bài cũ; expired trả unavailable, không giả empty.
- `projectionSource.ts`: chỉ projection opt-in, tối đa một trang list, 50 issue, 20.000 bài, tuần tự detail. Deadline 90 giây kiểm tra giữa các request; request đang chạy có timeout riêng 10 giây, không bị abort ngay bởi signal sync. Không OAI tạo bản ghi. Đây là reconciliation nhỏ có giới hạn, chưa incremental cursor.
- `postgres.ts` + `integrations/portal-catalog/schema.sql`: adapter PostgreSQL injection, transaction atomic replacement, fencing, purge, GIN full-text simple VI/EN, bound query/page/registry. **Chưa có driver/pool được cấu hình, chưa chạy SQL thực, chưa nối UI/catalog reader vào web.** Memory adapter chỉ reference test, không production. Không SQLite, không sửa DB OJS.
- `/api/health` liveness no-store; `/api/ready` no-store, probe journal đầu tiên tối đa một trang, 503 khi lỗi/registry rỗng/chọn mode không được hỗ trợ. Log chỉ event/outcome/duration, không URL/query/error payload. Readiness không chứng minh mọi journal khỏe; archive >100 issue bị fail vì giới hạn probe.
- Nginx template có TLS placeholder, rate limit/timeouts/safe access log, streaming, không cache HTML/search, readiness chỉ loopback. Chưa nginx -t/deploy; không coi headers/CSP/HSTS đạt production.

## Cổng kích hoạt PostgreSQL còn BLOCKED
Không có PostgreSQL riêng được cấp/cấu hình cho lượt này. Không cài/chạy DB hoặc tự migration. `PORTAL_DATA_MODE` chỉ hỗ trợ direct/unset; chọn catalog khiến readiness fail, **không phải switch đã hoạt động**. Không tự fallback catalog lỗi sang fan-out.

Người vận hành cần phê duyệt DB portal riêng và roles reader/writer (tuyệt đối không OJS DB), driver pinned, pool/statement_timeout 5s/lock_timeout 2s; adapter transaction phải giữ cùng connection và rollback khi throw. Chạy schema trên DB thử, tests concurrent publish/purge/crash/restart/read consistency/SQL injection/expiry; mới nối reader search/browse/detail theo allowlist và runtime connection. Chạy scheduler riêng từng journal, giới hạn tổng concurrency/RPS, không job trong request web. Hiện synchronizer là hàm gọi theo journal, chưa daemon/CLI vận hành hoàn chỉnh.

Purge hiện theo journal, xóa active records và hủy token; lần reconcile mới có thể xuất bản lại nếu projection vẫn công khai. Muốn emergency hold dai dẳng cần operator blocklist được review trước khi nối production. Không rollback snapshot cũ để phục hồi bài đã rút. TTL 240s là bound phần catalog, không tuyên bố SLA đầu-cuối khi client/proxy chưa nghiệm thu.

## Đo tải
`npx tsx scripts/catalog-benchmark.ts`: synthetic memory-only 150.000 DTO, 500 lần đọc tuần tự; populate 351ms, reads 926ms, p95 2,99ms. Không HTTP, PostgreSQL, search SQL hay OJS. **Không phải 500 RPS**, không chứng minh SLO 30 phút/150k corpus production. End-to-end load BLOCKED đến khi DB và staging được cấp; không tạo tải lớn lên live OJS.

## Cổng P0 vẫn mở
Negative live/withdrawal/current publication switch, browser pinned, legal approval, backup restore và release approval không được thay thế bởi P1 unit. Không commit/push/merge/deploy hoặc đổi env/OJS trong lượt này.
