import Link from "next/link";
import Image from "@/components/Common/Image";
import { HiArrowRight } from "react-icons/hi2";
import { FaExternalLinkAlt } from "react-icons/fa";
import type { Product } from "./productsData";
import { productLinkLabel } from "./productLink";

const statusLabel = (status: Product["status"]) => {
  if (status === "live") return "live · in production";
  if (status === "beta") return "beta";
  return "coming soon";
};

interface Props {
  product: Product;
  /**
   * `featured` lays the card out side by side (image left, copy right) across
   * the full row; `stacked` puts the copy under the image for a grid cell.
   */
  variant?: "featured" | "stacked";
  priority?: boolean;
}

/**
 * Product card for the /products listing. Server-rendered and intentionally
 * light - a single hover transition, no parallax.
 *
 * Clicking anywhere on the card opens the product's detail page: the title
 * link is stretched over the whole card with an `::after` overlay. The
 * outbound button sits above that overlay and goes straight to the product
 * itself - its website or its app store listing (see `productLinkLabel`). (A link nested inside a link is invalid HTML, hence the
 * overlay instead of wrapping the card in one.)
 *
 * The preview always shows the whole image: landscape banners sit in a 16:9
 * frame with `object-contain`, so nothing is cropped whatever the card's
 * width, and portrait (phone) screenshots are shown full height beside the
 * app's logo.
 */
const ProductGridCard = ({ product, variant = "stacked", priority }: Props) => {
  const isPortrait = product.imageOrientation === "portrait";
  const featured = variant === "featured";

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border border-darkBorder bg-darkSurface/70 transition-colors duration-300 hover:border-primaryColor/40 ${
        featured ? "lg:grid lg:grid-cols-12 lg:items-center" : ""
      }`}
    >
      <div
        className={`relative aspect-video w-full overflow-hidden bg-darkElevated ${
          featured
            ? "border-b border-darkBorder lg:col-span-7 lg:border-b-0 lg:border-r"
            : "border-b border-darkBorder"
        }`}
      >
        {isPortrait ? (
          <>
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${product.accentFrom}26, ${product.accentTo}10 45%, transparent 70%)`,
              }}
            />
            <div className="relative flex h-full w-full items-center justify-center gap-4 p-4 sm:gap-6 sm:p-6">
              {product.logo && (
                <div className="relative hidden aspect-square h-[62%] overflow-hidden rounded-2xl border border-white/10 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] xs:block">
                  <Image
                    src={product.logo}
                    alt=""
                    fill
                    sizes="200px"
                    className="object-cover"
                    quality={75}
                  />
                </div>
              )}
              <div className="relative aspect-[9/16] h-full">
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 200px, 260px"
                  className="rounded-xl object-contain drop-shadow-[0_16px_32px_rgba(0,0,0,0.5)]"
                  quality={75}
                  priority={priority}
                />
              </div>
            </div>
          </>
        ) : (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes={
              featured
                ? "(max-width: 992px) 100vw, 60vw"
                : "(max-width: 768px) 100vw, 50vw"
            }
            className="object-contain"
            quality={75}
            priority={priority}
          />
        )}

        {/* Only a light wash at the top, behind the status badge - the image
            itself stays fully visible. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/40 to-transparent"
        />

        <div className="absolute left-4 top-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-white backdrop-blur-sm">
            <span
              className="inline-flex h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: product.accentFrom,
                boxShadow: `0 0 6px ${product.accentFrom}`,
              }}
            />
            {statusLabel(product.status)}
          </span>
        </div>
      </div>

      <div
        className={`flex flex-1 flex-col gap-4 p-5 md:p-6 ${
          featured ? "lg:col-span-5 lg:p-8 xl:p-10" : ""
        }`}
      >
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-darkBorder bg-darkSurface/80 px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-textSecondary">
            {product.category}
          </div>
          <h3
            className={`font-display font-semibold leading-tight text-white ${
              featured ? "text-2xl md:text-3xl xl:text-4xl" : "text-2xl"
            }`}
          >
            <Link
              href={`/products/${product.id}`}
              aria-label={`View ${product.name} details`}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-primaryColor"
            >
              {product.name}
            </Link>
          </h3>
          <p
            className={`mt-1.5 font-medium ${
              featured ? "text-base md:text-lg" : "text-base"
            }`}
            style={{
              backgroundImage: `linear-gradient(90deg, ${product.accentFrom} 0%, ${product.accentTo} 100%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {product.tagline}
          </p>
        </div>

        <p
          className={`text-sm leading-relaxed text-textSecondary md:text-base ${
            featured ? "line-clamp-4" : "line-clamp-3"
          }`}
        >
          {product.briefDescription}
        </p>

        {featured && product.technologies.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {product.technologies.slice(0, 5).map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-darkBorder bg-darkElevated/70 px-2.5 py-1 text-xs font-medium text-textSecondary"
              >
                {tech}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-1">
          {product.productUrl ? (
            <a
              href={product.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${productLinkLabel(product.productUrl)} - ${product.name} (opens in a new tab)`}
              className="relative z-10 inline-flex items-center gap-2 rounded-xl bg-primaryColor px-4 py-2.5 text-sm font-semibold text-accentContrast transition-colors duration-300 hover:bg-primaryDark"
            >
              {productLinkLabel(product.productUrl)}
              <FaExternalLinkAlt className="h-3 w-3" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-primaryColor">
              View details
              <HiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductGridCard;
