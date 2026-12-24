import Link from "next/link";
import { Metadata } from "next";
import { LuArrowRight, LuArrowUpRight, LuFlaskConical, LuPencilLine, LuRefreshCw } from "react-icons/lu";
import { handbooksNav } from "@/lib/handbooks";
import { allHandbookPages } from "@/content/handbooks";
import HandbookHeader from "@/components/Handbook/HandbookHeader";
import HandbookSearchButton from "@/components/Handbook/HandbookSearchButton";
import HandbookCover from "@/components/Handbook/covers/HandbookCover";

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

type Topic = (typeof handbooksNav)[number];

// What kind of handbook each one is: shown as the small label above its title.
const KIND: Record<string, string> = {
  claude: "Tool · AI engineering",
  discovery: "Method · Product",
  "lean-startup": "Method · Product",
  jev: "Model · AI decisions",
};

function countPages(topic: Topic): number {
  return topic.pages.reduce((total, section) => total + section.pages.length, 0);
}

// The most recent lastReviewed date across a handbook's pages.
function lastReviewed(topic: string): string | undefined {
  const dates = allHandbookPages
    .filter((page) => page.topic === topic && page.lastReviewed)
    .map((page) => page.lastReviewed)
    .sort();
  return dates[dates.length - 1];
}

function formatDate(iso?: string): string | undefined {
  if (!iso) return undefined;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

function Meta({ topic }: { topic: Topic }) {
  const reviewed = formatDate(lastReviewed(topic.topic));
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.6562rem] uppercase tracking-[0.13em] text-textFaint">
      <span>{countPages(topic)} pages</span>
      <span className="h-1 w-1 rounded-full bg-darkBorderStrong" />
      <span>{topic.pages.length} sections</span>
      {reviewed && (
        <>
          <span className="h-1 w-1 rounded-full bg-darkBorderStrong" />
          <span>reviewed {reviewed}</span>
        </>
      )}
    </div>
  );
}

