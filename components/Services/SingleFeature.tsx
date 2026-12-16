"use client";
import { Service } from "@/types";
import SpotlightCard from "../react-bits/SpotlightCard";
import ClickSpark from "../react-bits/ClickSpark";

const SingleService = ({ service }: { service: Service }) => {
  const { id, icon, title, story, paragraph, tech } = service;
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
        className="group flex h-full flex-col rounded-2xl border border-darkBorder bg-darkSurface/40 p-6 backdrop-blur-sm transition-colors duration-500 hover:border-primaryColor/30 sm:p-8"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div
            className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-2xl border border-darkBorder bg-darkSurface/80 text-primaryColor transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:border-primaryColor/40 group-hover:bg-primaryColor group-hover:text-accentContrast group-hover:shadow-glow"
            style={{ animation: "iconPulse 3s ease-in-out infinite" }}
          >
            <span className="inline-flex transition-transform duration-500 ease-out group-hover:rotate-6 group-hover:scale-110">
              {icon}
            </span>
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-textFaint transition-colors duration-500 group-hover:text-primaryColor">
            layer {number}
          </span>
        </div>

        <h3 className="font-display text-xl font-semibold text-white sm:text-2xl">
          {title}
        </h3>
        <p className="mt-1.5 text-base font-medium text-primaryColor">
          {story}
        </p>
        <p className="mt-4 text-base leading-relaxed text-textSecondary">
          {paragraph}
        </p>

        <ul className="mt-auto flex flex-wrap gap-2 pt-6">
          {tech.map((tool) => (
            <li
              key={tool}
              className="rounded-full border border-darkBorderStrong bg-dark/60 px-3 py-1 font-mono text-xs text-textSecondary"
            >
              {tool}
            </li>
          ))}
        </ul>
      </SpotlightCard>
    </ClickSpark>
  );
};

export default SingleService;
