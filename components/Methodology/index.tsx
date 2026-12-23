"use client";

import { motion } from "framer-motion";
import { FaRegCalendarAlt } from "react-icons/fa";
import { BookButton } from "@/components/Booking/BookingProvider";

const steps = [
  {
    number: "01",
    tag: "scope",
    title: "Scope",
    description:
      "A free call to pin down the problem, the scope and a realistic timeline. No sales pitch - you talk to the people who build.",
    get: "You leave with a scope and a realistic timeline",
  },
  {
    number: "02",
    tag: "build",
    title: "Build",
    description:
      "A senior team - outsourced or embedded with yours - ships in weekly increments you can actually see and use.",
    get: "You get a working increment every week",
  },
  {
    number: "03",
    tag: "ship",
    title: "Ship & iterate",
    description:
      "We deploy to production and keep improving. Beyond the build, we challenge your assumptions and push the product further.",
    get: "You get a product in production, and a team that stays on it",
  },
];

/** The two ways to hire us. The bars stand for the four layers. */
const ways = [
  {
    title: "The whole product",
    text: "From idea to production. All four layers, one team.",
    layers: [true, true, true, true],
  },
  {
    title: "One layer",
    text: "We join your team for the part you are missing, outsourced or embedded.",
    layers: [false, true, false, false],
  },
];

const Methodology = () => {
  return (
    <section id="how-we-work" className="py-16 md:py-20 lg:py-28">
      <div className="container">
        <div className="flex flex-col gap-16 lg:flex-row lg:items-start lg:gap-24">

          {/* Left: label + heading */}
          <div className="lg:w-5/12">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="font-mono mb-5 text-xs uppercase tracking-[0.2em] text-textDim"
            >
              / HOW WE WORK
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
              className="font-display text-4xl font-semibold !leading-[1.08] text-textPrimary sm:text-5xl md:text-[3rem]"
            >
              Idea to production in weeks, not months.
            </motion.h2>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.16 }}
            >
              <div className="mt-[1.875rem] grid max-w-[27.5rem] gap-3">
                {ways.map((way) => (
                  <div
                    key={way.title}
                    className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-4 rounded-[0.875rem] border border-darkBorder bg-darkSurface/60 px-[1.125rem] py-4 sm:grid-cols-[74px_minmax(0,1fr)]"
                  >
                    <div aria-hidden className="grid gap-1">
                      {way.layers.map((on, i) => (
                        <i
                          key={i}
                          className={`block h-[0.4375rem] rounded-[0.1875rem] ${
                            on
                              ? "bg-gradient-to-r from-primaryColor to-accentGreen"
                              : "bg-darkBorderStrong"
                          }`}
                        />
                      ))}
                    </div>
                    <div>
                      <b className="block font-display text-[1.0625rem] font-semibold text-white">
                        {way.title}
                      </b>
                      <span className="mt-1 block text-sm leading-snug text-textColor">
                        {way.text}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-[1.625rem] flex flex-wrap items-center gap-x-[1.125rem] gap-y-3.5">
                <BookButton className="inline-flex min-h-[2.75rem] items-center justify-center gap-2 rounded-xl bg-primaryColor px-7 py-3.5 text-base font-semibold text-accentContrast shadow-glowSoft transition-all duration-300 hover:bg-primaryDark hover:shadow-glow">
                  <FaRegCalendarAlt />
                  Start with a free call
                </BookButton>
                <small className="font-mono text-xs text-textColor">
                  30 minutes with the engineers who would build it.
                </small>
              </div>
            </motion.div>
          </div>

          {/* Right: vertical node steps */}
          <div className="lg:w-7/12">
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 0.6,
                  ease: [0.22, 1, 0.36, 1],
                  delay: i * 0.13,
                }}
                className="flex gap-6"
              >
                {/* Node + connector */}
                <div className="flex flex-col items-center">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primaryColor bg-accentContrast ring-4 ring-primaryColor/10">
                    <span className="font-mono text-[0.625rem] font-semibold text-primaryColor">
                      {step.number}
                    </span>
                  </div>
                  {i < steps.length - 1 && (
                    <div
                      className="mt-3 w-px flex-1 bg-gradient-to-b from-primaryColor/40 to-darkBorder"
                      style={{ minHeight: "56px" }}
                    />
                  )}
                </div>

                {/* Content */}
                <div className={i < steps.length - 1 ? "pb-14 pt-1.5" : "pt-1.5"}>
                  <p className="font-mono mb-3 text-xs tracking-wider text-textDim">
                    {step.tag}
                  </p>
                  <h3 className="font-display mb-2 text-2xl font-semibold text-textPrimary">
                    {step.title}
                  </h3>
                  <p className="max-w-md text-sm leading-relaxed text-textColor">
                    {step.description}
                  </p>
                  <p className="mt-3 inline-flex max-w-full items-center gap-2 rounded-lg border border-primaryColor/30 bg-primaryColor/5 px-2.5 py-1.5 font-mono text-xs leading-[1.125rem] text-primaryColor">
                    <span aria-hidden>→</span> {step.get}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

export default Methodology;
