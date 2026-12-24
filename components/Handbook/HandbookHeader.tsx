"use client";

import Link from "next/link";
import Image from "@/components/Common/Image";
import { LuMenu, LuX, LuSearch } from "react-icons/lu";
import { openHandbookSearch } from "./HandbookSearch";

type Props = {
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
};

export default function HandbookHeader({ onToggleSidebar, sidebarOpen }: Props) {
  return (
    <header className="sticky top-0 z-40 flex h-[4.5rem] flex-shrink-0 items-center gap-8 border-b border-darkBorder/70 bg-dark/85 px-4 backdrop-blur-md sm:px-6 lg:px-10">
      <div className="flex flex-shrink-0 items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            className="-ml-1 flex h-8 w-8 items-center justify-center rounded-md text-textColor hover:text-white lg:hidden"
          >
            {sidebarOpen ? <LuX className="h-5 w-5" /> : <LuMenu className="h-5 w-5" />}
          </button>
        )}
        <Link href="/" className="flex items-center gap-2">
          <Image src="/images/logo/logo.svg" alt="Reactify Solutions" width={110} height={37} priority unoptimized />
        </Link>
        <span className="hidden h-[1.125rem] w-px bg-darkBorderStrong sm:block" />
        <span className="hidden font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-primaryColor sm:block">
          handbooks
        </span>
      </div>

      <div className="flex min-w-0 flex-grow justify-center">
        <button
          type="button"
          onClick={openHandbookSearch}
          className="flex h-9 w-full max-w-[25rem] items-center gap-2.5 rounded-lg border border-darkBorder bg-darkSurface px-3 text-left"
        >
          <LuSearch className="h-3.5 w-3.5 flex-shrink-0 text-textFaint" />
          <span className="flex-grow truncate text-[0.8125rem] text-textFaint">Search the handbooks</span>
          <span className="hidden flex-shrink-0 gap-[0.1875rem] sm:flex">
            <kbd className="rounded border border-darkBorderStrong bg-darkElevated px-[0.3125rem] py-[0.125rem] font-mono text-[0.625rem] leading-none text-textColor">
              ⌘
            </kbd>
            <kbd className="rounded border border-darkBorderStrong bg-darkElevated px-[0.3125rem] py-[0.125rem] font-mono text-[0.625rem] leading-none text-textColor">
              K
            </kbd>
          </span>
        </button>
      </div>

      <div className="flex flex-shrink-0 items-center gap-4 sm:gap-6">
        <Link
          href="/products"
          className="hidden text-[0.8438rem] text-textSecondary hover:text-white md:block"
        >
          Products
        </Link>
        <Link
          href="/articles"
          className="hidden text-[0.8438rem] text-textSecondary hover:text-white md:block"
        >
          Articles
        </Link>
        <Link
          href="/contact"
          className="hidden h-9 items-center rounded-lg bg-primaryColor px-4 font-semibold text-accentContrast shadow-glowSoft transition-colors hover:bg-primaryDark lg:flex"
        >
          Reach Out
        </Link>
      </div>
    </header>
  );
}
