"use client";
import { FiCheck } from "react-icons/fi";
import { Service } from "@/types";
import SpotlightCard from "../react-bits/SpotlightCard";
import ClickSpark from "../react-bits/ClickSpark";

/** A compact service card: icon beside the name, layer number at the right, three lines below. */
const SingleService = ({ service }: { service: Service }) => {
  const { id, icon, title, story, points } = service;
  const number = String(id).padStart(2, "0");

  return (
    <ClickSpark
      sparkColor="#00d4c8"
      sparkCount={10}
      sparkRadius={22}
      sparkSize={5}
      className="h-full w-full"
    >
      <SpotlightCard
        spotlightColor="rgba(0, 212, 200, 0.22)"
        spotlightSize={360}
        className="group grid h-full grid-cols-[48px_minmax(0,1fr)_auto] content-start gap-x-3.5 rounded-2xl border border-darkBorder bg-darkSurface/40 px-6 py-[1.375rem] backdrop-blur-sm transition-colors duration-500 hover:border-primaryColor/30"
      >
        <div
          className="relative col-start-1 row-span-2 row-start-1 flex h-12 w-12 items-center justify-center self-center rounded-xl border border-darkBorder bg-darkSurface/80 text-primaryColor transition-all duration-500 ease-out group-hover:-translate-y-0.5 group-hover:border-primaryColor/40 group-hover:bg-primaryColor group-hover:text-accentContrast group-hover:shadow-glow"
          style={{ animation: "iconPulse 3s ease-in-out infinite" }}
        >
          <span className="inline-flex transition-transform duration-500 ease-out group-hover:rotate-6 group-hover:scale-110">
            {icon}
          </span>
        </div>

        <h3 className="col-start-2 row-start-1 self-end font-display text-xl font-semibold leading-tight text-white">
          {title}
        </h3>
        <span className="col-start-3 row-start-1 mt-1 self-start font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-textFaint transition-colors duration-500 group-hover:text-primaryColor">
          layer {number}
        </span>
        <p className="col-span-2 col-start-2 row-start-2 mt-0.5 text-[0.9375rem] font-medium text-primaryColor">
          {story}
        </p>

        <ul className="col-span-3 mt-4 grid gap-1.5">
          {points.map((point) => (
            <li
              key={point}
              className="grid grid-cols-[18px_minmax(0,1fr)] gap-2.5 text-[0.9375rem] leading-snug text-textSecondary"
            >
              <FiCheck aria-hidden className="mt-[0.1875rem] text-accentGreen" strokeWidth={3} />
              {point}
            </li>
          ))}
        </ul>
      </SpotlightCard>
    </ClickSpark>
  );
};

export default SingleService;
