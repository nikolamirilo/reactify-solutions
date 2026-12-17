export type Layer = {
  id: string;
  name: string;
  /** One word for the hero's tabs. */
  short: string;
  /** The layer's part in the product, in one line. */
  story: string;
  /** What we build in this layer. */
  points: string[];
  tech: string[];
};

/** The four layers of a product, in order from the screen down. */
export const layers: Layer[] = [
  {
    id: "apps",
    name: "Web & mobile apps",
    short: "Apps",
    story: "What your users see and touch.",
    points: [
      "Web apps, dashboards and SaaS products",
      "Mobile apps built in React Native",
      "Admin panels and internal tools",
    ],
    tech: ["Next.js", "React Native"],
  },
  {
    id: "agents",
    name: "AI agents",
    short: "Agents",
    story: "What decides and acts.",
    points: [
      "Agents that plan, use tools and finish tasks",
      "Answers grounded in your own documents and data",
      "Tested and guarded before they reach users",
    ],
    tech: ["LangGraph", "Claude", "OpenAI"],
  },
  {
    id: "backend",
    name: "Backend & data",
    short: "Backend",
    story: "What processes and stores.",
    points: [
      "APIs and integrations with the systems you use",
      "Data pipelines and background processing",
      "Databases, authentication and storage",
    ],
    tech: ["NestJS", "FastAPI", "PostgreSQL"],
  },
  {
    id: "models",
    name: "Models & infrastructure",
    short: "Models",
    story: "What it all runs on.",
    points: [
      "Custom models trained on your data",
      "Open models deployed on your own servers",
      "On-premise and private cloud setups",
    ],
    tech: ["PyTorch", "TensorFlow", "on-premise"],
  },
];
