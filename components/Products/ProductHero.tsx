"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import Link from "next/link";
import { FaExternalLinkAlt, FaShoppingCart } from "react-icons/fa";
import { FaShieldHalved } from "react-icons/fa6";
import { HiArrowRight } from "react-icons/hi2";
import type { Product } from "./productsData";

interface Props {
  product: Product;
  hasPrivacyPolicy?: boolean;
  /** The product's gallery, shown beside the copy on large screens. */
  media?: ReactNode;
}

const ProductHero = ({ product, hasPrivacyPolicy = false, media }: Props) => {
  const isPortrait = product.imageOrientation === "portrait";
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative mb-10 overflow-hidden rounded-3xl border border-darkBorder bg-darkSurface/60 px-5 py-8 backdrop-blur-sm sm:px-8 sm:py-10 md:mb-14 lg:p-10 xl:p-12"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full blur-[110px]"
        style={{
          background: `radial-gradient(circle, ${product.accentFrom}35, transparent 60%)`,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full blur-[110px]"
        style={{
          background: `radial-gradient(circle, ${product.accentTo}25, transparent 60%)`,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(31,38,54,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(31,38,54,0.45) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div
        className={`relative grid grid-cols-1 items-center gap-8 lg:gap-10 xl:gap-14 ${
          isPortrait ? "lg:grid-cols-[minmax(0,1fr)_auto]" : "lg:grid-cols-12"
        }`}
      >
        <div className={isPortrait ? "max-w-3xl" : "lg:col-span-5"}>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6 }}
            className="mb-5 flex flex-wrap items-center gap-2"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-darkBorder bg-darkSurface/80 px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-textSecondary">
              <span className="relative flex h-1.5 w-1.5">
                <span
                  className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                  style={{ backgroundColor: product.accentFrom }}
                />
                <span
                  className="relative inline-flex h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: product.accentFrom }}
                />
              </span>
              {product.status === "live"
                ? "live · in production"
                : product.status}
            </span>
            <span className="rounded-full border border-darkBorder bg-darkSurface/80 px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-textSecondary">
              {product.category}
            </span>
            <span className="rounded-full border border-darkBorder bg-darkSurface/80 px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-textSecondary">
              since {product.launchYear}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="font-display mb-4 text-4xl font-semibold leading-[1.05] text-white [text-wrap:balance] sm:text-5xl xl:text-6xl"
          >
            {product.name}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.6 }}
            className="mb-2 text-lg font-medium md:text-xl xl:text-2xl"
            style={{
              backgroundImage: `linear-gradient(90deg, ${product.accentFrom} 0%, ${product.accentTo} 100%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {product.tagline}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.36, duration: 0.6 }}
            className="mt-4 max-w-2xl text-base leading-relaxed text-textSecondary xl:text-lg"
          >
            {product.briefDescription}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.44, duration: 0.6 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            {product.productUrl && (
              <Link
                href={product.productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-xl bg-primaryColor px-5 py-3 font-semibold text-accentContrast shadow-glowSoft transition-all hover:-translate-y-0.5 hover:bg-primaryDark hover:shadow-glow"
              >
                Visit website
                <FaExternalLinkAlt className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            )}
            {product.productUrl && product.name === "Quicktalog" && (
              <Link
                href={`${product.productUrl}/pricing`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-darkBorder bg-darkSurface/60 px-5 py-3 font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-primaryColor/40 hover:bg-darkSurface"
              >
                See pricing
                <FaShoppingCart className="h-4 w-4" />
              </Link>
            )}
            <Link
              href="#case-study"
              className="inline-flex items-center gap-2 rounded-xl border border-darkBorder bg-darkSurface/60 px-5 py-3 font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-primaryColor/40 hover:bg-darkSurface"
            >
              Read case study
              <HiArrowRight className="h-4 w-4" />
            </Link>
            {hasPrivacyPolicy && (
              <Link
                href={`/products/${product.id}/privacy-policy`}
                className="inline-flex items-center gap-2 rounded-xl border border-darkBorder bg-darkSurface/60 px-5 py-3 font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-primaryColor/40 hover:bg-darkSurface"
              >
                Privacy policy
                <FaShieldHalved className="h-4 w-4" />
              </Link>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mt-8 border-t border-darkBorder pt-5"
          >
            <div className="mb-3 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-textColor">
              Built with
            </div>
            <ul className="flex flex-wrap gap-1.5">
              {product.technologies.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-darkBorder bg-darkElevated/70 px-2.5 py-1 text-xs font-medium text-textSecondary"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {media && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className={
              isPortrait
                ? "mx-auto w-full max-w-[17.5rem] lg:w-[17.5rem]"
                : "min-w-0 lg:col-span-7"
            }
          >
            {media}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default ProductHero;
