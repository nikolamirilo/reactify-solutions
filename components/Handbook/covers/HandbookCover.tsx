// Cover art for the /handbooks index. One small, hand-drawn SVG scene per
// handbook, in the site's own navy/teal palette, showing the one idea the
// handbook is built around. They are inline SVG (not image files) so they
// stay crisp at every size and cost nothing to load.

const C = {
  bg: "#0B0F1B",
  surface: "#111726",
  elevated: "#151C2E",
  border: "#273245",
  line: "#1F2636",
  text: "#C9D1E0",
  faint: "#7A8496",
  teal: "#00D4C8",
  green: "#4ADE80",
  amber: "#FBB040",
};

const MONO = "var(--font-mono), 'JetBrains Mono', ui-monospace, monospace";
const DISPLAY = "var(--font-display), 'Space Grotesk', system-ui, sans-serif";

type SceneProps = { uid: string };

function Backdrop({ id, glow }: { id: string; glow: string }) {
  return (
    <>
      <defs>
        <pattern id={`${id}-dots`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill={C.border} />
        </pattern>
        <radialGradient id={`${id}-glow`} cx="50%" cy="0%" r="75%">
          <stop offset="0%" stopColor={glow} stopOpacity="0.16" />
          <stop offset="100%" stopColor={glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="270" fill={C.bg} />
      <rect width="480" height="270" fill={`url(#${id}-dots)`} opacity="0.55" />
      <rect width="480" height="270" fill={`url(#${id}-glow)`} />
    </>
  );
}

// Claude Code: a terminal running /init and the .claude/ folder it explains.
function ClaudeCover({ uid }: SceneProps) {
  const rows = [
    { branch: "├─", name: "settings.json" },
    { branch: "├─", name: "CLAUDE.md" },
    { branch: "├─", name: "skills/" },
    { branch: "└─", name: "hooks/" },
  ];
  return (
    <>
      <Backdrop id={`${uid}-cc`} glow={C.teal} />
      <rect x="36" y="34" width="330" height="204" rx="12" fill={C.surface} stroke={C.border} />
      <line x1="36" y1="62" x2="366" y2="62" stroke={C.line} />
      <circle cx="56" cy="48" r="4.5" fill="#ff5f56" />
      <circle cx="71" cy="48" r="4.5" fill="#ffbd2e" />
      <circle cx="86" cy="48" r="4.5" fill="#27c93f" />
      <text x="201" y="52" textAnchor="middle" fontFamily={MONO} fontSize="10" fill={C.faint}>
        ~/project · claude
      </text>
      <text x="56" y="90" fontFamily={MONO} fontSize="13" fill={C.teal}>
        &gt;
        <tspan fill={C.text} dx="8">/init</tspan>
      </text>
      <rect x="112" y="79" width="8" height="14" fill={C.teal} opacity="0.85" />
      <text x="56" y="118" fontFamily={MONO} fontSize="12" fill={C.text}>
        .claude/
      </text>
      {rows.map((row, i) => (
        <text key={row.name} x="56" y={142 + i * 22} fontFamily={MONO} fontSize="12" fill={C.faint}>
          {row.branch}
          <tspan dx="6" fill={C.teal}>
            {row.name}
          </tspan>
        </text>
      ))}
      {/* Floating card: a skill loading, overlapping the window edge */}
      <g>
        <rect x="290" y="150" width="160" height="76" rx="10" fill={C.elevated} stroke={C.teal} strokeOpacity="0.45" />
        <circle cx="312" cy="174" r="9" fill={C.green} fillOpacity="0.15" stroke={C.green} />
        <path d="M307.5 174 l3 3 l6 -6" fill="none" stroke={C.green} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <text x="328" y="178" fontFamily={MONO} fontSize="10" fill={C.faint}>
          skill loaded
        </text>
        <text x="306" y="207" fontFamily={MONO} fontSize="13" fill={C.text}>
          code-review
        </text>
      </g>
      <g opacity="0.9">
        <rect x="384" y="42" width="66" height="24" rx="12" fill={C.teal} fillOpacity="0.1" stroke={C.teal} strokeOpacity="0.4" />
        <text x="417" y="58" textAnchor="middle" fontFamily={MONO} fontSize="10" fill={C.teal}>
          .mcp.json
        </text>
        <rect x="384" y="76" width="66" height="24" rx="12" fill="none" stroke={C.border} />
        <text x="417" y="92" textAnchor="middle" fontFamily={MONO} fontSize="10" fill={C.faint}>
          agents/
        </text>
      </g>
    </>
  );
}

// Continuous Discovery: the opportunity solution tree, one path lit.
function DiscoveryCover({ uid }: SceneProps) {
  const pill = (x: number, y: number, w: number, label: string, lit: boolean, h = 28) => (
    <g key={`${label}-${x}-${y}`}>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={h / 2}
        fill={lit ? C.green : C.surface}
        fillOpacity={lit ? 0.12 : 1}
        stroke={lit ? C.green : C.border}
        strokeOpacity={lit ? 0.8 : 1}
      />
      <text x={x} y={y + 4} textAnchor="middle" fontFamily={MONO} fontSize="10.5" fill={lit ? C.green : C.faint}>
        {label}
      </text>
    </g>
  );
  const edge = (x1: number, y1: number, x2: number, y2: number, lit: boolean) => (
    <path
      key={`${x1}-${y1}-${x2}-${y2}`}
      d={`M${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`}
      fill="none"
      stroke={lit ? C.green : C.border}
      strokeOpacity={lit ? 0.75 : 1}
      strokeWidth={lit ? 1.6 : 1.2}
    />
  );
  return (
    <>
      <Backdrop id={`${uid}-cd`} glow={C.green} />
      {edge(240, 58, 110, 106, false)}
      {edge(240, 58, 240, 106, true)}
      {edge(240, 58, 370, 106, false)}
      {edge(110, 134, 110, 172, false)}
      {edge(240, 134, 195, 172, false)}
      {edge(240, 134, 290, 172, true)}
      {edge(370, 134, 370, 172, false)}
      {edge(290, 194, 265, 222, true)}
      {edge(290, 194, 315, 222, false)}
      {pill(240, 44, 132, "outcome", true)}
      {pill(110, 120, 112, "opportunity", false)}
      {pill(240, 120, 112, "opportunity", true)}
      {pill(370, 120, 112, "opportunity", false)}
      {pill(110, 183, 80, "solution", false, 22)}
      {pill(195, 183, 80, "solution", false, 22)}
      {pill(290, 183, 80, "solution", true, 22)}
      {pill(370, 183, 80, "solution", false, 22)}
      <circle cx="265" cy="232" r="10" fill={C.green} fillOpacity="0.15" stroke={C.green} />
      <path d="M260.5 232 l3 3 l6 -6" fill="none" stroke={C.green} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="315" cy="232" r="10" fill={C.surface} stroke={C.border} />
      <text x="315" y="236" textAnchor="middle" fontFamily={MONO} fontSize="10" fill={C.faint}>
        ?
      </text>
      <text x="40" y="240" fontFamily={MONO} fontSize="10" fill={C.faint}>
        assumption tests
      </text>
    </>
  );
}

// The Lean Startup: the build-measure-learn loop, with a metric card.
function LeanCover({ uid }: SceneProps) {
  const cx = 200;
  const cy = 140;
  const r = 82;
  const node = (x: number, y: number, label: string) => (
    <g key={label}>
      <rect x={x - 46} y={y - 16} width="92" height="32" rx="16" fill={C.elevated} stroke={C.amber} strokeOpacity="0.7" />
      <text x={x} y={y + 5} textAnchor="middle" fontFamily={DISPLAY} fontSize="13" fontWeight="600" fill={C.text}>
        {label}
      </text>
    </g>
  );
  // Points on the circle at -90 (top), 30 (bottom right), 150 (bottom left).
  const pt = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const arc = (from: number, to: number) => {
    const [x1, y1] = pt(from);
    const [x2, y2] = pt(to);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  const [bx, by] = pt(-90);
  const [mx, my] = pt(30);
  const [lx, ly] = pt(150);
  return (
    <>
      <Backdrop id={`${uid}-ls`} glow={C.amber} />
      <defs>
        <marker id={`${uid}-ls-arrow`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={C.amber} />
        </marker>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.line} strokeWidth="14" />
      <path d={arc(-50, 0)} fill="none" stroke={C.amber} strokeWidth="1.6" markerEnd={`url(#${uid}-ls-arrow)`} />
      <path d={arc(62, 118)} fill="none" stroke={C.amber} strokeWidth="1.6" markerEnd={`url(#${uid}-ls-arrow)`} />
      <path d={arc(182, 230)} fill="none" stroke={C.amber} strokeWidth="1.6" markerEnd={`url(#${uid}-ls-arrow)`} />
      {node(bx, by, "Build")}
      {node(mx, my, "Measure")}
      {node(lx, ly, "Learn")}
      <text x={cx} y={cy - 4} textAnchor="middle" fontFamily={MONO} fontSize="10" fill={C.faint}>
        validated
      </text>
      <text x={cx} y={cy + 11} textAnchor="middle" fontFamily={MONO} fontSize="10" fill={C.faint}>
        learning
      </text>
      {/* Cohort card: activation per weekly cohort, rising */}
      <g>
        <rect x="330" y="58" width="122" height="110" rx="10" fill={C.surface} stroke={C.border} />
        <text x="344" y="80" fontFamily={MONO} fontSize="9.5" fill={C.faint}>
          cohorts
        </text>
        {[22, 30, 27, 41, 52, 63].map((h, i) => (
          <rect
            key={i}
            x={346 + i * 16}
            y={150 - h}
            width="10"
            height={h}
            rx="2"
            fill={C.amber}
            fillOpacity={i === 5 ? 0.9 : 0.35}
          />
        ))}
        <line x1="344" y1="151" x2="438" y2="151" stroke={C.border} />
      </g>
      <g>
        <rect x="330" y="182" width="122" height="44" rx="10" fill={C.amber} fillOpacity="0.08" stroke={C.amber} strokeOpacity="0.45" />
        <text x="391" y="208" textAnchor="middle" fontFamily={MONO} fontSize="10" fill={C.amber}>
          pivot / persevere
        </text>
      </g>
    </>
  );
}

// Jev: a question in, a decision out, with the three question types.
function JevCover({ uid }: SceneProps) {
  const types = [
    { label: "Choice", lit: false },
    { label: "Score", lit: false },
    { label: "Noul", lit: true },
  ];
  return (
    <>
      <Backdrop id={`${uid}-jv`} glow={C.teal} />
      <g>
        <rect x="34" y="52" width="176" height="104" rx="12" fill={C.surface} stroke={C.border} />
        <text x="52" y="78" fontFamily={MONO} fontSize="9.5" fill={C.faint}>
          QUESTION
        </text>
        <text x="52" y="106" fontFamily={DISPLAY} fontSize="15" fontWeight="500" fill={C.text}>
          Is this support ticket
        </text>
        <text x="52" y="128" fontFamily={DISPLAY} fontSize="15" fontWeight="500" fill={C.text}>
          urgent?
        </text>
      </g>
      <path d="M214 104 H256" stroke={C.teal} strokeWidth="1.6" strokeDasharray="4 4" />
      <path d="M252 98 L260 104 L252 110" fill="none" stroke={C.teal} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <g>
        <rect x="266" y="40" width="182" height="128" rx="12" fill={C.elevated} stroke={C.teal} strokeOpacity="0.5" />
        <text x="284" y="66" fontFamily={MONO} fontSize="9.5" fill={C.faint}>
          DECISION
        </text>
        <text x="284" y="102" fontFamily={DISPLAY} fontSize="28" fontWeight="600" fill={C.teal}>
          yes
        </text>
        <text x="430" y="102" textAnchor="end" fontFamily={MONO} fontSize="14" fill={C.text}>
          0.87
        </text>
        <rect x="284" y="120" width="146" height="6" rx="3" fill={C.line} />
        <rect x="284" y="120" width={146 * 0.87} height="6" rx="3" fill={C.teal} />
        <text x="284" y="150" fontFamily={MONO} fontSize="9.5" fill={C.faint}>
          probability · confidence
        </text>
      </g>
      {types.map((t, i) => (
        <g key={t.label}>
          <rect
            x={34 + i * 96}
            y="194"
            width="84"
            height="30"
            rx="15"
            fill={t.lit ? C.teal : C.surface}
            fillOpacity={t.lit ? 0.12 : 1}
            stroke={t.lit ? C.teal : C.border}
            strokeOpacity={t.lit ? 0.7 : 1}
          />
          <text
            x={34 + i * 96 + 42}
            y="213"
            textAnchor="middle"
            fontFamily={MONO}
            fontSize="11"
            fill={t.lit ? C.teal : C.faint}
          >
            {t.label}
          </text>
        </g>
      ))}
      <text x="330" y="213" fontFamily={MONO} fontSize="10" fill={C.faint}>
        3 question types
      </text>
    </>
  );
}

const COVERS: Record<string, (props: SceneProps) => JSX.Element> = {
  claude: ClaudeCover,
  discovery: DiscoveryCover,
  "lean-startup": LeanCover,
  jev: JevCover,
};

// A neutral fallback, so a new handbook added to nav.ts still gets a cover
// until it has its own.
function DefaultCover({ uid }: SceneProps) {
  return (
    <>
      <Backdrop id={`${uid}-df`} glow={C.teal} />
      <rect x="160" y="60" width="160" height="150" rx="12" fill={C.surface} stroke={C.border} />
      <rect x="182" y="88" width="90" height="10" rx="5" fill={C.teal} fillOpacity="0.6" />
      <rect x="182" y="112" width="116" height="7" rx="3.5" fill={C.border} />
      <rect x="182" y="128" width="104" height="7" rx="3.5" fill={C.border} />
      <rect x="182" y="144" width="110" height="7" rx="3.5" fill={C.border} />
      <rect x="182" y="160" width="70" height="7" rx="3.5" fill={C.border} />
    </>
  );
}

// `uid` keeps the SVG ids (patterns, gradients, markers) unique when the same
// cover appears twice on a page: a reference that resolves to a copy inside a
// hidden element would otherwise render blank.
export default function HandbookCover({
  topic,
  title,
  uid = topic,
  fill = false,
}: {
  topic: string;
  title: string;
  uid?: string;
  // Fill the parent's height too (cropping the edges) instead of keeping 16:9.
  fill?: boolean;
}) {
  const Scene = COVERS[topic] ?? DefaultCover;
  return (
    <svg
      viewBox="0 0 480 270"
      role="img"
      aria-label={`Cover illustration for the ${title} handbook`}
      className={fill ? "block h-full min-h-full w-full" : "block h-auto w-full"}
      preserveAspectRatio="xMidYMid slice"
    >
      <Scene uid={uid} />
    </svg>
  );
}
