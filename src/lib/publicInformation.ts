import type { Locale } from './i18n';

// No journal policy or contact is asserted without an approved source.
export const publicInformation = {
  about: {
    vi: ['Giới thiệu Cổng tạp chí TDU', 'Cổng thông tin tổng hợp dữ liệu xuất bản công khai từ các tạp chí được cấu hình trên OJS. OJS quản lý quy trình xuất bản; cổng thông tin hỗ trợ tra cứu số, bài báo và trích dẫn.'],
    en: ['About TDU eJournal Portal', 'The portal aggregates public publication data from configured OJS journals. OJS manages publication workflows; the portal supports browsing issues, articles, and citations.'],
  },
  contact: {
    vi: ['Liên hệ', 'Chưa có phương thức liên hệ được xác minh để công bố trên cổng thông tin. Trang này không tiếp nhận hoặc gửi tin nhắn. Vui lòng tra cứu thông tin liên hệ do từng tạp chí công bố trên OJS; không gửi dữ liệu cá nhân tại đây.'],
    en: ['Contact', 'No verified contact method is currently available on this portal. This page does not collect or send messages. Please consult contact information published by the individual journal on OJS; do not submit personal data here.'],
  },
  editorial: {
    vi: ['Hội đồng biên tập', 'Cổng thông tin chưa có danh sách hội đồng biên tập được xác minh. Cơ cấu tổ chức và thành viên cần được tra cứu tại nguồn chính thức của từng tạp chí trên OJS.'],
    en: ['Editorial board', 'The portal does not yet have a verified editorial board roster. Consult each journal’s official OJS source for its organization and members.'],
  },
  copyright: {
    vi: ['Bản quyền và giấy phép', 'Chưa có dữ liệu giấy phép được xác minh từ OJS để hiển thị tại đây. Không suy ra quyền tái sử dụng từ việc xem được siêu dữ liệu. Hãy kiểm tra bản quyền và giấy phép của từng bài tại nguồn OJS trước khi sử dụng.'],
    en: ['Copyright and licensing', 'Verified license data from OJS is not yet available here. Metadata visibility does not grant reuse rights. Check each article’s copyright and license at its OJS source before reuse.'],
  },
  'open-access': {
    vi: ['Chính sách truy cập', 'Quyền đọc và tải toàn văn phụ thuộc vào từng tạp chí và bài báo trên OJS. Cổng thông tin không xác nhận truy cập mở, miễn phí xuất bản hoặc quyền tải PDF khi chưa có bằng chứng từ nguồn.'],
    en: ['Access policy', 'Full-text reading and download rights depend on the individual journal and article on OJS. The portal does not assert open access, waived publication fees, or PDF access without source evidence.'],
  },
  'peer-review': {
    vi: ['Quy trình phản biện', 'Chưa có chính sách phản biện được xác minh để công bố tại đây. Mô hình phản biện, thời hạn xử lý và chính sách đạo đức cần được kiểm tra tại từng tạp chí trên OJS.'],
    en: ['Peer review', 'No verified peer-review policy is available here. Check the review model, processing timelines, and ethics policy with the individual OJS journal.'],
  },
  'author-guidelines': {
    vi: ['Hướng dẫn tác giả', 'Quy định bản thảo, lệ phí và yêu cầu gửi bài cần được kiểm tra tại từng tạp chí trên OJS. Cổng thông tin chưa có hướng dẫn đã xác minh và không tiếp nhận bản thảo.'],
    en: ['Author guidelines', 'Check manuscript requirements, fees, and submission instructions with the individual OJS journal. The portal has no verified guidelines yet and does not accept manuscripts.'],
  },
  privacy: {
    vi: ['Thông tin quyền riêng tư', 'Chính sách quyền riêng tư chính thức và đầu mối phụ trách chưa được xác minh để công bố tại đây. Trang liên hệ không thu thập tin nhắn. Không suy ra cam kết về lưu trữ dữ liệu hoặc nhật ký máy chủ từ thông báo này.'],
    en: ['Privacy information', 'An official privacy policy and responsible contact have not yet been verified for publication here. The contact page does not collect messages. This notice makes no claims about data retention or server logs.'],
  },
  terms: {
    vi: ['Điều khoản sử dụng', 'Chưa có điều khoản sử dụng được phê duyệt để công bố tại đây. Thông báo này không cấp quyền sử dụng nội dung. Vui lòng kiểm tra điều khoản tại nguồn của từng tạp chí.'],
    en: ['Terms of use', 'Approved terms of use are not yet available here. This notice does not grant content usage rights. Consult the terms published by the individual journal.'],
  },
} as const;

export type PublicInformationKind = keyof typeof publicInformation;
export function informationFor(kind: PublicInformationKind, locale: Locale) {
  const [title, description] = publicInformation[kind][locale];
  return { title, description };
}
