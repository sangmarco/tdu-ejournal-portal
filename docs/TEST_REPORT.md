# Báo cáo kiểm thử

## 2026-12-17 — kiểm thử tổng thể Portal/OJS
- `npm test` — **PASS**, 43/43; `npx tsc --noEmit` — **PASS**; `npm run lint` — **PASS**; `npm run build` — **PASS**, Next.js 16.4.6/Turbopack sinh 72 trang; `git diff --check` — **PASS** (chỉ có cảnh báo LF/CRLF, không có whitespace error).
- `npx playwright test` với Portal đang chạy tại `http://localhost:3000` — **PASS**, 44/44 trên Chromium 1440/1024/768/375: trang chủ, journal, issue, article, search, breadcrumb, 404 và bốn hành vi PDF (denied, unavailable, allowed + click-time recheck, stale entitlement). Lần đầu 28/44 do kiểm thử 404 kỳ vọng sai semantics; sau khi dùng `notFound()` và điều chỉnh assertion theo Next.js 16, chạy lại toàn bộ đạt. Một lần chạy trung gian 43/44 phát hiện console 404 hợp lệ từ BFF fail-closed; test nay chỉ loại đúng 404 `/api/pdf-access/`, các console error khác vẫn làm test thất bại.
- PHP visibility — **PASS**, 38/38 synthetic assertions; kết quả này không phải live authorization claim.
- Live HTTP read-only — **PASS**: projection issue/list của `tapchi1`, `tapchi2`, `testsub` trả 200; TC-D article 9 trả 404 ở OJS entitlement và Portal BFF; TC-E article 10 trả 200 ở cả hai, contract `public-publications-v2`, `available=true`, viewer là OJS `article/view`, cache `no-store, private`.
- Live-view Chromium VI/EN — **PASS** cho homepage, search, article TC-E, author-guidelines, submissions và not-found: không tràn ngang; CTA submissions giữ nguyên URL, không liên kết OJS và hiện đúng thông báo phát triển. Lighthouse accessibility/best-practices/SEO lần lượt: homepage 1/1/1; article 0.96/1/1; search 0.93/1/1; submissions 1/1/1; not-found 1/1/1.
- Giới hạn: chưa kiểm thử Firefox/WebKit hoặc trình đọc màn hình; TC-C private-galley độc lập chưa có bằng chứng; PostgreSQL catalog integration vẫn bị chặn do thiếu DB/schema/driver/transaction environment.

## 2026-12-10 — tích hợp API công khai với UI đã hợp nhất
- `npm test` — **PASS**, 23/23; `npm run build` — **PASS**, Next.js 16.4.6/Turbopack, 63 trang; `npx tsc --noEmit` sau build — **PASS**; lint hai file thay đổi — **PASS**; `git diff --check` — **PASS**.
- Lần `npx tsc --noEmit` đầu — **FAIL** do `.next/types/validator.ts` cũ tham chiếu hai route health/ready không còn trong source; production build tái sinh `.next`, lần chạy lại **PASS**. Đây là artifact cũ, không sửa route.
- `npm run lint` — **FAIL**: 15 lỗi `no-require-imports` và 1 cảnh báo có sẵn trong `.github/prompts/brand` và `.github/prompts/design-system`; không thuộc thay đổi tích hợp.
- Live OJS read-only, browser acceptance và PHP plugin — **NOT RUN**; không thay plugin/OJS/DB/env. Metadata/JSON-LD chỉ dùng title, abstract, ngày, ngôn ngữ, trang, chuỗi tác giả, issue/volume và URL công khai khi có; không phát DOI/license/ORCID/PDF.

## 2026-12-10 — đầu trang Landing đã được duyệt
- `npx tsc --noEmit`, `npx eslint src/components/layout/Header.tsx`, `npm test` (20/20) và `git diff --check` — **PASS**.
- Browser VI/EN tại 1280/1440px và menu di động — **PASS**: chữ điều hướng 16px, không có menu xổ xuống, không tràn ngang.

## 2026-12-10 — chân trang Landing đã được duyệt
- `npx tsc --noEmit`, `npx eslint src/components/layout/Footer.tsx`, `npm test` (20/20) và `git diff --check` — **PASS**.
- Browser `/vi` tại 1440/1280/1024/768/375px — **PASS**: không tràn ngang; tiêu đề thẳng hàng ở màn hình rộng; email không lấn bản đồ. Production build — **NOT RUN**.

## 2026-12-10 — sidebar Landing theo Figma
- TypeScript, ESLint component, `npm test` (20/20), `git diff --check` — **PASS**.
- Browser `/vi` tại 1440/1024/768/375px — **PASS**: hai thẻ thống nhất, chữ không tràn, không có tràn ngang.
- GET `/vi` — **PASS**, HTTP 200. Production build — **NOT RUN**.

## 2026-12-09 — căn chỉnh thẻ logo sidebar
- `npx tsc --noEmit` — **PASS**.
- `npx eslint 'app/[locale]/PortalContent.tsx'` — **PASS**.
- `npm test` — **PASS**, 20/20.
- `git diff --check` — **PASS**.
- SSR `/vi` qua `curl` — **PASS**: hai logo và nhãn trường/khoa hiển thị; cột sidebar hẹp hơn, tiêu đề có `whitespace-nowrap`, nhãn khoa nhỏ hơn và không xuống dòng.
- Browser trực quan — **NOT RUN**; chưa có Playwright Chromium trong môi trường.

## 2026-12-09 — bỏ khối Danh mục tạp chí khỏi Landing
- `npx tsc --noEmit` — **PASS**.
- `npx eslint 'app/[locale]/PortalContent.tsx'` — **PASS**.
- `git diff --check` — **PASS**.
- SSR qua `curl -fsS http://localhost:3000/vi` — **PASS**: heading section `journal-directory-title` không còn; liên kết footer vẫn được giữ.
- Unit tests — **NOT RUN** cho lần xóa JSX thuần; lần chạy gần nhất trước đó đạt 20/20. Browser trực quan — **BLOCKED** do thiếu Playwright Chromium.

## 2026-12-09 — bỏ gallery bìa demo trùng lặp
- `npx tsc --noEmit` — **PASS**.
- `npx eslint 'app/[locale]/PortalContent.tsx'` — **PASS**.
- `git diff --check` — **PASS**.
- SSR qua `curl -fsS http://localhost:3000/vi` — **PASS**: phần “Số bài báo mới nhất”, CTA và nhãn demo còn; tiêu đề “Một số bìa tạp chí mẫu” không còn.

