import Link from "next/link";
import { Metadata } from "next";
import { LuArrowRight, LuBox } from "react-icons/lu";
import { handbooksNav } from "@/lib/handbooks";
import { openHandbookSearch } from "@/components/Handbook/HandbookSearch";
import Image from "@/components/Common/Image";

export const metadata: Metadata = {
  title: "Handbooks",
  description:
    "Practical, plain-language handbooks from Reactify Solutions on the tools and methods we use. Claude Code is the first one. Free, no signup.",
  alternates: { canonical: "/handbooks" },
  openGraph: {
    title: "Handbooks | Reactify Solutions",
    description:
      "Practical, plain-language handbooks from Reactify Solutions on the tools and methods we use. Claude Code is the first one.",
    url: "/handbooks",
    images: ["/opengraph-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Handbooks | Reactify Solutions",
    description: "Practical handbooks on the tools and methods we use. Free, no signup.",
  },
};

function countPages(topic: (typeof handbooksNav)[number]): number {
  return topic.pages.reduce((total, section) => total + section.pages.length, 0);
}

export default function HandbooksIndexPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[-1] h-[35rem] radial-fade-top" />
      <div className="bg-grid-faint pointer-events-none absolute inset-0 z-[-1] opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />

      <header className="sticky top-0 z-40 flex h-[4.5rem] items-center gap-8 border-b border-darkBorder/70 bg-dark/85 px-4 backdrop-blur-md sm:px-6 lg:px-10">
        <div className="flex flex-shrink-0 items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/images/logo/logo.png" alt="Reactify Solutions" width={110} height={28} />
          </Link>
          <span className="hidden h-[1.125rem] w-px bg-darkBorderStrong sm:block" />
          <span className="hidden font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-primaryColor sm:block">
            handbooks
          </span>
        </div>
        <div className="flex flex-grow justify-center">
          <button
            type="button"
            onClick={openHandbookSearch}
            className="flex h-9 w-full max-w-[25rem] items-center gap-2.5 rounded-lg border border-darkBorder bg-darkSurface px-3 text-left text-[0.8125rem] text-textFaint"
          >
            Search the handbooks
            <span className="ml-auto hidden gap-[0.1875rem] sm:flex">
              <kbd className="rounded border border-darkBorderStrong bg-darkElevated px-[0.3125rem] py-[0.125rem] font-mono text-[0.625rem] leading-none text-textColor">
                ⌘
              </kbd>
              <kbd className="rounded border border-darkBorderStrong bg-darkElevated px-[0.3125rem] py-[0.125rem] font-mono text-[0.625rem] leading-none text-textColor">
                K
              </kbd>
            </span>
          </button>
        </div>
        <Link
          href="/contact"
          className="hidden h-9 flex-shrink-0 items-center rounded-lg bg-primaryColor px-4 font-semibold text-accentContrast shadow-glowSoft transition-colors hover:bg-primaryDark sm:flex"
        >
          Reach Out
        </Link>
      </header>

      <div className="container py-16 lg:py-20">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-darkBorder bg-darkSurface/70 px-4 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-textSecondary backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accentGreen shadow-[0_0_8px_rgba(74,222,128,0.85)]" />
          open resource · free forever
        </span>

        <h1 className="font-display mb-5 max-w-[47.5rem] text-4xl font-semibold leading-[1.08] text-white sm:text-5xl md:text-[3.25rem]">
          Handbooks, in <span className="text-gradient-accent">plain language</span>.
        </h1>

        <p className="mb-14 max-w-[38.75rem] text-lg leading-relaxed text-textSecondary">
          We write these for ourselves first, so each one is short, honest about
          what we are still figuring out, and built around a working example rather
          than a wall of theory. Every handbook covers one tool or method
          end to end. Pick one to begin.
        </p>

        <div className="flex flex-wrap gap-5">
          {handbooksNav.map((topic) => {
            const pageCount = countPages(topic);
            return (
              <Link
                key={topic.topic}
                href={`/handbooks/${topic.topic}`}
                className="group flex w-full flex-col gap-4 rounded-2xl border border-darkBorder bg-darkSurface/50 p-7 transition-colors hover:border-primaryColor/30 sm:w-[22.5rem]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-primaryColor/20 bg-primaryColor/10 text-primaryColor">
                    <LuBox className="h-5 w-5" />
                  </div>
                  <LuArrowRight className="h-4 w-4 text-textFaint transition-transform group-hover:translate-x-1 group-hover:text-primaryColor" />
                </div>
                <div>
                  <h2 className="font-display mb-1.5 text-xl font-semibold text-white">
                    {topic.handbookName}
                  </h2>
                  <p className="text-[0.9062rem] leading-relaxed text-textSecondary">
                    {topic.description}
                  </p>
                </div>
                <div className="font-mono text-[0.6562rem] uppercase tracking-[0.13em] text-textFaint">
                  {pageCount} pages
                </div>
              </Link>
            );
          })}
        </div>

        <p className="mt-6 font-mono text-[0.6562rem] uppercase tracking-[0.13em] text-textFaint">
          more modules are on the way
        </p>
      </div>
    </div>
  );
}
