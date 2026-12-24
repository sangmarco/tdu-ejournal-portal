import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Locale, locales } from "@/lib/i18n";

interface AuthorGuidelinesPageProps {
  params: Promise<{ locale: Locale }>;
}

type GuidelineSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  items?: string[];
};

const content = {
  vi: {
    metadataTitle: "Hướng dẫn tác giả",
    metadataDescription:
      "Hướng dẫn chuẩn bị bản thảo, gửi bài, phản biện, chỉnh sửa và xuất bản trên hệ thống tạp chí khoa học.",
    breadcrumb: "Hướng dẫn tác giả",
    title: "Hướng dẫn dành cho tác giả",
    intro:
      "Trang này trình bày quy trình chuẩn bị và gửi bản thảo theo thông lệ của các tạp chí đại học vận hành trên OJS. Tác giả cần chọn đúng tạp chí/chuyên san và ưu tiên yêu cầu riêng được công bố tại trang nộp bài của tạp chí đó.",
    quickTitle: "Tra cứu nhanh",
    checklistTitle: "Danh mục kiểm tra trước khi gửi",
    checklist: [
      "Bản thảo là công trình nguyên gốc, chưa xuất bản và không đồng thời được xem xét ở nơi khác.",
      "Chủ đề phù hợp với phạm vi của tạp chí/chuyên san đã chọn.",
      "Tiêu đề, tóm tắt và từ khóa được cung cấp bằng các ngôn ngữ mà tạp chí yêu cầu.",
      "Thông tin tác giả, cơ quan, email và tác giả liên hệ đầy đủ, chính xác trên hệ thống.",
      "Bản thảo ẩn danh đã loại bỏ tên, cơ quan, lời cảm ơn và dấu vết nhận diện khi tạp chí áp dụng phản biện kín.",
      "Mọi bảng, hình và tài liệu bổ sung đều được đánh số, chú thích và dẫn chiếu trong bài.",
      "Tài liệu tham khảo trong danh mục khớp với trích dẫn trong nội dung; DOI hoặc URL được cung cấp khi có.",
      "Các tuyên bố cần thiết về đạo đức, xung đột lợi ích, tài trợ, dữ liệu và đóng góp tác giả đã được khai báo.",
      "Tất cả đồng tác giả đã đọc, đồng ý nội dung và chấp thuận việc gửi bài.",
    ],
    sections: [
      {
        id: "scope",
        title: "1. Chọn tạp chí và loại bài",
        items: [
          "Đọc mục tiêu, phạm vi và các chuyên mục của tạp chí trước khi chuẩn bị hồ sơ.",
          "Chọn đúng loại bài, ví dụ bài nghiên cứu, bài tổng quan, trao đổi học thuật hoặc loại bài khác được tạp chí chấp nhận.",
          "Không gửi cùng một bản thảo tới nhiều tạp chí trong cùng thời gian.",
        ],
      },
      {
        id: "preparation",
        title: "2. Chuẩn bị bản thảo",
        items: [
          "Sử dụng mẫu bài và định dạng tệp do tạp chí đích công bố. Nên nộp tệp có thể biên tập khi được yêu cầu; bản PDF không thay thế tệp nguồn ở giai đoạn biên tập.",
          "Một bài nghiên cứu thường gồm: tiêu đề; tóm tắt; từ khóa; giới thiệu; phương pháp; kết quả; thảo luận; kết luận; lời cảm ơn hoặc tài trợ; tuyên bố; tài liệu tham khảo.",
          "Viết rõ ràng, nhất quán; kiểm tra chính tả, thuật ngữ, đơn vị đo, số liệu và sự khớp nhau giữa nội dung, bảng và hình.",
          "Không đưa dữ liệu nhận diện tác giả vào bản dành cho phản biện nếu tạp chí yêu cầu phản biện kín. Chuẩn bị riêng trang thông tin tác giả hoặc bản đầy đủ khi hệ thống yêu cầu.",
        ],
      },
      {
        id: "metadata",
        title: "3. Metadata và hồ sơ tác giả",
        items: [
          "Nhập đầy đủ tiêu đề, tóm tắt và từ khóa trên OJS; không chỉ tải tệp rồi bỏ trống metadata.",
          "Ghi đúng thứ tự tác giả, họ tên, cơ quan công tác, quốc gia và email. Chỉ khai ORCID của chính tác giả và sử dụng định danh hợp lệ.",
          "Chỉ liệt kê người có đóng góp học thuật đáng kể; xác định một tác giả liên hệ chịu trách nhiệm trao đổi trong suốt quy trình.",
          "Khai báo nguồn tài trợ, xung đột lợi ích và vai trò đóng góp của từng tác giả khi tạp chí yêu cầu.",
        ],
      },
      {
        id: "ethics",
        title: "4. Liêm chính và đạo đức nghiên cứu",
        items: [
          "Không đạo văn, tự đạo văn, ngụy tạo, làm sai lệch dữ liệu hoặc thao túng trích dẫn.",
          "Nghiên cứu liên quan đến con người, động vật hoặc dữ liệu nhạy cảm phải tuân thủ quy định áp dụng và nêu thông tin phê duyệt/đồng thuận khi cần.",
          "Tác giả phải có quyền sử dụng văn bản, hình ảnh, bộ dữ liệu và tài liệu của bên thứ ba; ghi nguồn và xin phép theo quy định.",
          "Thông báo ngay cho Ban biên tập nếu phát hiện sai sót quan trọng hoặc vấn đề đạo đức trước hay sau xuất bản.",
        ],
      },
      {
        id: "submission",
        title: "5. Gửi bài trực tuyến trên OJS",
        items: [
          "Đăng ký hoặc đăng nhập vào hệ thống nộp bài chính thức của tạp chí; không gửi qua kênh không được công bố.",
          "Chọn đúng tạp chí/chuyên san, chuyên mục và ngôn ngữ bài viết; xác nhận từng mục trong danh sách kiểm tra.",
          "Tải bản thảo và các tệp bổ sung cần thiết, sau đó nhập metadata đầy đủ cho tất cả tác giả.",
          "Kiểm tra màn hình xác nhận trước khi hoàn tất. Sau khi gửi, lưu mã bài và theo dõi trạng thái trong tài khoản hoặc email thông báo.",
        ],
      },
      {
        id: "review",
        title: "6. Sàng lọc biên tập và phản biện",
        paragraphs: [
          "Tòa soạn thường kiểm tra phạm vi, cấu trúc, định dạng, tính đầy đủ của hồ sơ và các vấn đề liêm chính trước khi quyết định có chuyển phản biện hay không. Bản thảo có thể được trả lại để hoàn thiện kỹ thuật hoặc bị từ chối ở vòng sơ loại.",
        ],
        items: [
          "Bản thảo qua sơ loại được gửi tới chuyên gia phù hợp theo chính sách phản biện của tạp chí.",
          "Kết quả có thể là chấp nhận, sửa nhỏ, sửa lớn hoặc từ chối. Yêu cầu chỉnh sửa không đồng nghĩa với chấp nhận xuất bản.",
          "Danh tính tác giả và phản biện được xử lý theo mô hình phản biện mà tạp chí công bố; các bên phải giữ bí mật nội dung bản thảo.",
        ],
      },
      {
        id: "revision",
        title: "7. Chỉnh sửa và phản hồi phản biện",
        items: [
          "Nộp bản sửa trong thời hạn được thông báo hoặc chủ động xin gia hạn trước khi hết hạn.",
          "Kèm thư phản hồi theo từng ý kiến: trích lại nhận xét, mô tả thay đổi và chỉ rõ vị trí đã sửa.",
          "Nếu không đồng ý, phản hồi bằng lập luận học thuật và bằng chứng; giữ thái độ chuyên nghiệp, không bỏ qua nhận xét.",
          "Bảo đảm bản sửa sạch, bản có đánh dấu thay đổi và tệp bổ sung được đặt tên rõ ràng nếu tạp chí yêu cầu.",
        ],
      },
      {
        id: "decision",
        title: "8. Quyết định, biên tập và xuất bản",
        items: [
          "Ban biên tập chịu trách nhiệm về quyết định cuối cùng dựa trên chất lượng khoa học, phản biện và chính sách tạp chí.",
          "Sau chấp nhận, tác giả phối hợp hiệu đính, kiểm tra bản in thử và trả lời các truy vấn biên tập đúng hạn.",
          "Kiểm tra kỹ tên tác giả, cơ quan, tiêu đề, bảng, hình, công thức và tài liệu tham khảo; chỉ yêu cầu sửa lỗi cần thiết ở bản in thử.",
          "Bản quyền, giấy phép, phí và quyền truy cập chỉ áp dụng theo thông báo chính thức của tạp chí đích; không mặc định từ thông tin trên Portal.",
        ],
      },
    ] satisfies GuidelineSection[],
    submit: "Đi tới trang nộp bài",
    home: "Trang chủ",
  },
  en: {
    metadataTitle: "Author Guidelines",
    metadataDescription:
      "Guidance on manuscript preparation, submission, peer review, revision, and publication in the scientific journal system.",
    breadcrumb: "Author Guidelines",
    title: "Guidelines for Authors",
    intro:
      "This page outlines a standard manuscript preparation and submission workflow informed by common practices among university journals using OJS. Authors should select the correct journal or section and follow any journal-specific requirements published on its submission page.",
    quickTitle: "Quick navigation",
    checklistTitle: "Pre-submission checklist",
    checklist: [
      "The manuscript is original, has not been published, and is not under consideration elsewhere.",
      "The topic fits the aims and scope of the selected journal or section.",
      "The title, abstract, and keywords are supplied in every language required by the journal.",
      "Author names, affiliations, email addresses, and corresponding-author details are complete and accurate in the system.",
      "The blinded manuscript removes names, affiliations, acknowledgements, and identifying traces when anonymous review is required.",
      "All tables, figures, and supplementary files are numbered, captioned, and cited in the text.",
      "The reference list matches in-text citations; DOI or URL information is included where available.",
      "Required statements on ethics, conflicts of interest, funding, data, and author contributions are included.",
      "All co-authors have read and approved both the manuscript and its submission.",
    ],
    sections: [
      {
        id: "scope",
        title: "1. Select the journal and article type",
        items: [
          "Read the journal’s aims, scope, and sections before preparing the submission.",
          "Select an accepted article type, such as a research article, review, scholarly discussion, or another type listed by the journal.",
          "Do not submit the same manuscript to more than one journal at the same time.",
        ],
      },
      {
        id: "preparation",
        title: "2. Prepare the manuscript",
        items: [
          "Use the template and file formats published by the target journal. Provide an editable source file when requested; a PDF does not replace the source during production.",
          "A research article commonly includes a title, abstract, keywords, introduction, methods, results, discussion, conclusion, acknowledgements or funding, declarations, and references.",
          "Write clearly and consistently; verify spelling, terminology, units, data, and consistency among the text, tables, and figures.",
          "Remove identifying details from the review copy when anonymous review is required. Prepare a separate title page or full version if requested.",
        ],
      },
      {
        id: "metadata",
        title: "3. Metadata and author records",
        items: [
          "Enter the title, abstract, and keywords in OJS; uploading a file does not replace complete metadata.",
          "Enter the correct author order, names, affiliations, countries, and email addresses. Only supply an author’s own valid ORCID.",
          "List only contributors who meet authorship criteria and identify one corresponding author for all editorial communication.",
          "Declare funding, conflicts of interest, and contributor roles when requested.",
        ],
      },
      {
        id: "ethics",
        title: "4. Research integrity and ethics",
        items: [
          "Do not engage in plagiarism, self-plagiarism, data fabrication or falsification, or citation manipulation.",
          "Research involving humans, animals, or sensitive data must follow applicable requirements and report approval or consent where necessary.",
          "Authors must have permission to use third-party text, images, datasets, and other materials, with appropriate attribution.",
          "Notify the editors promptly of any material error or ethical concern discovered before or after publication.",
        ],
      },
      {
        id: "submission",
        title: "5. Submit online through OJS",
        items: [
          "Register or sign in to the journal’s official submission system; do not use an unpublished or unofficial channel.",
          "Select the correct journal or section, submission category, and language, then confirm every checklist item.",
          "Upload the manuscript and required supplementary files, and enter complete metadata for every author.",
          "Review the confirmation screen before completing submission. Retain the manuscript ID and track progress through the account or email notifications.",
        ],
      },
      {
        id: "review",
        title: "6. Editorial screening and peer review",
        paragraphs: [
          "The editorial office normally screens scope, structure, formatting, file completeness, and integrity before deciding whether to send a manuscript for review. A submission may be returned for technical correction or declined without external review.",
        ],
        items: [
          "A manuscript that passes screening is sent to suitable experts under the journal’s stated review policy.",
          "Possible outcomes include acceptance, minor revision, major revision, or rejection. A revision request does not guarantee acceptance.",
          "Author and reviewer identities are managed according to the journal’s declared review model, and all parties must keep the manuscript confidential.",
        ],
      },
      {
        id: "revision",
        title: "7. Revise and respond to reviewers",
        items: [
          "Submit the revision by the stated deadline or request an extension before it expires.",
          "Include a point-by-point response that quotes each comment, explains the change, and identifies where it was made.",
          "When disagreeing, provide a reasoned scholarly response and supporting evidence; remain professional and address every comment.",
          "Provide clean and marked versions plus clearly named supplementary files when requested.",
        ],
      },
      {
        id: "decision",
        title: "8. Decision, editing, and publication",
        items: [
          "The Editorial Board makes the final decision based on scientific quality, review reports, and journal policy.",
          "After acceptance, cooperate with copyediting, proof review, and editorial queries within the requested time.",
          "Verify author names, affiliations, title, tables, figures, equations, and references carefully; request only necessary corrections at proof stage.",
          "Copyright, licence, charges, and access conditions apply only as officially announced by the target journal; they must not be assumed from Portal content.",
        ],
      },
    ] satisfies GuidelineSection[],
    submit: "Go to submissions",
    home: "Home",
  },
} as const;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: AuthorGuidelinesPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  const page = content[locale];
  return { title: page.metadataTitle, description: page.metadataDescription };
}