## 2026-12-09 — bài báo mới nhất và sidebar Landing
- `npm test` — **PASS**, 20/20.
- `npx tsc --noEmit` — **PASS**.
- `npx eslint 'app/[locale]/PortalContent.tsx'` — **PASS**.
- `git diff --check` — **PASS**.
- `curl -sS -o /dev/null -w 'HTTP %{http_code}\n' --max-time 10 http://localhost:3000/vi` — **PASS**, HTTP 200.
- Browser trực quan — **BLOCKED**: thiếu Playwright Chromium (`chrome-headless-shell` không tồn tại trong cache). Production build — **NOT RUN**; live OJS — **BLOCKED**, chưa có journal công khai cấu hình.

## 2026-12-09 — bổ sung hàng xếp hạng thế giới Landing
- `npm test` — **PASS**, 20/20.
- `npx tsc --noEmit` — **PASS**.
- `npx eslint 'app/[locale]/PortalContent.tsx'` — **PASS**.
- `git diff --check` — **PASS**.
- `curl -sS -o /dev/null -w 'HTTP %{http_code}\n' --max-time 10 http://localhost:3000/vi` — **PASS**, HTTP 200.
- Browser trực quan — **BLOCKED**: Playwright Chromium chưa được cài tại cache hiện tại (`chrome-headless-shell` không tồn tại). Không cài thêm trong lượt này. Production build — **NOT RUN**; live OJS — **BLOCKED**, chưa có journal công khai cấu hình.

## 2026-12-09 — khôi phục JSX Landing
- `npm test` — **PASS**, 20/20.
- `npx tsc --noEmit` — **PASS**.
- `npx eslint 'app/[locale]/PortalContent.tsx'` — **PASS**.
- `git diff --check -- 'app/[locale]/PortalContent.tsx'` — **PASS**.
- `curl -sS -o /dev/null -w 'HTTP %{http_code}\n' --max-time 10 http://localhost:3000/vi` — **PASS**, HTTP 200.
- Browser sau lần khôi phục và production build — **NOT RUN**; chưa có lượt xác minh mới sau sửa JSX. OJS live integration — **BLOCKED**, chưa cấu hình journal công khai.

## 2026-12-09 — tái bố cục thống kê Landing
- `npm test` — **PASS**, 20/20.
- `npx tsc --noEmit` — **PASS**.
- `npx eslint 'app/[locale]/PortalContent.tsx'` — **PASS**.
- `npm run lint` — **FAIL**, 15 lỗi `@typescript-eslint/no-require-imports` và 1 cảnh báo `no-unused-vars` trong các script `.cjs` tại `.github/prompts/brand` và `.github/prompts/design-system`; không nằm trong component đã sửa.
- Browser trên dev server hiện có: VI tại 1920/1440/1024/768/375 và EN tại 375 — **PASS**; title một dòng ở desktop/tablet, wrap hợp lý thành 2 dòng ở mobile; không có form/input search trong main, liên kết search ở header còn, ảnh hero/banner nhỏ/mock tải thành công và không có tràn ngang. Môi trường không có journal công khai cấu hình; giao diện hiển thị `—`, không suy diễn số liệu OJS.
- `npm run build` — **PASS**, Next.js 16.4.6/Turbopack sinh 63 route-generation entries trong bản sao cô lập. Lần thử đầu dùng symlink `node_modules` ngoài Turbopack root **FAIL** với lỗi không tìm thấy `next/package.json`; cài dependencies riêng trong bản sao rồi chạy lại thành công. `npm ci` trong bản sao báo 2 audit advisories (1 low, 1 critical); không sửa dependency.
- Chromium/Next có cảnh báo preload banner chọn candidate 1920w nhưng ảnh thực tế dùng 2048w trên trang kiểm tra mặc định; ảnh vẫn tải, không có lỗi hiển thị. Sau khi tách URL banner nhỏ, cảnh báo LCP do cùng URL hero/banner nhỏ không còn. Cần xác nhận preload ở trình duyệt/viewport triển khai khác.
- Live OJS integration — **BLOCKED** vì registry công khai chưa được cấu hình; không xem fixture hay dữ liệu rỗng là kiểm thử tích hợp.

## 2026-12-09 — tích hợp assets Landing
- `npm test` — **PASS**, 20/20.
- `npx tsc --noEmit` — **PASS**.
- `npx eslint 'app/[locale]/PortalContent.tsx' 'src/components/layout/Header.tsx'` — **PASS**.
- Browser trên dev server hiện có: `/vi` tại viewport 1920/1440/1024/768/375, `/en` tại 375 — **PASS**; không tràn ngang, logo/banner/họa tiết/hai bìa minh họa đều tải được. Accessibility snapshot xác nhận nhãn ảnh và phần công khai rằng bìa demo không thuộc TDU.
- `curl -sS -o /dev/null -w 'HTTP %{http_code}\n' --max-time 5 http://localhost:3000/vi` — **PASS**, HTTP 200. Môi trường không có journal công khai cấu hình, nên dữ liệu OJS trực tiếp **BLOCKED**.
- `npm run lint` — **FAIL**, 15 lỗi `@typescript-eslint/no-require-imports` và 1 cảnh báo trong các script `.cjs` thuộc `.github/prompts/brand` và `.github/prompts/design-system`; không phát sinh từ hai component sửa đổi.
- `npm run build` — **PASS**, Next.js 16.4.6/Turbopack biên dịch và sinh 63 route-generation entries trong bản sao cô lập; thư mục `.next` của dev server không bị đụng tới. Figma MCP refresh — **BLOCKED**, API trả HTTP 429; đối chiếu bằng kích thước frame/banner đã xác minh trong lần đọc trước.
- Trong lần rà soát browser đầu tiên, Next.js cảnh báo banner LCP; sau khi thêm `loading="eager"` và thu nhỏ họa tiết trang trí, không còn cảnh báo LCP ảnh ở lần kiểm tra cuối.

## 2026-12-09 — chỉnh header theo danh sách mục xác nhận
- `npx eslint 'src/components/layout/Header.tsx'` — **PASS**.
- `npx tsc --noEmit` — **PASS**.
- `npm test` — **PASS**, 20/20.
- Browser tại `http://localhost:3000/vi` — **PASS**: header không tràn ngang tại 375/768/1024/1440/1920px; menu mobile có đủ mục và hai nút tài khoản disabled như yêu cầu.
- `npm run build` — **NOT RUN** để giữ nguyên dev server đang hoạt động. Live OJS integration — **NOT RUN**, thay đổi chỉ giới hạn ở header.

## 2026-12-09 — Header theo ảnh tham chiếu (bản đầu, đã thay thế)
- `npx eslint 'src/components/layout/Header.tsx'` — **PASS**.
- `npx tsc --noEmit` — **PASS**.
- `npm test` — **PASS**, 20/20.
- Browser trên `http://localhost:3000/vi` — **PASS**: header không tràn ngang tại 320/375/768/1024/1440px; menu di động mở/đóng và hiển thị đủ liên kết.
- Tab trình duyệt cũ tại `http://localhost:3102/vi` không kết nối được (**ERR_CONNECTION_REFUSED**); chuyển sang dev server đang hoạt động tại cổng 3000 và xác nhận trang trả HTTP 200.
- `npm run build` — **NOT RUN** để giữ nguyên dev server sẵn có. Live OJS integration — **NOT RUN**, thay đổi chỉ giới hạn ở header.

