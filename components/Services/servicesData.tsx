import { BrainCircuit, Cpu, DatabaseZap, MonitorSmartphone } from "lucide-react";
import { Service } from "@/types";
import { layers } from "../HeroV3/layers";

/**
 * What each service adds to its layer: the icon and the longer description.
 * Names, one-line stories and tools come from the hero's layers, so the two
 * sections cannot drift apart.
 */
const details: Record<string, Pick<Service, "icon" | "paragraph">> = {
  apps: {
    icon: <MonitorSmartphone size={40} />,
    paragraph:
      "We design and build the product your users open every day: web apps, dashboards and SaaS products, plus iOS and Android apps from one React Native codebase. Fast on every device and built to take new features.",
  },
  agents: {
    icon: <BrainCircuit size={40} />,
    paragraph:
      "We build agents and assistants that do real work inside your product. They plan a task, call your tools and APIs, and answer from your own documents and data. Each one is tested and guarded before it reaches users.",
  },
  backend: {
    icon: <DatabaseZap size={40} />,
    paragraph:
      "We build what runs behind the screen: APIs, integrations with the systems you already use, data pipelines and background processing, and the databases underneath, with authentication and storage included.",
  },
  models: {
    icon: <Cpu size={40} />,
    paragraph:
      "When a hosted API is not an option, we train models on your data and deploy open models on your own servers. On-premise or private cloud, so your data stays where it has to.",
  },
};

const servicesData: Service[] = layers.map((layer, index) => ({
  id: index + 1,
  title: layer.name,
  story: layer.story,
  tech: layer.tech,
  ...details[layer.id],
}));

export default servicesData;
