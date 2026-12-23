"use client";

import { motion } from "framer-motion";
import SingleService from "./SingleFeature";
import servicesData from "./servicesData";

const Services = () => {
  return (
    <section id="services" className="py-16 md:py-20 lg:py-28">
      <div className="container">
        <div className="mb-8 grid items-end gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-textFaint">
              / what we do
            </p>
            <h2 className="mt-4 font-display text-[2rem] font-semibold leading-[1.08] text-textPrimary [text-wrap:balance] lg:text-[2.75rem]">
              What we build
            </h2>
          </div>
          <p className="max-w-[30rem] text-base leading-relaxed text-textSecondary sm:text-lg lg:justify-self-end">
            Four services, one for each layer of an AI product. Hire us for the
            whole product, or only for the layer your team is missing.
          </p>
        </div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.12 } },
          }}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          {servicesData.map((service) => (
            <motion.div
              key={service.id}
              className="h-full"
              variants={{
                hidden: { opacity: 0, y: 32 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              <SingleService service={service} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Services;