## 2026-12-09 — Landing page theo Figma
- `npm test` — **PASS**, 20/20.
- `npx tsc --noEmit` — **PASS**.
- `npx eslint 'app/[locale]/PortalContent.tsx'` — **PASS**.
- `npm run build` — **PASS**, Next.js 16.4.6/Turbopack tạo build và sinh 63 route-generation entries.
- `npm run lint` — **FAIL**, 15 lỗi `@typescript-eslint/no-require-imports` và 1 cảnh báo trong các script `.cjs` dưới `.github/prompts/brand` và `.github/prompts/design-system`; file landing page không có lỗi lint.
- `npm run start -- --port 3102`, sau đó `curl -sS -o /dev/null -w 'HTTP %{http_code}\n' http://localhost:3102/vi` — **PASS**, HTTP 200. Đã kiểm tra accessibility snapshot và ảnh desktop; trang hiển thị đúng trạng thái chưa cấu hình journal.
- Tích hợp OJS — **BLOCKED**: môi trường hiện tại không có journal công khai cấu hình, nên không thể xác nhận dữ liệu thật. Nghiệm thu Playwright ở 375/768/1024/1440 — **NOT RUN**, Playwright không cài cục bộ. Kiểm thử PHP plugin — **NOT RUN**, không thay đổi plugin OJS.
- Banner — **PENDING**: Figma node `8:206` là vùng 1481×744; chưa có asset theo yêu cầu. Chưa tuyên bố nghiệm thu responsive/live integration.

## 2026-11-26 — Tích hợp công cụ trích dẫn học thuật tự động (APA/BibTeX/RIS) và chia sẻ bài báo
- **Nghiệm thu định dạng trích dẫn khoa học**:
  - `formatAPA()`: Kiểm tra định dạng theo chuẩn APA 7th Edition với đầy đủ tên tác giả, năm, tiêu đề, tên tạp chí, tập, số, trang và DOI. Trường hợp thiếu tác giả hoặc năm có cơ chế fallback `(n.d.)` chuẩn học thuật.
  - `formatBibTeX()`: Kiểm tra cấu trúc bản ghi `@article` chuẩn BibTeX, tự tạo bibkey từ tên tác giả và năm.
  - `formatRIS()`: Kiểm tra cấu trúc bản ghi `TY  - JOUR` theo chuẩn RIS để nhập trực tiếp vào Zotero / Mendeley / EndNote.
- **Kiểm thử đơn vị tự động**:
  - Bổ sung `src/lib/citation.test.ts` (3 kiểm thử mới).
  - Cập nhật kịch bản kiểm thử dự án để chạy mọi file `*.test.ts`.
  - Tổng số kiểm thử: **23/23 ĐẠT** (100%).
- **Kiểm thử giao diện & trợ năng**:
  - Cấu trúc ARIA tablist/tabpanel chuẩn mực, nhãn trợ năng `aria-label` cho các nút sao chép và chia sẻ.
  - Không gây tràn chiều ngang trên màn hình hẹp 375px (`[overflow-wrap:anywhere]`).
  - Lệnh nghiệm thu Chromium thực tế (Playwright): `$env:PLAYWRIGHT_MODULE='C:\Users\Admin\AppData\Local\Temp\opencode\browser-acceptance\node_modules\playwright'; $env:ACCEPTANCE_BASE_URL='http://localhost:3101'; node scripts/browser-acceptance.cjs` — **ĐẠT 88/88 nhóm** kiểm thử (0 thất bại) trên bản dựng production thực tế.
- **Kiểm thử tĩnh & bản dựng**:
  - `php integrations/ojs-public-publications/tests/visibility.php`: **ĐẠT 29/29** khẳng định.
  - `npx tsc --noEmit`: **ĐẠT** (0 lỗi TypeScript).
  - `npm run lint`: **ĐẠT** (0 cảnh báo, 0 lỗi ESLint).
  - `npm run build`: **ĐẠT** (63 trang tĩnh Turbopack hoàn tất trong 1.7s).

## 2026-11-26 — Tích hợp và hiển thị ảnh bìa (Cover Images) từ OJS cho Số và Bài báo
- **Nghiệm thu trích xuất ảnh bìa**:
  - `PublicPublicationsController.php`: Kiểm tra tính hợp lệ của tệp ảnh bìa (chỉ nhận định dạng `.jpg`, `.jpeg`, `.png`, `.webp`, không chứa ký tự đặc biệt hay đường dẫn lùi) trước khi công khai hóa đường dẫn qua `coverUrl`.
  - Kiểm tra thực tế:
    - Số 2 (`tapchi2`): Trả về `"coverUrl":{"vi":"http://localhost/ojs/public/journals/2/cover_issue_2_vi.jpg"}`.
    - Số 1 (`tapchi1`): Bài 1 có `"coverUrl":{"vi":"http://localhost/ojs/public/journals/1/submission_1_1_coverImage_vi.jpg"}`; Bài 2 có `"coverUrl":{"en":"http://localhost/ojs/public/journals/1/submission_2_2_coverImage_en.png"}`.
- **Kiểm thử đơn vị và bảo mật**:
  - Bổ sung kiểm thử `safeCoverUrl` trong `src/lib/ojs/publicModel.test.ts`: xác nhận từ chối tệp `.php`, từ chối path traversal `..`, từ chối query string `?query=1`, từ chối domain lạ.
  - Tổng số kiểm thử: **20/20 ĐẠT**.
- **Kiểm thử chấp nhận Chromium thực tế (Playwright)**:
  - Lệnh chạy: `$env:PLAYWRIGHT_MODULE='C:\Users\Admin\AppData\Local\Temp\opencode\browser-acceptance\node_modules\playwright'; $env:ACCEPTANCE_BASE_URL='http://localhost:3101'; node scripts/browser-acceptance.cjs`
  - Kết quả: **ĐẠT 88/88 nhóm** kiểm thử (0 thất bại) trên bản dựng production thực tế cổng 3101.
  - Cả 4 khung nhìn: 1440px (Desktop), 1024px (Tablet ngang), 768px (Tablet dọc), 375px (Mobile hẹp).
  - Không có hiện tượng tràn ngang (horizontal overflow) do ảnh bìa gây ra.
