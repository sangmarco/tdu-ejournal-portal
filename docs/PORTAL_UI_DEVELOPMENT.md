# Hướng dẫn phát triển giao diện Cổng TDU eJournal bằng Next.js

Ngày lập: **2026-12-09**  
Phạm vi: banner, header, footer, trang chủ và các thành phần trình bày dùng chung của **Cổng Portal**. Tài liệu này mô tả cách phát triển chung ngay trong ứng dụng Next.js hiện có; không tạo thêm một frontend độc lập và không thay đổi giao diện OJS.

## 1. Quyết định phạm vi

### 1.1. Nơi triển khai

Mọi thay đổi giao diện cổng được thực hiện trong repository:

```text
C:\dev\tdu-ejournal-portal
```

Cổng Portal tiếp tục là một ứng dụng **Next.js App Router + TypeScript + React + Tailwind CSS** duy nhất. Banner, header, footer và trang chủ nên dùng chung routing, locale, component, design tokens, kiểm thử và quy trình build của Portal.

Không triển khai các phần này tại:

```text
C:\xampp\htdocs\ojs
```

OJS là hệ thống nguồn cho dữ liệu xuất bản và quyền truy cập. Chỉ sửa plugin/projection OJS khi Portal cần thêm một trường dữ liệu công khai mà contract hiện tại chưa cung cấp.

### 1.2. Ranh giới trách nhiệm

| Hạng mục | Portal Next.js | OJS/backend |
|---|---:|---:|
| Banner/hero, header, menu, footer | Có | Không |
| Bố cục và nội dung giới thiệu trang chủ | Có | Không |
| Responsive, màu sắc, typography, accessibility | Có | Không |
| SEO, Open Graph, canonical/hreflang | Có | Không |
| Danh mục tạp chí và bài mới | Hiển thị | Cung cấp dữ liệu công khai |
| Tên/mô tả tạp chí, số, bài, tác giả, DOI, license | Không tự tạo | Quản lý và cung cấp |
| Ảnh thương hiệu chung của Portal | Quản lý trong `public/` | Không |
| Ảnh bìa số/bài xuất bản | Hiển thị URL đã kiểm tra | OJS quản lý |
| Trạng thái công khai/withdrawal | Không quyết định | Projection OJS quyết định |
| Quyền truy cập PDF/galley | Không suy diễn hoặc proxy | OJS kiểm tra entitlement |

## 2. Cấu trúc hiện tại và vị trí chỉnh sửa

| Nhu cầu | File/thư mục hiện tại | Ghi chú |
|---|---|---|
| Layout VI/EN toàn cổng | `app/[locale]/layout.tsx` | Metadata mặc định, font, `MainLayout` |
| Khung header/main/footer | `src/components/layout/MainLayout.tsx` | Đang là Client Component; chỉ thêm client boundary khi thực sự cần |
| Header và menu mobile | `src/components/layout/Header.tsx` | Locale switch giữ query string; menu có trạng thái client |
| Footer | `src/components/layout/Footer.tsx` | Ưu tiên Server Component nếu không có tương tác |
| Route trang chủ | `app/[locale]/page.tsx` | Metadata và Suspense boundary |
| Nội dung trang chủ | `app/[locale]/PortalContent.tsx` | Server Component đọc danh mục/bài từ adapter OJS |
| CSS/design tokens | `app/globals.css` | Tailwind CSS 4 và biến CSS toàn cục |
| Component dùng chung | `src/components/ui/` | Button, Card, Badge và component thông tin |
| Component bài báo | `src/components/article/` | Không trộn logic trang chủ vào component chuyên biệt nếu không tái sử dụng |
| Dịch VI/EN | `src/lib/i18n.ts` | Không hard-code một ngôn ngữ nếu nội dung cần hiển thị cả VI/EN |
| Tài nguyên tĩnh | `public/` | Logo, biểu tượng, ảnh banner đã được duyệt |

Khi thêm một khối trang chủ lớn, nên tách vào:

```text
src/components/portal/
  PortalHero.tsx
  PortalSearch.tsx
  JournalDirectory.tsx
  RecentArticles.tsx
  PortalNotices.tsx
```

Tên trên là cấu trúc đề xuất, chưa phải file đang tồn tại. Chỉ tách component khi giúp giảm độ phức tạp, tái sử dụng hoặc kiểm thử rõ hơn.

## 3. Kiến trúc component được khuyến nghị

