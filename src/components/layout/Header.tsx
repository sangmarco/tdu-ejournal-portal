'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export function Header({ locale }: { locale: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const vi = locale === 'vi';
  const other = vi ? 'en' : 'vi';
  const suffix = searchParams.toString();
  const languageHref = pathname.replace(/^\/(vi|en)(?=\/|$)/, `/${other}`) + (suffix ? `?${suffix}` : '');
  const links = [
    { href: `/${locale}`, label: vi ? 'Trang chủ' : 'Home' },
    { href: `/${locale}/about`, label: vi ? 'Giới thiệu' : 'About' },
    { href: `/${locale}/current-issue`, label: vi ? 'Số mới nhất' : 'Latest issue' },
    { href: `/${locale}/archives`, label: vi ? 'Các số đã xuất bản' : 'Published issues' },
  ];
  const navLinkClass = 'whitespace-nowrap rounded-lg border border-transparent px-2 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#205778]';
  const subLinkClass = 'block rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#205778]';

  const desktopLinks = links.map(link => (
    <Link
      key={link.href}
      href={link.href}
      aria-current={pathname === link.href ? 'page' : undefined}
      className={navLinkClass}
    >
      {link.label}
    </Link>
  ));
  const mobileLinks = links.map(link => (
    <Link
      key={link.href}
      href={link.href}
      onClick={() => setOpenPath(null)}
      aria-current={pathname === link.href ? 'page' : undefined}
      className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 aria-[current=page]:bg-slate-50"
    >
      {link.label}
    </Link>
  ));

  const authorReviewerMenu = (mobile = false) => (
    <details className={mobile ? 'rounded-lg' : 'group relative'}>
      <summary className={`${navLinkClass} flex cursor-pointer list-none items-center gap-1`}>
        <span>{vi ? 'Tác giả & Phản biện' : 'Authors & Reviewers'}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" stroke="currentColor" strokeWidth="1.7">
          <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className={mobile ? 'ml-3 mt-1 border-l border-slate-200 pl-2' : 'absolute right-0 top-full z-30 mt-2 min-w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-lg'}>
        <Link
          href={`/${locale}/author-guidelines`}
          onClick={() => mobile && setOpenPath(null)}
          className={subLinkClass}
        >
          {vi ? 'Hướng dẫn tác giả' : 'Author guidelines'}
        </Link>
        <Link
          href={`/${locale}/peer-review`}
          onClick={() => mobile && setOpenPath(null)}
          className={subLinkClass}
        >
          {vi ? 'Thông tin phản biện' : 'Peer review information'}
        </Link>
      </div>
    </details>
  );

  const accountButtons = (mobile = false) => (
    <div className={mobile ? 'flex flex-col gap-2 sm:flex-row xl:hidden' : 'hidden items-center gap-2 xl:flex'}>
      <button
        type="button"
        disabled
        aria-label={vi ? 'Đăng nhập (chưa cấu hình liên kết)' : 'Sign in (link not configured)'}
        className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#A8A8A8] bg-white px-3 py-2 text-sm font-semibold text-[#4B4B4B] disabled:cursor-not-allowed disabled:opacity-100"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" stroke="currentColor" strokeWidth="1.8">
          <path d="M11 3h5a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-5M3 10h10m-4-4 4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {vi ? 'ĐĂNG NHẬP' : 'SIGN IN'}
      </button>
      <button
        type="button"
        disabled
        aria-label={vi ? 'Đăng ký (chưa cấu hình liên kết)' : 'Register (link not configured)'}
        className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#205778] px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-100"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-5 shrink-0" stroke="currentColor" strokeWidth="1.8">
          <circle cx="7" cy="6" r="3" />
          <path d="M2 17c0-2.8 2.2-5 5-5 1.4 0 2.6.5 3.5 1.4M15 11v6m-3-3h6" strokeLinecap="round" />
        </svg>
        {vi ? 'ĐĂNG KÝ' : 'REGISTER'}
      </button>
    </div>
  );

  return (
    <header className="border-b border-[#E2E2E2] bg-white text-[#172B3B]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-[#205778] focus:shadow-lg"
      >
        {vi ? 'Đến nội dung chính' : 'Skip to content'}
      </a>
      <div className="mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between gap-2 px-3 min-[400px]:px-4 sm:px-6 lg:px-8">
        <Link
          href={`/${locale}`}
          aria-label={vi ? 'Trang chủ Tạp chí khoa học Thành Đông' : 'Thanh Dong University Scientific Research home'}
          className="flex min-w-0 shrink-0 items-center gap-1 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#205778] sm:gap-3"
        >
          <Image
            src="/images/logos/logo_truong.png"
            alt=""
            width={2000}
            height={2000}
            sizes="(min-width: 640px) 48px, (min-width: 400px) 40px, 32px"
            className="size-8 shrink-0 object-contain min-[400px]:size-10 sm:size-12"
          />
          <span className="flex min-w-0 flex-col text-[9px] font-bold uppercase leading-[1.45] text-[#172B3B] min-[400px]:text-[10px] sm:text-sm">
            <span className="whitespace-nowrap">Scientific Research</span>
            <span className="whitespace-nowrap">Thanh Dong University</span>
          </span>
        </Link>

        <nav aria-label={vi ? 'Điều hướng chính' : 'Main navigation'} className="hidden items-center gap-1 xl:flex">
          {desktopLinks}
          {authorReviewerMenu()}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            href={`/${locale}/search`}
            aria-label={vi ? 'Tìm kiếm bài báo' : 'Search articles'}
            aria-current={pathname === `/${locale}/search` ? 'page' : undefined}
            className="flex size-8 items-center justify-center rounded-lg border border-[#B8C0C8] text-[#303B45] transition-colors hover:border-[#205778] hover:text-[#205778] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205778] aria-[current=page]:border-[#205778] aria-[current=page]:text-[#205778] min-[400px]:size-9 sm:size-10"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.2 4.2" strokeLinecap="round" />
            </svg>
          </Link>

          {accountButtons()}

          <Link
            href={languageHref}
            hrefLang={other}
            lang={other}
            aria-label={vi ? 'Switch to English' : 'Chuyển sang tiếng Việt'}
            className="rounded-lg border border-[#B8C0C8] px-2 py-1.5 text-[10px] font-semibold tracking-wide text-[#303B45] transition-colors hover:border-[#205778] hover:text-[#205778] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205778] min-[400px]:px-3 min-[400px]:py-2 sm:text-xs"
          >
            {other.toUpperCase()}
          </Link>

          <button
            type="button"
            className="flex size-8 items-center justify-center rounded-lg border border-[#B8C0C8] text-[#303B45] transition-colors hover:border-[#205778] hover:text-[#205778] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205778] min-[400px]:size-9 sm:size-10 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? (vi ? 'Đóng menu' : 'Close menu') : (vi ? 'Mở menu' : 'Open menu')}
            onClick={() => setOpenPath(open ? null : pathname)}
          >
            {open ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8">
                <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        hidden={!open}
        aria-label={vi ? 'Điều hướng di động' : 'Mobile navigation'}
        className="border-t border-slate-100 px-4 py-3 xl:hidden sm:px-6"
      >
        <div className="mx-auto flex max-w-[1440px] flex-col gap-1">
          {mobileLinks}
          {authorReviewerMenu(true)}
          {accountButtons(true)}
        </div>
      </nav>
    </header>
  );
}