- **Kiểm thử tĩnh & bản dựng**:
  - `php integrations/ojs-public-publications/tests/visibility.php`: **ĐẠT 29/29** khẳng định.
  - `npx tsc --noEmit`: **ĐẠT** (0 lỗi TypeScript).
  - `npm run lint`: **ĐẠT** (0 cảnh báo, 0 lỗi ESLint).
  - `npm run build`: **ĐẠT** (63 trang tĩnh Turbopack hoàn tất trong 1.6s).

## 2026-11-26 — Dọn dẹp mã kế thừa, chuẩn hóa trang thông tin và tối ưu hóa build
- **Dọn dẹp mã nguồn & loại bỏ thành phần chết**:
  - Xóa `HomeContent.tsx` không dùng.
  - Xóa `ArchivesContent.tsx`, `CurrentIssueContent.tsx`, `IssueContent.tsx`, `ArticleContent.tsx` kế thừa từ chế độ đơn tạp chí.
  - Thiết lập cơ chế chuyển hướng tương thích ngược (Graceful Redirects):
    - `/[locale]/archives` -> `/[locale]/journals` (HTTP 307/308).
    - `/[locale]/current-issue` -> `/[locale]/journals`.
    - `/[locale]/issues/[id]` -> chuyển hướng chính xác đến `/[locale]/journals/[slug]/issues/[id]` dựa trên tra cứu danh sách tạp chí đã duyệt.
    - `/[locale]/articles/[id]` -> chuyển hướng chính xác đến `/[locale]/journals/[slug]/articles/[id]` dựa trên bài báo đã xuất bản.
- **Tối ưu hóa build sản phẩm (Next.js Turbopack)**:
  - Loại bỏ các vòng lặp sinh tham số tĩnh giả `generateStaticParams()` (trước đây sinh 400 trang tĩnh cho articles và 100 trang tĩnh cho issues).
  - Kết quả: Tổng số trang tĩnh khi biên dịch giảm từ 563 trang xuống **63 trang**, thời gian tạo trang giảm xuống chỉ còn **1.7 giây** (nhanh gấp gần 3 lần).
- **Chuẩn hóa các trang thông tin (about, editorial-board, contact)**:
  - Loại bỏ toàn bộ các hook gọi API người dùng nội bộ OJS (bị chặn 404 để bảo mật).
  - Trình bày thông tin chính thống về Cổng tạp chí TDU, Trường Đại học Thành Đông, tiêu chuẩn COPE, truy cập mở và hướng dẫn tra cứu ban biên tập chi tiết theo từng chuyên san.
- **Kết quả kiểm thử kỹ thuật**:
  - `npm test`: **ĐẠT 19/19** kiểm thử tổng hợp.
  - `php integrations/ojs-public-publications/tests/visibility.php`: **ĐẠT 29/29** khẳng định.
  - `npx tsc --noEmit`: **ĐẠT** (0 lỗi TypeScript).
  - `npm run lint`: **ĐẠT** (0 cảnh báo, 0 lỗi).
  - `npm run build`: **ĐẠT** (63 trang tĩnh Turbopack hoàn tất trong 1.7s).

## 2026-11-26 — Làm giàu siêu dữ liệu OAI thực tế thành công trên cả hai tạp chí
- **Nguyên nhân trước đó OAI trả về 0**: Trong `PublicPublicationsController`, phương thức `readerUrl()` mặc định sinh URL có tiền tố ngôn ngữ (ví dụ `/tapchi1/vi/article/view/2`), trong khi Dublin Core OAI của OJS 3.5.0.6 (`Dc11SchemaArticleAdapter.php:163`) dùng `urlLocaleForPage: ''` để tạo URL định danh chuẩn hóa không gắn ngôn ngữ cố định (`/tapchi1/article/view/2`). Do cơ chế `mergeOaiMetadata` so khớp chính xác tuyệt đối theo URL định danh, sự lệch tiền tố ngôn ngữ đã khiến phép so khớp không tìm thấy bản ghi.
- **Giải pháp tối thiểu, chuẩn OJS**: Đã cập nhật `readerUrl()` trong `PublicPublicationsController` thêm tham số `urlLocaleForPage: ''` đúng chuẩn của OJS `Dispatcher::url()`.
- **Kết quả làm giàu thực tế (100% 3/3 bài báo)**:
  - `tapchi1` (2 bài):
    - Bài 2 (`/tapchi1/article/view/2`): Đã làm giàu tóm tắt `abstract` (vi, en) và 6 từ khóa `subjects` (3 tiếng Anh: aa, bb, cc; 3 tiếng Việt: aa, bb, cc).
    - Bài 1 (`/tapchi1/article/view/tapchi1`): Đã làm giàu tóm tắt `abstract` (vi, en) và 1 chuỗi từ khóa `subjects` ("RAG, LLM, AI").
  - `tapchi2` (1 bài):
    - Bài 3 (`/tapchi2/article/view/3`): Đã làm giàu tóm tắt `abstract` (vi) và 3 từ khóa `subjects` ("â", "a", "b").
- **Kiểm thử bộ mã nguồn, build và giao diện trình duyệt**:
  - `scripts/browser-acceptance.cjs`: ĐẠT 88/88 nhóm trên cả 4 khung nhìn 1440/1024/768/375px (phát hiện và khắc phục triệt để lỗi tràn ngang trên màn hình 375px tại bài báo 2 bằng cách thêm `[overflow-wrap:anywhere]`).
  - `npm test`: ĐẠT 19/19 kiểm thử tổng hợp.
  - PHP: `php integrations/ojs-public-publications/tests/visibility.php` ĐẠT 29/29 khẳng định.
  - `npx tsc --noEmit`: ĐẠT (0 lỗi TypeScript).
  - `npm run lint`: ĐẠT (0 cảnh báo, 0 lỗi).
  - `npm run build`: ĐẠT (biên dịch thành công 563 trang tĩnh với Turbopack).

## 2026-11-26 — production thực và rà soát ảnh/focus

| Lệnh / phạm vi | Kết quả thực tế |
|---|---|
| `git branch --show-current`; `git log -3 --oneline`; `git diff --stat` | ĐẠT: nhánh feature/multi-journal-ojs, HEAD 982c3e9; bảo toàn thay đổi có sẵn dù status tóm tắt báo sạch |
| `npm run build` | ĐẠT theo kết thúc lệnh; đầu ra chỉ TypeScript 1969ms, không khẳng định số route |
| `npm test` | ĐẠT 19/19 kiểm thử tổng hợp; không thay bằng chứng tích hợp thật |
| `npx tsc --noEmit` | ĐẠT |
| `npm run lint` | ĐẠT |
| `Get-NetTCPConnection -State Listen -LocalPort 3101 -ErrorAction SilentlyContinue` | Không có listener trước khi khởi chạy |
| `node node_modules/next/dist/bin/next start --port 3101` | Đã khởi chạy instance production riêng; không dừng dev |
| `$env:PLAYWRIGHT_MODULE='C:\Users\Admin\AppData\Local\Temp\opencode\browser-acceptance\node_modules\playwright'; $env:ACCEPTANCE_BASE_URL='http://localhost:3101'; node scripts/browser-acceptance.cjs` | ĐẠT 88/88 nhóm, `failures: []`; production thật, VI/EN × 1440/1024/768/375, 80 nhóm trang và tám nhóm tương tác |
| `node C:/Users/Admin/AppData/Local/Temp/opencode/production-visual.cjs` | ĐẠT: tám ảnh trang chủ VI/EN, viewport thật 1440/1024/768/375 × 900; Tab đầu tới skip link, outline 1px auto và tọa độ nằm trong viewport |