function FeaturedCard({ topic }: { topic: Topic }) {
  return (
    <Link
      href={`/handbooks/${topic.topic}`}
      className="group relative grid overflow-hidden rounded-3xl border border-darkBorder bg-darkSurface/60 transition-colors hover:border-primaryColor/40 lg:grid-cols-[1.15fr,1fr]"
    >
      <div className="relative overflow-hidden border-b border-darkBorder lg:border-b-0 lg:border-r">
        <div className="h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
          <HandbookCover topic={topic.topic} title={topic.handbookName} fill />
        </div>
      </div>
      <div className="flex flex-col gap-5 p-7 sm:p-9">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-primaryColor/40 bg-primaryColor/[0.08] px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-primaryColor">
            start here
          </span>
          <span className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-textFaint">
            {KIND[topic.topic] ?? "Handbook"}
          </span>
        </div>
        <div>
          <h2 className="font-display mb-3 text-3xl font-semibold text-white sm:text-[2.125rem]">
            {topic.handbookName}
          </h2>
          <p className="text-base leading-relaxed text-textSecondary">{topic.description}</p>
        </div>
        <ul className="flex flex-wrap gap-2">
          {topic.pages.map((section) => (
            <li
              key={section.title}
              className="rounded-full border border-darkBorder bg-darkElevated/60 px-3 py-1 text-[0.8125rem] text-textColor"
            >
              {section.title}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-2">
          <Meta topic={topic} />
          <span className="inline-flex items-center gap-2 font-semibold text-primaryColor">
            Start reading
            <LuArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function HandbookCard({ topic }: { topic: Topic }) {
  return (
    <Link
      href={`/handbooks/${topic.topic}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-darkBorder bg-darkSurface/60 transition-all duration-300 hover:-translate-y-1 hover:border-primaryColor/40 hover:shadow-glowSoft"
    >
      <div className="overflow-hidden border-b border-darkBorder">
        <div className="transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          <HandbookCover topic={topic.topic} title={topic.handbookName} />
        </div>
      </div>
      <div className="flex flex-grow flex-col gap-3 p-6">
        <span className="font-mono text-[0.6562rem] uppercase tracking-[0.14em] text-primaryColor">
          {KIND[topic.topic] ?? "Handbook"}
        </span>
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-white">{topic.handbookName}</h2>
          <LuArrowUpRight className="mt-1 h-4 w-4 flex-shrink-0 text-textFaint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primaryColor" />
        </div>
        <p className="line-clamp-4 text-[0.9062rem] leading-relaxed text-textSecondary">
          {topic.description}
        </p>
        <div className="mt-auto pt-3">
          <Meta topic={topic} />
        </div>
      </div>
    </Link>
  );
}

// The hero visual: every handbook's cover, fanned like a stack on a desk.
function CoverStack() {
  const fan = [
    "left-[3%] top-[20%] -rotate-[8deg]",
    "left-[13%] top-[9%] -rotate-[2deg]",
    "left-[24%] top-[17%] rotate-[4deg]",
    "left-[33%] top-[30%] rotate-[8deg]",
  ];
  const ordered = [...handbooksNav].slice(0, 4).reverse();
  return (
    <div aria-hidden className="relative hidden aspect-[5/4] w-full lg:block">
      <div className="absolute inset-[12%] rounded-full bg-primaryColor/10 blur-3xl" />
      {ordered.map((topic, i) => (
        <div
          key={topic.topic}
          className={`absolute w-[58%] overflow-hidden rounded-2xl border border-darkBorderStrong shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)] ${fan[i]}`}
        >
          <HandbookCover topic={topic.topic} title={topic.handbookName} uid={`stack-${topic.topic}`} />
          <div className="flex items-center justify-between border-t border-darkBorder bg-darkSurface px-4 py-2.5">
            <span className="font-display text-sm font-semibold text-white">{topic.handbookName}</span>
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.13em] text-textFaint">
              {countPages(topic)} pages
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

const PRINCIPLES = [
  {
    icon: LuPencilLine,
    title: "Written for ourselves first",
    text: "Each one started as the notes we wished we had. Short, direct, and honest about what we are still figuring out.",
  },
  {
    icon: LuFlaskConical,
    title: "Built around a working example",
    text: "Every handbook follows one real example from start to finish, so you can copy it instead of reading a wall of theory.",
  },
  {
    icon: LuRefreshCw,
    title: "Reviewed as things change",
    text: "Every page carries the date we last checked it and what we checked it against, and we update it when the tools change.",
  },
];

export default function HandbooksIndexPage() {
  const [featured, ...rest] = handbooksNav;
  const totalPages = handbooksNav.reduce((sum, topic) => sum + countPages(topic), 0);

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[-1] h-[35rem] radial-fade-top" />
      <div className="bg-grid-faint pointer-events-none absolute inset-0 z-[-1] opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_60%)]" />

      <HandbookHeader />

      <section className="container grid items-center gap-12 pb-12 pt-14 lg:grid-cols-[1fr,1fr] lg:pb-16 lg:pt-20">
        <div>
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-darkBorder bg-darkSurface/70 px-4 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-textSecondary backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-accentGreen shadow-[0_0_8px_rgba(74,222,128,0.85)]" />
            open resource · free forever
          </span>

          <h1 className="font-display mb-5 max-w-[40rem] text-4xl font-semibold leading-[1.08] text-white sm:text-5xl md:text-[3.5rem]">
            Handbooks, in <span className="text-gradient-accent">plain language</span>.
          </h1>

          <p className="mb-8 max-w-[36rem] text-lg leading-relaxed text-textSecondary">
            Every handbook covers one tool or method end to end: what it is, when to use
            it, and a working example you can copy. No signup, no email gate.
          </p>

          <HandbookSearchButton />

          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-5">
            {[
              { value: handbooksNav.length, label: "handbooks" },
              { value: totalPages, label: "pages" },
              { value: "Free", label: "no signup, no email" },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1">
                <dt className="order-2 font-mono text-[0.6562rem] uppercase tracking-[0.13em] text-textFaint">
                  {stat.label}
                </dt>
                <dd className="font-display order-1 text-3xl font-semibold text-white">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <CoverStack />
      </section>

      <section className="container pb-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-mono text-[0.75rem] uppercase tracking-[0.14em] text-textFaint">
            the library
          </h2>
        </div>

        {featured && <FeaturedCard topic={featured} />}

        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((topic) => (
            <HandbookCard key={topic.topic} topic={topic} />
          ))}
        </div>
      </section>

      <section className="container py-14 lg:py-20">
        <div className="grid gap-6 rounded-3xl border border-darkBorder bg-darkSurface/40 p-7 sm:p-10 md:grid-cols-3">
          {PRINCIPLES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex flex-col gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-primaryColor/20 bg-primaryColor/10 text-primaryColor">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
              <p className="text-[0.9062rem] leading-relaxed text-textSecondary">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.13em] text-textFaint">
            more handbooks are on the way
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-primaryColor hover:text-white"
          >
            Suggest a topic
            <LuArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
