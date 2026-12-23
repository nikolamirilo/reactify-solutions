"use client";

import Image from "@/components/Common/Image";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

interface ImageCarouselProps {
  images: string[];
  productName: string;
  accentFrom?: string;
  orientation?: "landscape" | "portrait";
  /** Mark the first slide as the page's LCP image. */
  priority?: boolean;
}

/** Thumbnails per row before the strip wraps onto a second row. */
const MAX_THUMBS_PER_ROW = 6;

export default function ImageCarousel({
  images,
  productName,
  accentFrom = "#00d4c8",
  orientation = "landscape",
  priority = false,
}: ImageCarouselProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const isPortrait = orientation === "portrait";
  const count = images.length;

  // In portrait mode the carousel is sized to the phone screenshot itself,
  // not stretched to the column width.
  const wrapperClass = isPortrait
    ? "relative mx-auto w-full max-w-[16.25rem] sm:max-w-[17.5rem]"
    : "relative w-full";
  const stageClass = isPortrait
    ? "relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-darkBorder bg-darkElevated"
    : "relative aspect-video w-full overflow-hidden rounded-2xl border border-darkBorder bg-darkElevated";

  const next = useCallback(() => setActive((i) => (i + 1) % count), [count]);
  const prev = useCallback(
    () => setActive((i) => (i - 1 + count) % count),
    [count],
  );

  useEffect(() => {
    if (count <= 1 || paused) return;
    const id = setInterval(next, 6000);
    return () => clearInterval(id);
  }, [next, count, paused]);

  const slideSizes = isPortrait
    ? "(max-width: 640px) 70vw, 280px"
    : "(max-width: 992px) 100vw, 60vw";

  // Screenshots come in different shapes (16:9 banners, ~2:1 browser
  // captures), so a slide is never cropped: the whole image is shown and a
  // blurred copy of it fills whatever room is left around it.
  const renderSlide = (src: string, alt: string, isPriority = false) =>
    isPortrait ? (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={slideSizes}
        className="object-cover"
        quality={95}
        priority={isPriority}
      />
    ) : (
      <>
        <Image
          src={src}
          alt=""
          aria-hidden
          fill
          sizes="10vw"
          className="scale-110 object-cover opacity-40 blur-2xl"
          quality={75}
        />
        <Image
          src={src}
          alt={alt}
          fill
          sizes={slideSizes}
          className="object-contain"
          quality={75}
          priority={isPriority}
        />
      </>
    );

  if (count === 1) {
    return (
      <div className={wrapperClass}>
        <div className={stageClass}>
          {renderSlide(images[0], productName, priority)}
        </div>
      </div>
    );
  }

  const columns = Math.min(count, MAX_THUMBS_PER_ROW);

  return (
    <div
      className={wrapperClass}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className={stageClass}
        style={
          isPortrait
            ? {
                boxShadow: `0 30px 80px -30px ${accentFrom}55, 0 20px 50px -20px rgba(0,0,0,0.55)`,
              }
            : undefined
        }
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {renderSlide(
              images[active],
              `${productName} - slide ${active + 1}`,
              priority && active === 0,
            )}
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          onClick={prev}
          aria-label="Previous image"
          className={`absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80 ${
            isPortrait ? "left-2 h-8 w-8 md:h-9 md:w-9" : "left-3 h-10 w-10"
          }`}
        >
          <HiChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next image"
          className={`absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80 ${
            isPortrait ? "right-2 h-8 w-8 md:h-9 md:w-9" : "right-3 h-10 w-10"
          }`}
        >
          <HiChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[0.6875rem] tabular-nums text-white backdrop-blur-sm">
          {active + 1} / {count}
        </div>

        {isPortrait && (
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 backdrop-blur-sm">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`block h-1.5 rounded-full transition-all ${
                  active === i ? "w-7" : "w-1.5 bg-white/40 hover:bg-white/60"
                }`}
                style={active === i ? { backgroundColor: accentFrom } : {}}
              />
            ))}
          </div>
        )}
      </div>

      {/* Every thumbnail fits the row - no horizontal scroll bar. Past six
          images the strip wraps onto another row. */}
      {!isPortrait && (
        <div
          className="mt-3 grid gap-2 md:gap-3"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {images.map((img, i) => (
            <button
              key={img}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show slide ${i + 1}`}
              aria-current={active === i}
              className={`relative aspect-video overflow-hidden rounded-lg border bg-darkElevated transition-all ${
                active === i
                  ? "opacity-100"
                  : "border-darkBorder opacity-55 hover:opacity-100"
              }`}
              style={active === i ? { borderColor: accentFrom } : undefined}
            >
              <Image
                src={img}
                alt=""
                fill
                sizes="160px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