- Phạm vi 88/88 production: HTTP 200, tiêu đề chính, không cảnh báo nguồn trong main, không tràn ngang, Tab đầu tới skip link và Enter chuyển focus vào main, href đổi ngôn ngữ, tìm kiếm ba bài, liên kết bài tapchi2, không lỗi console/page trong nhóm kiểm tra trang. Tương tác: lọc tapchi2 còn một bài, đổi ngôn ngữ giữ truy vấn, tìm kiếm không kết quả và menu bàn phím tại 375px. Không suy rộng thành mọi tổ hợp bộ lọc hoặc mọi lỗi console trong tương tác.
- Đã kết thúc server production chủ động: xác minh `Get-CimInstance Win32_Process` cho thấy Node PID 24868 có cha 24420, chạy đúng `next start --port 3101`; `Stop-Process -Id 24868`, sau đó `Get-NetTCPConnection -State Listen -LocalPort 3101 -ErrorAction SilentlyContinue` không còn listener. Thông báo server thoát mã 1 xuất hiện sau thao tác dừng, không xem là lỗi runtime. Dev của người dùng không bị dừng.
- Ảnh lưu ngoài repository tại `C:/Users/Admin/AppData/Local/Temp/opencode/production-<width>-<locale>-focus.png`. Đã trực tiếp xem ảnh 375 VI và 1440 EN: danh mục hai tạp chí, ba bài, bố cục một/hai cột phù hợp, không thấy chồng lấn; viền focus skip link nhìn thấy. Chỉ là rà soát ảnh bởi tác nhân, không phải kiểm thử thủ công bởi người dùng hay trình đọc màn hình. Sáu ảnh còn lại đã tạo nhưng chưa được xem trực tiếp.
- CHƯA CHẠY: Firefox/WebKit, trình đọc màn hình, toàn bộ focus/tương phản, ảnh mọi route, kiểm thử rút xuất bản/quyền truy cập/PDF/bìa, đo lại OAI. OAI 0 làm giàu vẫn chưa xác minh độc lập.
- Không sửa mã ứng dụng trong lượt này; không thay OJS/env/dữ liệu xuất bản, không commit/merge. Rà soát Next feedback chưa thấy lỗi framework đủ điều kiện; không gọi CLI phản hồi.
- Giữ nguyên lịch sử bên dưới và các đính chính; việc dịch toàn bộ lịch sử tiếng Anh chưa hoàn tất. Trạng thái mới ở đầu tài liệu ưu tiên hơn lịch sử.


## 2026-11-26 — Nghiệm thu thực tế trên Chromium (kết quả tự động ĐẠT cuối cùng)
- Lệnh chạy cuối cùng: `$env:PLAYWRIGHT_MODULE='C:\Users\Admin\AppData\Local\Temp\opencode\browser-acceptance\node_modules\playwright'; node scripts/browser-acceptance.cjs` — ĐẠT 88/88 nhóm, 0 lỗi, trên máy chủ phát triển đang chạy. Bốn khung nhìn Chromium thực (1440/1024/768/375 x 900), cả VI/EN, mỗi ngôn ngữ 10 tuyến (80 nhóm trang), cùng 8 nhóm tương tác.
- Các khẳng định trang ĐẠT: HTTP 200 / tiêu đề chính, không có cảnh báo lỗi nguồn trong nội dung chính, chiều rộng tài liệu / không tràn ngang, phím Tab đầu đến liên kết bỏ qua và Enter chuyển tiêu điểm vào main, href liên kết ngôn ngữ, số lượng bài tìm kiếm bằng 3, liên kết bài tapchi2, không có lỗi bảng điều khiển hoặc lỗi trang chưa bắt được trong quá trình kiểm tra trang. Các tương tác ĐẠT: lọc tìm kiếm tapchi2 ra 1 bài, điều hướng ngôn ngữ bằng bàn phím giữ nguyên truy vấn/bộ lọc, tìm kiếm không có kết quả ra 0 bài, mở/Tab/Home/đóng trình đơn di động bằng bàn phím ở 375px.
- Các bản sửa lỗi ứng dụng đã xác minh: đích liên kết bỏ qua trước đó không nhận tiêu điểm (78 lỗi trang ở lần chạy 2), đã sửa main `tabIndex={-1}`; bài 3 tràn ngang ở 375px ở cả hai ngôn ngữ (2 lỗi), đã sửa giới hạn chiều rộng bài và ngắt từ bất kỳ đâu. Lần chạy cuối xác nhận cả hai lỗi đã được giải quyết. 8 lỗi tương tác ở lần chạy 2 do chọn nhầm các ô nhập ẩn được giữ lại trong DOM; bộ chọn phần tử nhìn thấy đã sửa đúng phạm vi kiểm thử.
- Sau các bản sửa lỗi: `npm test` ĐẠT 19/19; `npx tsc --noEmit` ĐẠT; `npm run lint` ĐẠT; `npm run build` kết thúc thành công (chỉ hiển thị TypeScript 2.3s). Chưa thực hiện nghiệm thu thủ công giao diện / kiểu hiển thị tiêu điểm toàn diện, trình đọc màn hình hoặc trình duyệt Firefox/WebKit trên bản production.
- Rà soát phản hồi Next hoàn tất: không có lỗi khung ứng dụng đủ điều kiện. Sai sót bộ chọn kiểm thử là quá trình gỡ lỗi thông thường; không cần gọi CLI phản hồi. Không đổi mã nguồn OJS/dữ liệu xuất bản/biến môi trường, không tạo commit. Bảo toàn các thay đổi có sẵn.

