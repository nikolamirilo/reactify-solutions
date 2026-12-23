import { Fragment, ReactNode } from "react";

type LayerStackProps = {
  /** Index of the lit layer, counted from the top. */
  active: number;
  onSelect: (index: number) => void;
};

/** Vertical centre of each slab in the 460 x 500 drawing, top layer first. */
const CENTRES = [80, 192, 304, 416];

const EASE = "duration-[400ms]";

const solid = (on: boolean) =>
  `stroke-none transition-[fill] ${EASE} ${on ? "fill-accentGreen" : "fill-primaryColor/30"}`;

const node = (on: boolean) =>
  `transition-[fill] ${EASE} ${on ? "fill-accentContrast" : "fill-darkSurface"}`;

/**
 * One drawing per layer, in flat coordinates around (0, 0). Each is projected
 * onto its slab by the matrix on the group that wraps it.
 */
const glyphs: ((on: boolean) => ReactNode)[] = [
  // Web & mobile apps: a browser window and a phone
  (on) => (
    <>
      <rect x="-76" y="-56" width="92" height="74" rx="7" />
      <path d="M-76,-38 H16 M-62,-20 H-14 M-62,-4 H2" />
      <circle className={solid(on)} cx="-64" cy="-47" r="3.5" />
      <circle className={solid(on)} cx="-52" cy="-47" r="3.5" />
      <rect x="34" y="-22" width="40" height="76" rx="8" />
      <rect className={solid(on)} x="46" y="38" width="16" height="4" rx="2" />
    </>
  ),
  // AI agents: one hub reaching out to four tools
  (on) => (
    <>
      <path d="M-58,-26 L0,0 L54,-30 M0,0 L-30,40 M0,0 L44,38" />
      <circle className={node(on)} cx="-58" cy="-26" r="9" />
      <circle className={node(on)} cx="54" cy="-30" r="9" />
      <circle className={node(on)} cx="-30" cy="40" r="9" />
      <circle className={node(on)} cx="44" cy="38" r="9" />
      <circle className={node(on)} cx="0" cy="0" r="13" />
      <circle className={solid(on)} cx="0" cy="0" r="13" />
    </>
  ),
  // Backend & data: a service, a process and a table
  (on) => (
    <>
      <rect x="-80" y="-22" width="40" height="44" rx="6" />
      <path d="M-70,-7 H-50 M-70,7 H-58" />
      <path d="M-40,0 H-24 M-30,-6 L-24,0 L-30,6" />
      <rect x="-24" y="-22" width="40" height="44" rx="6" />
      <circle cx="-4" cy="0" r="8" />
      <path d="M16,0 H32 M26,-6 L32,0 L26,6" />
      <rect x="32" y="-34" width="48" height="68" rx="6" />
      <rect className={solid(on)} x="32" y="-34" width="48" height="17" rx="6" />
      <path d="M32,0 H80 M32,17 H80 M56,-17 V34" />
    </>
  ),
  // Models & infrastructure: a chip
  (on) => (
    <>
      <rect x="-38" y="-38" width="76" height="76" rx="9" />
      <rect className={solid(on)} x="-17" y="-17" width="34" height="34" rx="5" />
      <path d="M-38,-20 h-16 M-38,0 h-16 M-38,20 h-16 M38,-20 h16 M38,0 h16 M38,20 h16 M-20,-38 v-16 M0,-38 v-16 M20,-38 v-16 M-20,38 v16 M0,38 v16 M20,38 v16" />
    </>
  ),
];

const flowLine =
  "pointer-events-none animate-layer-flow fill-none stroke-primaryColor/60 motion-reduce:animate-none";

/**
 * The isometric stack of four slabs. Pointer users can hover or click a slab;
 * keyboard users reach the same layers through the tabs of the detail card.
 */
const LayerStack = ({ active, onSelect }: LayerStackProps) => (
  <svg
    viewBox="0 0 460 500"
    role="img"
    aria-label="Four stacked layers, from the top: web and mobile apps, AI agents, backend and data, models and infrastructure"
    className="block h-auto w-full overflow-visible"
  >
    {/* Drawn bottom layer first, so each slab overlaps the one below it. */}
    {[3, 2, 1, 0].map((i) => {
      const c = CENTRES[i];
      const on = i === active;
      const side = `transition-[stroke] ${EASE} fill-dark/95 ${
        on ? "stroke-primaryColor/60" : "stroke-primaryColor/20"
      }`;

      return (
        <Fragment key={i}>
          {/* The two data lines run behind the top slab and over the others. */}
          {i === 0 && (
            <>
              <path
                className={flowLine}
                strokeWidth="1.5"
                strokeDasharray="3 10"
                strokeLinecap="round"
                d="M118,100 V432"
              />
              <path
                className={`${flowLine} [animation-delay:-0.7s]`}
                strokeWidth="1.5"
                strokeDasharray="3 10"
                strokeLinecap="round"
                d="M342,100 V432"
              />
            </>
          )}
          <g
            onMouseEnter={() => onSelect(i)}
            onClick={() => onSelect(i)}
            style={{ animationDelay: `-${i}s` }}
            className={`animate-layer-bob cursor-pointer transition-[filter] ${EASE} motion-reduce:animate-none ${
              on ? "drop-shadow-[0_0_18px_rgba(0,212,200,0.35)]" : ""
            }`}
          >
            <polygon
              className={side}
              strokeWidth="1"
              points={`30,${c} 230,${c + 60} 230,${c + 74} 30,${c + 14}`}
            />
            <polygon
              className={side}
              strokeWidth="1"
              points={`430,${c} 230,${c + 60} 230,${c + 74} 430,${c + 14}`}
            />
            <polygon
              className={`transition-[fill,stroke] ${EASE} ${
                on
                  ? "fill-accentContrast/95 stroke-primaryColor"
                  : "fill-darkSurface/95 stroke-primaryColor/30"
              }`}
              strokeWidth="1.25"
              points={`230,${c - 60} 430,${c} 230,${c + 60} 30,${c}`}
            />
            <g
              transform={`matrix(1,.3,-1,.3,230,${c})`}
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-[stroke] ${EASE} ${
                on ? "stroke-primaryColor" : "stroke-primaryColor/50"
              }`}
            >
              {glyphs[i](on)}
            </g>
            <text
              x="22"
              y={c + 4}
              textAnchor="end"
              className={`font-mono text-[0.6875rem] transition-[fill] ${EASE} ${
                on ? "fill-primaryColor" : "fill-textFaint"
              }`}
            >
              0{i + 1}
            </text>
          </g>
        </Fragment>
      );
    })}
  </svg>
);

export default LayerStack;