export default async function AuthorGuidelinesPage({
  params,
}: AuthorGuidelinesPageProps) {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  const page = content[locale];

  return (
    <div className="bg-[#FBFBFB] py-8 text-[#444] sm:py-10">
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <nav
          aria-label={locale === "vi" ? "Đường dẫn" : "Breadcrumb"}
          className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[#666]"
        >
          <Link
            href={`/${locale}`}
            className="hover:text-[#1B6392] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
          >
            {page.home}
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-medium text-[#1B6392]">
            {page.breadcrumb}
          </span>
        </nav>

        <header className="max-w-4xl">
          <h1 className="text-3xl font-bold leading-tight text-[#1B6392] sm:text-4xl">
            {page.title}
          </h1>
          <p className="mt-4 text-base leading-7 text-[#555] sm:text-lg">
            {page.intro}
          </p>
        </header>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <main className="min-w-0 space-y-6">
            <section
              id="checklist"
              className="rounded-xl border border-[#D9E1E7] bg-white p-5 sm:p-7"
            >
              <h2 className="text-2xl font-bold text-[#1B6392]">
                {page.checklistTitle}
              </h2>
              <ul className="mt-5 space-y-3">
                {page.checklist.map((item) => (
                  <li key={item} className="flex gap-3 leading-7">
                    <span aria-hidden="true" className="mt-1 text-[#1B6392]">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {page.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 rounded-xl border border-[#E2E2E2] bg-white p-5 sm:p-7"
              >
                <h2 className="text-xl font-bold leading-8 text-[#1B6392] sm:text-2xl">
                  {section.title}
                </h2>
                {"paragraphs" in section &&
                  section.paragraphs?.map((paragraph) => (
                    <p key={paragraph} className="mt-4 leading-7">
                      {paragraph}
                    </p>
                  ))}
                {"items" in section && section.items && (
                  <ul className="mt-4 list-disc space-y-3 pl-5 leading-7 marker:text-[#1B6392]">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </main>

          <aside className="rounded-xl border border-[#D9E1E7] bg-white p-5 lg:sticky lg:top-24">
            <h2 className="font-bold text-[#1B6392]">{page.quickTitle}</h2>
            <nav className="mt-4" aria-label={page.quickTitle}>
              <ul className="space-y-3 text-sm leading-6">
                <li>
                  <a href="#checklist" className="hover:text-[#FB0101]">
                    {page.checklistTitle}
                  </a>
                </li>
                {page.sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} className="hover:text-[#FB0101]">
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <Link
              href={`/${locale}/submissions`}
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[#1B6392] px-4 text-center font-semibold text-white hover:bg-[#164F75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
            >
              {page.submit}
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