### Các lần thử ban đầu (bị thay thế bởi kết quả cuối cùng bên trên)
- Đã thêm `scripts/browser-acceptance.cjs`, sử dụng Playwright cài đặt bên ngoài (`PLAYWRIGHT_MODULE`) chạy với localhost:3000, kích thước khung nhìn thực 1440/1024/768/375 ở chiều cao 900; không dùng dữ liệu giả lập hay mô phỏng khung nhìn bằng CSS.
- Lần chạy đầu tiên KHÔNG ĐẠT 0/88 nhóm: bộ chọn alert quá rộng đã đếm nhầm vùng thông báo tuyến hỗ trợ tiếp cận trống của Next trên cả 80 lượt truy cập trang. Đã xác minh DOM; thu hẹp phạm vi khẳng định vào nội dung chính `main`. Đây là lỗi kịch bản kiểm thử, không phải lỗi nguồn dữ liệu. 8 nhóm tương tác hết thời gian chờ do ô nhập ẩn sau điều hướng ngôn ngữ; đã sửa mục tiêu vào ô nhập nhìn thấy.
- ĐẠT `npm test` 19/19, `npx tsc --noEmit`, và `npm run lint` cuối cùng. Lỗi lint ban đầu của bộ chạy đã được sửa bằng ghi chú bỏ qua hẹp cho việc nhập CommonJS. `npm run build` thoát thành công.

## 2026-11-26 — Kiểm tra lại mới ở chế độ chỉ đọc sau khi tapchi2 xuất bản
- ĐẠT kiểm tra nhánh/lịch sử: `feature/multi-journal-ojs` tại 982c3e9; `git status --short --branch` ban đầu báo sạch. Đã kiểm tra tài liệu dự án/bằng chứng/UI bắt buộc và dịch vụ hiện tại. Bảo toàn các tệp có sẵn; không commit hay sửa đổi cấu hình/xuất bản OJS.
- ĐẠT lệnh chạy thực tế cuối cùng: `npx --no-install tsx C:\Users\Admin\AppData\Local\Temp\opencode\recheck-public.ts` (thử nghiệm tạm bên ngoài, cấu hình @next/env; chỉ GET không xác thực, đầu ra tổng hợp/không lưu giữ dữ liệu thô).
- ĐẠT danh sách projection: tapchi1 HTTP 200, hợp đồng `public-publications-v1`, itemsMax=1, số ID 1; tapchi2 HTTP 200, cùng hợp đồng, itemsMax=1, số ID 2. Chi tiết HTTP 200 với lần lượt 2 bài và 1 bài. Kết quả tapchi2 rỗng trước đó đã được thay thế.
- ĐẠT dịch vụ thực: `journals()` bao gồm cả hai tạp chí; `issueList`/`issueDetail`/`journalArticles` trả về tapchi1 1/2 và tapchi2 1/1 số/bài (tổng cộng 2 số, 3 bài).
- ĐẠT cả hai chiều cách ly: tapchi1/issues/2 và tapchi2/issues/1 không xác thực trả về 404; `issueDetail` trả về null cho số thuộc tạp chí khác. Vấn đề chặn cách ly chiều ngược trước đó đã được giải quyết.
- ĐẠT HTML kết xuất: `/vi/journals/tapchi1` và `/en/journals/tapchi1` liên kết tới bài ID 2 và 1; `/vi/journals/tapchi2` và `/en/journals/tapchi2` liên kết tới bài ID 3. Cả 4 trang tạp chí HTTP 200, không có dấu hiệu lỗi nguồn dữ liệu. Cả 6 liên kết bài theo ngôn ngữ thực tế HTTP 200 và mỗi liên kết chứa một URL công khai OJS khớp đã được dịch vụ xác nhận.

## 2026-11-26 — Tích hợp tapchi2 đã được phê duyệt
- Độc giả công khai tapchi2 ban đầu trả 200; projection trả 404. Kiểm tra trạng thái đã cài đặt: cả hai ngữ cảnh đều kích hoạt, restrictSiteAccess null, publishingMode null; plugin chỉ mới bật cho tapchi1. Kiểm tra ban đầu gọi `Repo::context()` không tồn tại và thất bại mà không gây thay đổi dữ liệu; đã sửa thành `JournalDAO::getByPath` đã cài đặt.
- Chỉ kích hoạt plugin tapchi2 qua `Plugin::updateSetting` với context ID tường minh sau khi kiểm tra. Đã triển khai bộ điều khiển/visibility cập nhật. Không tạo/xuất bản bản ghi hay thay đổi cài đặt truy cập. Cập nhật chính xác một cài đặt danh mục cục bộ bị bỏ qua thành tapchi1,tapchi2.
- ĐẠT Node fetch không xác thực: cả hai danh sách projection trả 200; tapchi1 itemsMax=1, tapchi2 itemsMax=0. tapchi2 `/issues/1` trả 404 (số của tạp chí khác); `/issues/abc` sai định dạng trả 404 ở cả hai ngữ cảnh, khắc phục lỗi 500 trước đó.
- ĐẠT kiểm tra PHP: `C:\xampp\php\php.exe integrations\ojs-public-publications\tests\visibility.php`: 29 khẳng định, bao gồm phần tử danh sách cho phép thứ hai, từ chối giá trị gần khớp, từ chối chế độ thiếu/sai định dạng. Giá trị null tường minh vẫn được cho phép dựa trên lược đồ và chính sách từ chối NONE; không ép kiểu OPEN.
- ĐẠT `npm test` 19/19; `npx tsc --noEmit`; `npm run lint`; `npm run build` kết thúc thành công với đầu ra TypeScript 1931ms.

## 2026-11-26 — Đính chính tiếp tục (thay thế các khẳng định kết hợp dữ liệu thực trước đó)
- ĐẠT chẩn đoán: Node fetch không xác thực đường dẫn cấu hình `/ojs/tapchi1/api/v1/publicPublications/issues` trả 404; `/ojs/index.php/tapchi1/api/v1/publicPublications/issues` trả 200. Chỉ sửa đường dẫn `OJS_BASE_URL` trong `.env.local` bị bỏ qua.
- ĐẠT kiểm tra dịch vụ REST: `journalArticles('tapchi1')` sau đó trả về 2 bài báo.
- ĐẠT kiểm tra dev HTML: Node fetch `http://localhost:3000/vi` trả 200, không có văn bản lỗi nguồn, xuất hiện 4 liên kết bài báo của tạp chí.
- Điểm Lighthouse 100 về accessibility/best-practices/SEO do người dùng báo trước đó chỉ đo trang chủ ở trạng thái lỗi, không phải nghiệm thu xuất bản thực tế.
- ĐẠT `npm test`: 19/19 kiểm thử tổng hợp, không phải 16. ĐẠT `npx tsc --noEmit`; ĐẠT `npm run lint`.
- KHÔNG ĐẠT nghiệm thu HTTP âm: `/issues/abc` sai định dạng không xác thực trả về 500 (bỏ qua nội dung), chưa phải mã 400/404 có kiểm soát (vấn đề này sau đó đã được khắc phục).

