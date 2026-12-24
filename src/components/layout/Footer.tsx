import Image from "next/image";

export function Footer({ locale }: { locale: string }) {
  const vi = locale === "vi";
  const address = vi
    ? "Số 3 Vũ Công Đán, Phường Tứ Minh, Hải Dương"
    : "No. 3 Vu Cong Dan, Tu Minh Ward, Hai Duong";
  const mapQuery = encodeURIComponent(address);
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&output=embed`;

  return (
    <footer className="bg-[#00054D] text-white">
      <div className="mx-auto grid max-w-[1600px] gap-y-2 px-4 py-3 sm:px-6 md:grid-cols-2 md:gap-x-6 md:px-8 lg:min-h-[240px] lg:grid-cols-[1.7fr_1fr_1fr] lg:items-start lg:gap-x-4 lg:pl-10 lg:pr-6 lg:pb-3 lg:pt-3">
        <section>
          <Image
            src="/images/logos/logo_truong.png"
            alt={
              vi
                ? "Logo Trường Đại học Thành Đông"
                : "Thanh Dong University logo"
            }
            width={140}
            height={140}
            className="h-[68px] w-[68px] object-contain md:h-20 md:w-20 lg:-ml-2"
          />
          <h2 className="mt-2 max-w-[569px] text-lg font-semibold leading-[1.2] tracking-[-0.02em]">
            {vi
              ? "Tạp chí khoa học đại học Thành Đông"
              : "Thanh Dong University Journal of Science"}
          </h2>
          <div className="mt-3 space-y-1 text-sm leading-5 text-white/90">
            <p>
              <span className="font-semibold text-white">
                {vi ? "Cơ quan chủ quản:" : "Governing institution:"}
              </span>{" "}
              {vi ? "Trường Đại học Thành Đông" : "Thanh Dong University"}
            </p>
            <p>
              <span className="font-semibold text-white">
                {vi ? "Giấy phép hoạt động:" : "Publication license:"}
              </span>{" "}
              {vi ? "Chưa được xác nhận" : "Not yet verified"}
            </p>
            <p>
              <span className="font-semibold text-white">
                {vi ? "Tổng biên tập:" : "Editor-in-Chief:"}
              </span>{" "}
              {vi ? "Chưa được xác nhận" : "Not yet verified"}
            </p>
          </div>
        </section>

        <section className="md:pt-[88px]">
          <h2 className="text-lg font-semibold leading-[1.2]">
            {vi ? "Liên hệ" : "Contact"}
          </h2>
          <address className="mt-3 space-y-1 not-italic">
            <div className="flex items-start gap-2">
              <svg
                aria-hidden="true"
                className="mt-1 h-4 w-4 shrink-0 text-[#F04B4B]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m3 10 9-7 9 7M5.5 9v12h13V9M9.5 21v-6.5h5V21"
                />
              </svg>
              <p className="text-sm leading-5 text-white/90">{address}</p>
            </div>
            <div className="flex items-center gap-2">
              <svg
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#F04B4B]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 5.5c0 8.6 6.9 15.5 15.5 15.5h2v-5l-5-1.5-2 2.5a13 13 0 0 1-6.5-6.5l2.5-2L8 3.5H3v2Z"
                />
              </svg>
              <p className="text-sm leading-5 text-white/90">
                {vi ? " 0987.759.668" : " 0987.759.668"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <svg
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#F04B4B]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 7.5 12 14l9-6.5M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
                />
              </svg>
              <a
                href="mailto:tapchikhoahoc@thanhdong.edu.vn"
                className="break-all text-xs leading-5 text-white/90 underline-offset-4 hover:text-white hover:underline xl:break-normal xl:whitespace-nowrap"
              >
                tapchikhoahoc@thanhdong.edu.vn
              </a>
            </div>
          </address>
        </section>

        <section className="mx-auto w-full max-w-[260px] md:col-span-2 md:max-w-[320px] lg:col-span-1 lg:mx-0 lg:mt-5 lg:max-w-[300px] lg:justify-self-end">
          <div className="aspect-[16/9] overflow-hidden bg-white/10">
            <iframe
              title={
                vi
                  ? "Bản đồ vị trí Trường Đại học Thành Đông"
                  : "Map to Thanh Dong University"
              }
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full border-0"
            />
          </div>
        </section>
      </div>
    </footer>
  );
}
