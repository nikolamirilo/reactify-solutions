"use client";

import Link from "next/link";
import { BookButton } from "@/components/Booking/BookingProvider";
import { FocusEvent, useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { FaRegCalendarAlt } from "react-icons/fa";
import { FiCheck } from "react-icons/fi";
import CountUp from "../react-bits/CountUp";
import Magnet from "../react-bits/Magnet";
import { usePreloadReady } from "@/hooks/usePreloadReady";
import LayerStack from "./LayerStack";
import { layers } from "./layers";

/** How long each layer stays lit while the stack plays by itself. */
const AUTO_ADVANCE_MS = 3000;

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

type Stat = {
  label: string;
  to?: number;
  suffix?: string;
  separator?: string;
  display?: string;
};

const stats: Stat[] = [
  { to: 5, label: "products shipped" },
  { to: 3000, suffix: "+", separator: ",", label: "users" },
  { display: "weekly", label: "demos" },
];

const HeroV3 = () => {
  const ready = usePreloadReady();
  const reduceMotion = useReducedMotion();
  const vizRef = useRef<HTMLDivElement>(null);
  const inView = useInView(vizRef, { amount: 0.3 });

  const [active, setActive] = useState(0);
  // True while the pointer or keyboard focus is on the stack or its card.
  const [held, setHeld] = useState(false);

  const autoplay = ready && inView && !held && !reduceMotion;

  useEffect(() => {
    if (!autoplay) return;
    const id = setInterval(
      () => setActive((i) => (i + 1) % layers.length),
      AUTO_ADVANCE_MS,
    );
    return () => clearInterval(id);
  }, [autoplay]);

  const select = useCallback((index: number) => setActive(index), []);

  const releaseOnBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false);
  };

  return (
    <motion.section
      id="home-v3"
      initial={{ opacity: 0 }}
      animate={ready ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="relative z-10 flex min-h-screen flex-col justify-center overflow-hidden pb-16 pt-[100px]"
    >
      {/* Backgrounds */}
      <div className="bg-grid-faint pointer-events-none absolute inset-0 z-[-1] opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <div className="radial-fade-top pointer-events-none absolute inset-x-0 top-0 z-[-1] h-[600px]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[-1] h-56 bg-gradient-to-b from-transparent to-dark" />

      <motion.div
        initial="hidden"
        animate={ready ? "show" : "hidden"}
        variants={stagger}
        className="container"
      >
        <div className="grid items-center gap-12 xl:grid-cols-[0.8fr_1.2fr] xl:gap-14">
          {/* Left: headline, calls to action, figures */}
          <motion.div variants={stagger}>
            <motion.div variants={fadeUp}>
              <span className="inline-flex items-center gap-2 rounded-full border border-darkBorder bg-darkSurface/70 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.14em] text-textSecondary backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-accentGreen shadow-[0_0_8px_rgba(74,222,128,0.85)]" />
                software studio · EU · remote
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="mt-8 font-display text-4xl font-semibold leading-[1.08] text-white [text-wrap:balance] sm:text-5xl xl:text-[46px] 2xl:text-[54px]"
            >
              <span className="block">We build your whole AI product.</span>
              <span className="text-gradient-accent block pb-[0.1em]">
                One senior team, every layer.
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-[540px] text-base leading-relaxed text-textSecondary sm:text-lg"
            >
              Web and mobile apps, AI agents, backend and data pipelines, and
              models that run on your own servers. Hire us for the whole
              product, or for the layer you&rsquo;re missing.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <Magnet padding={60} magnetStrength={4}>
                <BookButton className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primaryColor px-7 py-3.5 text-base font-semibold text-accentContrast shadow-glowSoft transition-all duration-300 hover:bg-primaryDark hover:shadow-glow">
                  <FaRegCalendarAlt />
                  Book a call
                </BookButton>
              </Magnet>
              <Magnet padding={60} magnetStrength={4}>
                <Link
                  href="#services"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-darkBorder bg-darkSurface/60 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-primaryColor/40 hover:bg-darkSurface"
                >
                  See our services
                </Link>
              </Magnet>
            </motion.div>

            <motion.p
              variants={fadeUp}
              className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs tracking-[0.04em] text-textColor"
            >
              <b className="font-medium text-textSecondary">Free</b>
              <i aria-hidden className="h-[3px] w-[3px] rounded-full bg-textDim" />
              <b className="font-medium text-textSecondary">30 min</b>
              <i aria-hidden className="h-[3px] w-[3px] rounded-full bg-textDim" />
              <span>engineers, not sales</span>
            </motion.p>

            <motion.ul
              variants={fadeUp}
              className="mt-8 flex flex-col gap-2 text-sm text-textColor xs:flex-row xs:flex-wrap xs:gap-x-5"
            >
              {stats.map((s, i) => (
                <li
                  key={s.label}
                  className={`flex items-baseline gap-1.5 ${
                    i > 0
                      ? "xs:border-l xs:border-darkBorderStrong xs:pl-5"
                      : ""
                  }`}
                >
                  <span className="text-gradient-accent font-display text-lg font-bold">
                    {s.display ?? (
                      <CountUp
                        from={0}
                        to={s.to}
                        suffix={s.suffix ?? ""}
                        separator={s.separator ?? ""}
                        duration={2}
                        start={ready}
                        startOnView
                        once
                      />
                    )}
                  </span>
                  {s.label}
                </li>
              ))}
            </motion.ul>
          </motion.div>

          {/* Right: the layer stack and the card that explains the lit layer */}
          <motion.div
            ref={vizRef}
            variants={fadeUp}
            onMouseEnter={() => setHeld(true)}
            onMouseLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={releaseOnBlur}
            className="relative"
          >
            <div className="pointer-events-none absolute inset-x-[4%] inset-y-[8%] z-[-1] bg-[radial-gradient(closest-side,rgba(0,212,200,0.16),transparent)]" />

            <div className="grid items-center gap-6 md:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,23rem)_minmax(0,1fr)]">
              <div className="mx-auto w-full max-w-[23rem]">
                <LayerStack active={active} onSelect={select} />
              </div>

              <div className="relative rounded-2xl border border-darkBorderStrong bg-darkSurface/95 shadow-[0_0_80px_rgba(0,212,200,0.07),0_30px_70px_-24px_rgba(0,0,0,0.85)]">
                <div className="pointer-events-none absolute inset-x-8 -top-px h-px bg-gradient-to-r from-transparent via-primaryColor/65 to-transparent" />

                {/* Tabs: one per layer, with a bar that fills while it plays */}
                <div className="grid grid-cols-4 gap-1.5 px-5 pt-3">
                  {layers.map((layer, i) => {
                    const on = i === active;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        aria-pressed={on}
                        aria-label={`Layer ${i + 1}: ${layer.name}`}
                        onClick={() => select(i)}
                        onMouseEnter={() => select(i)}
                        onFocus={() => select(i)}
                        className={`block min-h-[44px] rounded text-left font-mono text-[11px] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primaryColor ${
                          on ? "text-primaryColor" : "text-textFaint"
                        }`}
                      >
                        0{i + 1} {layer.short}
                        <span className="relative mt-2 block h-[3px] overflow-hidden rounded-full bg-darkBorderStrong">
                          {on && (
                            <span
                              style={
                                autoplay
                                  ? { animationDuration: `${AUTO_ADVANCE_MS}ms` }
                                  : undefined
                              }
                              className={`absolute inset-0 origin-left rounded-full bg-gradient-to-r from-primaryColor to-accentGreen ${
                                autoplay ? "animate-tab-fill" : ""
                              }`}
                            />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* All four panels share one grid cell, so the card keeps the
                    height of the tallest and nothing below it moves. */}
                <div className="grid px-5 pb-6 pt-3">
                  {layers.map((layer, i) => {
                    const on = i === active;
                    return (
                      <div
                        key={layer.id}
                        aria-hidden={!on}
                        className={`col-start-1 row-start-1 flex flex-col transition-[opacity,visibility] duration-300 ${
                          on ? "visible opacity-100" : "invisible opacity-0"
                        }`}
                      >
                        <p className="font-mono text-xs uppercase tracking-[0.2em] text-textFaint">
                          layer 0{i + 1} / 0{layers.length}
                        </p>
                        <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-white">
                          {layer.name}
                        </h2>
                        <p className="mt-1.5 text-[15px] text-textSecondary">
                          {layer.story}
                        </p>
                        <ul className="mt-4 grid gap-2">
                          {layer.points.map((point) => (
                            <li
                              key={point}
                              className="flex items-start gap-2.5 text-[15px] leading-snug text-textSecondary"
                            >
                              <FiCheck
                                aria-hidden
                                className="mt-[3px] shrink-0 text-accentGreen"
                              />
                              {point}
                            </li>
                          ))}
                        </ul>
                        <ul
                          aria-label="Tools"
                          className="mt-auto flex flex-wrap gap-1.5 pt-5"
                        >
                          {layer.tech.map((tool) => (
                            <li
                              key={tool}
                              className="rounded-full border border-darkBorderStrong bg-darkElevated px-2.5 py-1 font-mono text-[11px] text-textSecondary"
                            >
                              {tool}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.section>
  );
};

export default HeroV3;