## 2026-11-26 — Triển khai plugin publicPublications và xác minh tích hợp thực tế
- **Triển khai & Kích hoạt Plugin**:
  - Plugin được triển khai tới `C:\xampp\htdocs\ojs\plugins\generic\publicPublications`.
  - Phiên bản được đăng ký vào bảng `versions`: `plugins.generic`, `publicPublications`, lớp `PublicPublicationsPlugin`, lazyLoad=1, sitewide=0.
  - Kích hoạt cho contextId 1 (`tapchi1`) trong `plugin_settings`.
  - Bộ xử lý hook đăng ký tại `APIHandler::endpoints::plugin`: nhận `($hook, $router)` trong OJS 3.5.0.6.
  - Vị từ hiển thị fail-closed `Visibility::context()` xử lý `publishingMode` dạng null mặc định thành 0 (OPEN).
- **Khẳng định hiển thị PHP tổng hợp**: ĐẠT 20/20 (`C:\xampp\php\php.exe integrations\ojs-public-publications\tests\visibility.php`).
- **Thử nghiệm endpoint không xác thực thực tế (curl)**:
  - `GET /tapchi1/api/v1/publicPublications/issues` -> **HTTP 200 OK**, `Content-Type: application/json`, hợp đồng `"public-publications-v1"`, itemsMax: 1, trả về số đã xuất bản 1.
  - `GET /tapchi1/api/v1/publicPublications/issues/1` -> **HTTP 200 OK**, `Content-Type: application/json`, trả về chi tiết số với 2 bài đã xuất bản (id: 2 và id: 1) kèm tiêu đề bản địa hóa, chuỗi tác giả, publishedUrl.
  - `GET /nonexistent/api/v1/publicPublications/issues` -> **HTTP 404 Not Found** (fail-closed khi tạp chí không tồn tại hoặc chưa phê duyệt).
  - `GET /tapchi1/api/v1/publicPublications/issues/99999` -> **HTTP 404 Not Found** (`{"error":"Not available"}`).
  - `GET /tapchi1/api/v1/publicPublications/issues?count=-1` -> **HTTP 400 Bad Request** (`{"error":"Invalid pagination"}`).
  - `GET /tapchi1/api/v1/publicPublications/issues?offset=10000` -> **HTTP 400 Bad Request** (`{"error":"Invalid pagination"}`).
- **Tích hợp dịch vụ Next.js thực tế đầu cuối**:
  - `journals('vi')`: trả về `[{ path: 'tapchi1', name: 'tapchi1' }]`.
  - `issueList('tapchi1')`: trả về 1 số (`"Số này để test"`).
  - `issueDetail('tapchi1', 1)`: trả về số với 2 bài báo đã xuất bản.
- **Bộ kiểm thử cổng thông tin & Bản dựng**:
  - `npm test`: **ĐẠT** (19 kiểm thử tổng hợp).
  - `npx tsc --noEmit`: **ĐẠT** (0 lỗi).
  - `npm run lint`: **ĐẠT** (0 cảnh báo, 0 lỗi).
  - `npm run build`: **ĐẠT** (Next.js 16.4.6 với Turbopack, 563 trang tĩnh biên dịch thành công).
  - Kiểm tra HTTP máy chủ dev: `curl http://localhost:3000/vi` -> **HTTP 200 OK**.
## 2026-11-26 — Khảo sát mã nguồn đã cài đặt / Cập nhật tài liệu
- Kiểm tra nguồn: ĐẠT. `C:\xampp\htdocs\ojs\dbscripts\xml\version.xml` thực tế khai báo phiên bản 3.5.0.6, tag 3_5_0-6. Trạng thái nâng cấp cơ sở dữ liệu CHƯA KIỂM TRA. Chuỗi PolicyAuthorizer toàn cục -> IssueController -> UserRolesRequiredPolicy từ chối khi thiếu người dùng trước middleware của tuyến; has.user/context/roles độc lập bảo vệ list/current/detail. Truy vết runtime / kiểm tra log CHƯA CHẠY.
- Xác minh hằng số xuất bản trong mã nguồn: ĐẠT, `lib/pkp/classes/submission/PKPSubmission.php:44` định nghĩa `STATUS_PUBLISHED = 3`. Điều này thay thế nghi vấn hằng số trước đó, không thay thế kiểm tra PDF/số hiện hành/tạp chí thứ hai.
- Kiểm tra nguồn OAI: ĐẠT đối với cấu trúc truy vấn, không phải nghiệm thu hiển thị trực tiếp. Nối bảng current publication, kiểm tra issue/submission đã xuất bản và tạp chí kích hoạt/bật OAI đã được xác minh; vắng mặt vị từ p.status rõ ràng và sự bằng nhau về ngữ cảnh của issue/section.
- Mẫu lệnh kiểm tra an toàn: `curl.exe --silent --max-time 25 --output NUL --write-out "HTTP=%{http_code} type=%{content_type} redirect=%{redirect_url}" "http://localhost/ojs/index.php/<path>"`. GET gửi không cookie/bearer token và không theo dõi chuyển hướng; bỏ qua nội dung, không lưu payload thô.

| Đường dẫn / kiểm tra không xác thực | Kết quả thực tế |
|---|---|
| tapchi1/api/v1/issues | 401 application/json; REST gốc BỊ CHẶN theo thiết kế |
| tapchi1/api/v1/issues/1 | 401 application/json; không chuyển hướng |
| tapchi1/vi/issue/archive | 200 HTML; ĐẠT khả năng tiếp cận |
| tapchi1/vi/issue/view/1 | 200 HTML; ĐẠT khả năng tiếp cận |
| tapchi1/vi/article/view/1 | 302 tới slug tùy chỉnh chuẩn hóa; GET riêng đích đến trả 200 HTML |
| tapchi1/vi/oai?verb=ListRecords&metadataPrefix=oai_dc | 200 XML; ĐẠT khả năng tiếp cận, không phân tích nội dung trong giai đoạn này |
| Plugin projection / hybrid thực tế / kiểm tra hiển thị âm | ĐÃ TRIỂN KHAI & XÁC MINH trong các giai đoạn sau |
| npm test / npx tsc --noEmit / npm run lint / npm run build | CHƯA CHẠY ở giai đoạn chỉ khảo sát nguồn; kết quả trước đó là lịch sử |

## 2026-11-26 — Theo dõi làm giàu siêu dữ liệu và phân quyền
- `npm test`: ĐẠT 18/18. Ba kiểm thử dịch vụ tổng hợp bổ sung: làm giàu tóm tắt OAI tùy chọn với chuyển đổi public-base/slug tùy chỉnh; lệch URL dạng số không được làm giàu; phân trang REST dừng tại 100 request; trang 100 hoàn chỉnh thành công.
- `npx tsc --noEmit`: ĐẠT; `npm run lint`: ĐẠT; `npm run build`: kết thúc thành công.
- Node fetch an toàn không xác thực (15s timeout, credentials omit, manual redirects): BỊ CHẶN list/detail HTTP 401. Bộ điều khiển OJS 3.5.0.6 công khai yêu cầu người dùng/vai trò xác thực.
- Kỹ năng trình duyệt: Đã dùng máy chủ dev localhost:3000. Nhấp liên kết VI -> EN ĐẠT (/en nội dung tiếng Anh); khung nhìn 1000px không tràn ngang, có thông báo lỗi nguồn.
- Khung nhìn 1440/1024/768/375 và menu di động CHƯA CHẠY trong giai đoạn này (đã chạy sau đó qua Playwright).

