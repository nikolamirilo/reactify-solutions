"use client";

import Link from "next/link";
import { ReactNode, useState } from "react";
import { BookButton } from "@/components/Booking/BookingProvider";

/**
 * Questions people ask before the first call.
 * The NDA and pricing answers are drafts: confirm them before this goes live.
 */
const questions: { q: string; a: ReactNode }[] = [
  {
    q: "What does the first call cost, and what happens on it?",
    a: "Nothing. It is 30 minutes with the people who would build your product. We pin down the problem, the scope and a realistic timeline, and tell you honestly if we are not the right team.",
  },
  {
    q: "Can you work with our existing team?",
    a: "Yes. We work outsourced or embedded with your team, for the whole product or only for the layer you are missing.",
  },
  {
    q: "How soon will we see something working?",
    a: "In the first weeks. We build in weekly increments, so every week you get something you can open and use, not a status report. The first call ends with a realistic timeline for the whole product.",
  },
  {
    q: "Can everything run on our own servers?",
    a: "Yes. We deploy open models and the rest of the stack on your own servers, on-premise or in your private cloud, so your data stays where it has to.",
  },
  {
    q: "What happens after launch?",
    a: (
      <>
        We ship to production and keep improving the product with you. Response
        times and support are set out in our{" "}
        <Link href="/sla" className="text-primaryColor underline underline-offset-[3px]">
          service level agreement
        </Link>
        .
      </>
    ),
  },
  {
    q: "Will you sign an NDA before we talk?",
    a: "Yes. Send us your NDA before the call, or ask for ours, and we sign it before you share anything confidential.",
  },
  {
    q: "How is pricing structured?",
    a: "It depends on the shape of the work: a fixed price for a clearly scoped project, or a monthly rate for a team that works with you over time. You get an estimate after the first call.",
  },
];

const FAQ = () => {
  // The FAQ appears once per page, so fixed ids are unique and match between server and browser.
  const id = "faq";
  const [open, setOpen] = useState<number[]>([0]);
  const toggle = (i: number) =>
    setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));

  return (
    <section id="faq" className="py-16 lg:py-28">
      <div className="container">
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-textFaint">
              / before you book
            </p>
            <h2 className="mt-5 font-display text-[2rem] font-semibold leading-[1.08] text-textPrimary [text-wrap:balance] lg:text-[2.75rem]">
              Questions people ask before the first call.
            </h2>
            <p className="mt-[1.375rem] max-w-[22.5rem] text-base leading-relaxed text-textColor">
              Something else on your mind?{" "}
              <BookButton className="font-semibold text-primaryColor underline-offset-4 hover:underline">
                Ask it on the call →
              </BookButton>
            </p>
          </div>

          <div>
            {questions.map(({ q, a }, i) => {
              const isOpen = open.includes(i);
              const qId = `${id}-q${i}`;
              const aId = `${id}-a${i}`;
              return (
                <div
                  key={q}
                  className="border-t border-darkBorder last:border-b"
                >
                  <h3>
                    <button
                      type="button"
                      id={qId}
                      aria-expanded={isOpen}
                      aria-controls={aId}
                      onClick={() => toggle(i)}
                      className="flex min-h-[2.75rem] w-full items-center justify-between gap-5 py-5 text-left font-display text-[1.0625rem] font-semibold leading-snug text-white transition-colors hover:text-primaryColor lg:text-[1.1875rem]"
                    >
                      <span>{q}</span>
                      <i
                        aria-hidden
                        className={`grid h-7 w-7 flex-none place-items-center rounded-lg border font-mono text-[0.9375rem] not-italic ${
                          isOpen
                            ? "border-primaryColor/45 text-primaryColor"
                            : "border-darkBorderStrong text-textSecondary"
                        }`}
                      >
                        {isOpen ? "–" : "+"}
                      </i>
                    </button>
                  </h3>
                  <div
                    id={aId}
                    role="region"
                    aria-labelledby={qId}
                    hidden={!isOpen}
                    className="max-w-[40rem] pb-[1.375rem] text-base leading-relaxed text-textSecondary lg:pr-12"
                  >
                    <p>{a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