```text
app/[locale]/layout.tsx                 (Server Component)
└── MainLayout
    ├── Header                         (Client chỉ vì menu/path/search params)
    ├── <main id="main-content">
    │   └── app/[locale]/page.tsx      (Server Component)
    │       └── PortalContent          (Server Component)
    │           ├── PortalHero
    │           ├── PortalSearch
    │           ├── JournalDirectory   (dữ liệu public projection/catalog)
    │           └── RecentArticles     (dữ liệu public projection/catalog)
    └── Footer                         (Server Component)
```

Nguyên tắc:

1. **Server Component mặc định.** Chỉ thêm `'use client'` cho menu đóng/mở, carousel có tương tác, tab hoặc hành vi cần state/browser API.
2. Không chuyển toàn bộ trang chủ sang Client Component chỉ để điều khiển một nút.
3. Truy xuất dữ liệu OJS ở server qua `src/lib/ojs/` hoặc catalog khi catalog được phê duyệt; không gọi upstream OJS trực tiếp từ trình duyệt.
4. Không để component giao diện biết token, endpoint đặc quyền hoặc payload workflow.
5. Giữ ranh giới lỗi theo từng tạp chí: một upstream lỗi không được làm biến mất dữ liệu của các tạp chí còn lại.
6. Không tạo fan-out không giới hạn. Hiện trang chủ đọc theo nhóm hữu hạn; mục tiêu production là đọc catalog materialized sau khi P1 hoàn tất.

## 4. Thiết kế từng khu vực

### 4.1. Header

Header tối thiểu gồm:

- liên kết logo/tên Portal về `/{locale}`;
- điều hướng Trang chủ, Tạp chí, Tìm kiếm;
- chuyển đổi VI/EN, giữ path và query hợp lệ;
- menu mobile dùng nút thật với `aria-expanded` và `aria-controls`;
- skip link tới `#main-content`;
- trạng thái trang hiện tại qua `aria-current="page"`.

Không đưa liên kết đăng nhập/quản trị OJS vào header nếu URL và đối tượng sử dụng chưa được duyệt. Nếu bổ sung, phải phân biệt rõ “Đăng nhập hệ thống xuất bản OJS” với trải nghiệm độc giả Portal.

### 4.2. Banner/hero trang chủ

Hero nên phục vụ tìm kiếm và định vị học thuật, không trở thành banner quảng cáo cỡ lớn. Thành phần đề xuất:

- tiêu đề Portal đã được phê duyệt;
- mô tả ngắn, trung thực;
- form tìm kiếm dùng `GET /{locale}/search?q=...`;
- ảnh/banner thương hiệu tùy chọn có kích thước cố định để tránh layout shift;
- CTA tới danh mục tạp chí hoặc hướng dẫn tác giả chỉ khi route/nội dung thật sự tồn tại.

Không hiển thị số liệu tạp chí, bài báo, lượt xem hoặc tuyên bố chất lượng nếu không tính được từ nguồn đã xác minh. Không dùng banner làm ảnh nền chứa chữ quan trọng vì ảnh khó đọc trên mobile và trình đọc màn hình.

### 4.3. Nội dung trang chủ

Thứ tự ưu tiên:

1. Hero và tìm kiếm.
2. Danh mục tạp chí công khai được cấu hình/duyệt.
3. Bài báo mới xuất bản từ projection/catalog.
4. Thông báo hoặc hướng dẫn đã được phê duyệt.
5. Liên kết trợ giúp và footer.

Mỗi khối dữ liệu phải có trạng thái:

- loading hợp lý tại Suspense boundary;
- empty trung thực;
- partial failure nêu rõ nguồn chưa tải được;
- không biến lỗi upstream thành “không có dữ liệu”.

### 4.4. Footer

Footer chỉ hiển thị thông tin có nguồn đã duyệt:

- tên Portal và đơn vị;
- liên kết danh mục, tìm kiếm, giới thiệu/liên hệ nếu nội dung đã xác minh;
- mô tả rằng dữ liệu xuất bản đến từ các tạp chí trên OJS;
- privacy/terms/license/contact chỉ khi có nội dung chính thức.

Không hard-code license toàn Portal rồi áp cho mọi bài. License của bài/tạp chí phải đến từ OJS và chỉ hiển thị khi contract public cung cấp giá trị hợp lệ.

## 5. Dữ liệu và nội dung

### 5.1. Dữ liệu tĩnh của Portal

Có thể lưu trong mã khi đó là nội dung đã được chủ dự án phê duyệt:

- nhãn điều hướng;
- tiêu đề/mô tả chung;
- đường dẫn nội bộ;
- logo và tài sản thương hiệu;
- nội dung hướng dẫn sử dụng Portal.

Nội dung VI/EN nên đặt tại tầng i18n hoặc object nội dung có type, không sao chép rời rạc giữa nhiều component.

### 5.2. Dữ liệu động từ OJS

Phải lấy qua adapter hiện có:

```text
src/lib/ojs/multiJournal.ts
src/lib/ojs/publicModel.ts
```

Nguồn public chính là projection:

```text
/{journal}/api/v1/publicPublications/issues
/{journal}/api/v1/publicPublications/issues/{issueId}
```

OAI chỉ enrich metadata cho bài đã được projection xác nhận; OAI không tạo visibility. Không sử dụng stock authenticated OJS REST với admin token cho trang chủ.

### 5.3. Ảnh

- Logo/banner Portal: đặt dưới `public/`, dùng tên file ổn định và tối ưu dung lượng.
- Cover OJS: chỉ render URL đã qua validation hiện có.
- Luôn có `width`/`height` hoặc tỷ lệ khung ổn định khi có thể.
- `alt=""` cho ảnh trang trí; alt mô tả cho ảnh mang thông tin.
- Không đưa tài liệu nguồn riêng hoặc ảnh chưa có quyền công bố vào repository.

## 6. Routing, locale và SEO

Các route chính:

```text
/{locale}
/{locale}/journals
/{locale}/journals/{slug}
/{locale}/journals/{slug}/issues/{id}
/{locale}/journals/{slug}/articles/{id}
/{locale}/search
```

Yêu cầu:

- hỗ trợ `vi` và `en`;
- mọi liên kết nội bộ giữ locale hiện tại;
- language switch thay segment locale, không làm mất query tìm kiếm;
- metadata trang chủ được tạo trong `app/[locale]/page.tsx`;
- metadata mặc định toàn cổng ở `app/[locale]/layout.tsx`;
- canonical/hreflang phải trỏ URL Portal hợp lệ, không dùng URL OJS làm canonical của trang Portal nếu chưa có quyết định SEO rõ ràng;
- không thêm metadata DOI/license/tác giả nếu nguồn không có.

## 7. Design system

Hướng thiết kế hiện được duyệt ở mức đề xuất:

- primary: `#205778`;
- primary dark: `#163B54`;
- text: `#172B3B`;
- secondary: `#64748B`;
- surface: `#F1F3F6`;
- nền trắng;
- border nhẹ, bo góc khoảng 4–8 px.

Nên đưa màu, khoảng cách và typography lặp lại vào biến CSS/Tailwind theme trong `app/globals.css`, thay vì tiếp tục hard-code hex ở từng component. Khi điều chỉnh thiết kế:

1. kiểm tra tương phản WCAG;
2. giữ focus ring rõ ràng;
3. không dựa riêng vào màu để truyền đạt trạng thái;
4. không tạo horizontal overflow ở 375 px;
5. tôn trọng `prefers-reduced-motion` nếu thêm animation;
6. hạn chế carousel tự chạy; nếu có phải dừng/điều khiển được.

## 8. Quy trình phát triển

### 8.1. Tạo nhánh

Không làm trực tiếp trên `main`. Từ nhánh nền đã được chủ dự án chọn:

```powershell
git switch -c feature/portal-homepage-ui
```

Nếu P2 chưa merge, cần quyết định rõ nhánh UI dựa trên `feature/p2-metadata-extension` hay nhánh tích hợp khác để tránh vô tình kéo P2 vào pull request UI.

### 8.2. Trình tự triển khai

1. Chốt nội dung, logo, banner và liên kết được phép công bố.
2. Lập wireframe desktop/mobile.
3. Chuẩn hóa design tokens trong `app/globals.css`.
4. Refactor Header/Footer thành component nhỏ nếu cần.
5. Tách các section của `PortalContent` nhưng giữ data fetching ở server.
6. Thêm nội dung VI/EN.
7. Kiểm tra loading/empty/error và partial failure.
8. Kiểm tra keyboard, screen size và metadata.
9. Chạy quality gates và cập nhật tài liệu/bằng chứng.
10. Push feature branch; chỉ merge sau review và các gate cần thiết đạt.

### 8.3. Lệnh kiểm tra

```powershell
npm test
npx tsc --noEmit
npm run lint
npm run build
```

Ngoài ra cần nghiệm thu giao diện ở tối thiểu:

```text
1440 × 900
1024 × 900
768 × 900
375 × 900
```

Kiểm tra cả VI và EN, menu mobile, locale switch, tìm kiếm, skip link, keyboard focus, liên kết thật và trạng thái lỗi. Không dùng kết quả kiểm thử lịch sử để tuyên bố phiên mới PASS.

## 9. Tiêu chí nghiệm thu

### Chức năng

- Header/footer xuất hiện nhất quán trên route Portal.
- Menu desktop/mobile hoạt động bằng chuột và bàn phím.
- Language switch giữ route/query phù hợp.
- Search form gửi đúng `q` đến route tìm kiếm.
- Danh mục và bài mới chỉ dùng dữ liệu public được phép.
- Một journal lỗi không làm toàn trang chủ lỗi.

### Giao diện

- Không tràn ngang ở 375 px.
- Không layout shift đáng kể do banner/ảnh.
- Typography và màu sắc nhất quán.
- Không có CTA giả hoặc link chưa hoạt động.
- Empty/error state rõ ràng bằng VI/EN.

### Accessibility

- Có một `h1` rõ ràng và heading hierarchy hợp lệ.
- Skip link hoạt động.
- Focus nhìn thấy được.
- Nút menu có accessible name/state.
- Ảnh có alt phù hợp.
- Tương phản đạt yêu cầu; không truyền đạt chỉ bằng màu.

### Security và dữ liệu

- Không có secret/token trong browser bundle hoặc repository.
- Không gọi URL upstream tùy ý từ input người dùng.
- Không render HTML OJS chưa sanitize.
- Không suy diễn license, DOI, số liệu hoặc quyền tải PDF.
- Không proxy galley và không coi “published” đồng nghĩa “PDF miễn phí”.

### Quality gates

- Unit test: PASS.
- Typecheck: PASS.
- Lint: PASS.
- Production build: PASS.
- Browser acceptance phiên hiện tại: PASS hoặc ghi rõ BLOCKED/NOT RUN.
- Live OJS check: chỉ tuyên bố PASS nếu thực sự chạy và kiểm payload phù hợp.

## 10. Những việc không thuộc tài liệu này

- Thay theme/giao diện website OJS gốc.
- Xây lại workflow tác giả, phản biện hoặc biên tập.
- Ghi trực tiếp vào DB OJS.
- Dùng credential đặc quyền để lấy dữ liệu cho trang chủ.
- Thay đổi publication/access/withdrawal trên OJS.
- Bật catalog PostgreSQL production trước khi P1 hoàn thành driver, transaction test, worker và vận hành.
- Merge vào `main` hoặc deploy production khi chưa được phê duyệt.

## 11. Kế hoạch chia pull request

Khuyến nghị tách thay đổi để review dễ hơn:

1. **PR design foundation:** tokens, typography, primitives; không đổi dữ liệu.
2. **PR shell:** header, mobile navigation, footer và accessibility.
3. **PR homepage:** hero/search/directory/recent articles và states.
4. **PR content/assets:** nội dung VI/EN và tài sản thương hiệu đã duyệt.
5. **PR acceptance:** browser tests/screenshot baseline nếu hạ tầng đã được pin.

Không bắt buộc tách nếu phạm vi nhỏ, nhưng mỗi commit phải tập trung và không trộn thay đổi plugin OJS không liên quan.

## 12. Tài liệu liên quan

- [UI_UX_GUIDELINES.md](UI_UX_GUIDELINES.md): yêu cầu wireframe và responsive.
- [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md): phạm vi Portal/Journal và ranh giới OJS.
- [ARCHITECTURE.md](ARCHITECTURE.md): kiến trúc ứng dụng và data flow.
- [CURRENT_STATE.md](CURRENT_STATE.md): hiện trạng thống nhất.
- [API_P2_REFERENCE.md](API_P2_REFERENCE.md): contract API và metadata.
- [OPERATIONS.md](OPERATIONS.md): release, rollback và vận hành.
- [TEST_REPORT.md](TEST_REPORT.md): kết quả kiểm thử thực tế và blockers.

## 13. Trạng thái tài liệu

Tài liệu này là hướng dẫn phát triển riêng cho UI shell và trang chủ Portal trong cùng ứng dụng Next.js. Nó không xác nhận một redesign đã được triển khai. Trước khi bắt đầu code cần chốt: nội dung banner, logo/ảnh được phép dùng, danh sách liên kết header/footer, CTA, và nhánh nền để tránh trộn thay đổi P2 chưa merge.
