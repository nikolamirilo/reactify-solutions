import { BrainCircuit, Cpu, DatabaseZap, MonitorSmartphone } from "lucide-react";
import { Service } from "@/types";
import { layers } from "../HeroV3/layers";

/**
 * What each service adds to its layer: the icon and what we build, in three
 * short lines. Names and one-line stories come from the hero's layers, so the
 * two sections cannot drift apart. Tools are listed in the Technologies
 * section, not on the cards.
 */
const details: Record<string, Pick<Service, "icon" | "points">> = {
  apps: {
    icon: <MonitorSmartphone size={24} />,
    points: [
      "Web apps, dashboards and SaaS products",
      "iOS and Android apps from one React Native codebase",
      "Admin panels and internal tools",
    ],
  },
  agents: {
    icon: <BrainCircuit size={24} />,
    points: [
      "Agents that plan, use tools and finish tasks",
      "Answers grounded in your own documents and data",
      "Tested and guarded before they reach users",
    ],
  },
  backend: {
    icon: <DatabaseZap size={24} />,
    points: [
      "APIs and integrations with the systems you use",
      "Data pipelines and background processing",
      "Databases, authentication and storage",
    ],
  },
  models: {
    icon: <Cpu size={24} />,
    points: [
      "Custom models trained on your data",
      "Open models deployed on your own servers",
      "On-premise and private cloud setups",
    ],
  },
};

const servicesData: Service[] = layers.map((layer, index) => ({
  id: index + 1,
  title: layer.name,
  story: layer.story,
  ...details[layer.id],
}));

export default servicesData;
