export type Layer = {
  id: string;
  name: string;
  /** One word for the hero's tabs. */
  short: string;
  /** The layer's part in the product, in one line. */
  story: string;
  /** What we build in this layer, in one line. The Services cards say more. */
  summary: string;
};

/** The four layers of a product, in order from the screen down. */
export const layers: Layer[] = [
  {
    id: "apps",
    name: "Web & mobile apps",
    short: "Apps",
    story: "What your users see and touch.",
    summary: "Web apps, dashboards and mobile apps.",
  },
  {
    id: "agents",
    name: "AI agents",
    short: "Agents",
    story: "What decides and acts.",
    summary: "Agents that act on your own data.",
  },
  {
    id: "backend",
    name: "Backend & data",
    short: "Backend",
    story: "What processes and stores.",
    summary: "APIs, data pipelines and databases.",
  },
  {
    id: "models",
    name: "Models & infrastructure",
    short: "Models",
    story: "What it all runs on.",
    summary: "Your own models, on your own servers.",
  },
];