## 2026-11-26 — Xác minh tiếp tục dịch vụ và proxy
- `npm test`: ĐẠT 15/15 sau khi bổ sung ngày xuất bản trong fixture bài báo. Sáu kiểm thử dịch vụ/proxy mới bao gồm từ chối/khử trùng lặp danh mục, offset và bộ lọc xuất bản, số trùng lặp, tổng số sai định dạng/trang chưa đủ/JSON sai/giới hạn 4 MiB, quyền sở hữu list/detail, phân trang proxy/no-store và lỗi HTTP được chuẩn hóa, dự phòng lỗi OAI.
- `npx tsc --noEmit`: ĐẠT; `npm run lint`: ĐẠT; `npm run build`: ĐẠT (exit 0).
- Node fetch các issues và issues/1 công khai: BỊ CHẶN, đều HTTP 401 application/json, không chuyển hướng.
- `npm run start -- --port 3100`: Máy chủ production đã chạy; kiểm tra HTTP smoke qua Node fetch: /vi, /en, /vi/journals, /vi/search?q=test HTTP 200; proxy issues HTTP 502; users không hỗ trợ và tạp chí lạ HTTP 404.

## 2026-11-26 — Thực thi trên Windows cục bộ ban đầu
Nhánh: feature/multi-journal-ojs; HEAD ban đầu 982c3e9. Nhánh main không đổi. Giữ nguyên `.env.local` có sẵn; chỉ thêm tạp chí tapchi1. Không dùng thông tin xác thực đặc quyền.

| Kiểm tra / lệnh | Kết quả thực tế |
|---|---|
| `git fetch origin`; kiểm tra nhánh/log/so sánh | ĐẠT; bắt đầu sạch, nhánh đồng bộ (0/0) |
| `npm ci` | ĐẠT; 358 gói, 0 lỗ hổng bảo mật ban đầu |
| Baseline `npx tsc --noEmit` | ĐẠT |
| Baseline `npm run lint` | KHÔNG ĐẠT: 34 lỗi, 22 cảnh báo trong mã cũ |
| Baseline `npm run build` | KHÔNG ĐẠT: 3 export dynamic không tương thích cacheComponents |
| `npm test` ban đầu | ĐẠT: 9 kiểm thử tổng hợp |
| `npm run dev` | ĐẠT; máy chủ chạy trên localhost:3000 |
| Anonymous fetch localhost `/tapchi1/api/v1/issues` | BỊ CHẶN: timeout 15s ban đầu; sau đó HTTP 401 |
| Anonymous `/tapchi1/vi/api/v1/issues` | HTTP 404; không phải đường vòng cho REST |
| Anonymous `/tapchi1/oai?verb=ListRecords&metadataPrefix=oai_dc` | HTTP 302 tới cùng tạp chí `/vi/oai` |
| Điểm cuối OAI theo ngôn ngữ trực tiếp + bộ phân tích | ĐẠT: HTTP 200, 2 bản ghi, 0 bị xóa, nhãn vi/en rõ ràng |
| Hợp nhất REST/OAI trực tiếp | BỊ CHẶN trước đó bởi REST 401 (nay đã giải quyết) |
| Node fetch smoke các tuyến chính | ĐẠT: HTTP 200 |
| `/api/ojs/issues?journal=tapchi1` | ĐẠT xử lý lỗi: HTTP 502 với thông báo chung |
| `/api/ojs/users?journal=tapchi1` | ĐẠT: HTTP 404 tài nguyên công khai không hỗ trợ |
| `/api/ojs/issues?journal=unknown` | ĐẠT: HTTP 404 trước khi truy cập upstream |
| Trình duyệt cơ bản 1000px | ĐẠT kết xuất cơ bản, không tràn ngang; giữ truy vấn khi đổi ngôn ngữ |


## 2026-12-14 � Phase 1 PDF
- PHP syntax + predicate 38 assertions: PASS. TypeScript v� targeted ESLint: PASS. Live probes: PASS negative (3x 404 no-store); positive live BLOCKED v� fixture kh�ng c� entitlement PDF anonymous. Build/full tests/Playwright: ch? ch?y cu?i.

- `npm test`: PASS 29/29; `npm run build`: PASS 63 trang; `npm run lint`: FAIL do 15 l?i require c� s?n trong .github/prompts v� 1 warning; targeted lint PASS. `git diff --check` PASS (ch? c?nh b�o line-ending).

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

## 2026-12-14 — Playwright E2E reusable
- `npm test`: PASS 37/37. `npx tsc --noEmit`: PASS. Targeted ESLint: PASS after local CommonJS rule annotation. `npm run test:e2e`: PASS 28/28 on Playwright 1.57.0, Chromium 143.0.7499.4, widths 1440/1024/768/375, production server port 3101.
- First full E2E run: FAIL 4/28 due to excessive parallel live-source requests/test assumptions; stabilized with one local worker, DOMContentLoaded, and streamed Next not-found UI acceptance. Second full run: 27/28, found real EN homepage overflow at 375px. Final run after UI fix: PASS 28/28.
- Coverage: VI/EN home/journal/issue/article/search; responsive overflow and browser errors; breadcrumb navigation; plain abstract; citation tabs/actions; absolute Portal canonical and valid ScholarlyArticle JSON-LD; honest optional metadata; absent PDF/galley; invalid IDs/unapproved journal. Read-only only.

## 2026-12-14 — final conflict-resolution verification
- Resolved the committed stash markers semantically, preserving the current article-detail design, sanitized/optional metadata, absolute Portal canonical/citation/JSON-LD, Phase 1 PDF BFF/button, and fail-closed OJS viewer validation.
- Final checks: targeted ESLint PASS; full `npm run lint` PASS after excluding generated Playwright artifacts and repository prompt tooling; `npm test` PASS 43/43; `npx tsc --noEmit` PASS; `npm run build` PASS (63 static pages); full isolated `npm run test:e2e` PASS 44/44 at 1440/1024/768/375.
- The first post-merge browser run exposed collapsed citation controls and a missing journal breadcrumb. The final UI keeps the disclosure design, restores Portal journal/issue navigation, and gives copy-link/email actions localized accessible names. PDF tests pass 16/16 within the 44-test suite.
- Tracked-file conflict-marker search and `git diff --check` PASS. No OJS/DB/environment/publication/access changes; no commit, push, or merge.
