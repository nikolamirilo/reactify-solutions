import productsData from "@/components/Products/productsData";
import { allPostsMeta } from "@/content/articles";
import { handbooksNav } from "@/content/handbooks";
import { getHandbookMeta, getHandbookRefsForTopic } from "@/lib/handbooks";

// /llms.txt, following the proposal at https://llmstxt.org: a markdown file
// at the site root that gives LLMs and AI agents a short summary of the site
// and a curated list of links worth reading. It is built from the same data
// as the sitemap (products, handbooks, articles), so new content shows up here
// without anyone remembering to edit it.
export const dynamic = "force-static";

// Keeps each list entry on a single line: the format is one `- [title](url): notes`
// per line, and a stray newline or run of spaces in source data would break it.
function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function link(title: string, url: string, notes?: string): string {
  const entry = `- [${oneLine(title)}](${url})`;
  return notes ? `${entry}: ${oneLine(notes)}` : entry;
}

function buildLlmsTxt(baseUrl: string): string {
  const products = productsData
    .filter((product) => product.visible)
    .map((product) => {
      const status = product.status === "coming-soon" ? " (coming soon)" : "";
      return link(
        `${product.name}${status}`,
        `${baseUrl}/products/${product.id}`,
        `${product.tagline}. ${product.briefDescription}`,
      );
    });

  const handbookSections = handbooksNav.map((handbook) => {
    const pages = getHandbookRefsForTopic(handbook.topic).map((ref) => {
      const meta = getHandbookMeta(ref.topic, ref.slug);
      return link(
        meta.title,
        `${baseUrl}/handbooks/${ref.topic}/${ref.slug}`,
        meta.description,
      );
    });
    return [
      `## Handbook: ${handbook.handbookName}`,
      "",
      oneLine(handbook.description),
      "",
      link(
        `${handbook.handbookName} handbook`,
        `${baseUrl}/handbooks/${handbook.topic}`,
        "Landing page with the full table of contents.",
      ),
      ...pages,
    ].join("\n");
  });

  const articles = allPostsMeta.map((post) =>
    link(post.title, `${baseUrl}/articles/${post.slug}`, post.excerpt),
  );

  return [
    "# Reactify Solutions",
    "",
    "> Reactify Solutions is a software studio that builds web and mobile apps, AI agents and LLM integrations, data analytics and automations for clients, and runs its own products. The site also publishes free handbooks (Claude Code customization, Continuous Discovery, The Lean Startup, Jev) and engineering articles, mostly about building AI agents in production.",
    "",
    "Services: web and mobile development (Progressive Web Apps and cross-platform mobile apps), AI development (LLM integration, AI agents, chatbots, custom AI automation), data analytics (Microsoft Fabric dataflows and Power BI dashboards), automations (workflow automation, system integrations, data synchronization) and business consulting.",
    "",
    "Handbook pages are reference material written in plain language; each page states when it was last reviewed and what it was verified against.",
    "",
    "## Company",
    "",
    link("Home", baseUrl, "Overview of services, products, technologies and clients."),
    link("About", `${baseUrl}/about`, "Mission, values and the team."),
    link("Contact", `${baseUrl}/contact`, "General enquiries and new project requests."),
    link("Product support", `${baseUrl}/support`, "Support requests for a specific Reactify product."),
    "",
    "## Products",
    "",
    link("All products", `${baseUrl}/products`, "Products built and run by Reactify Solutions."),
    ...products,
    "",
    ...handbookSections.flatMap((section) => [section, ""]),
    "## Articles",
    "",
    link("All articles", `${baseUrl}/articles`),
    ...articles,
    "",
    "## Optional",
    "",
    link(
      "Service Level Agreement",
      `${baseUrl}/sla`,
      "Availability, support response and incident handling for Reactify apps on the Atlassian Marketplace.",
    ),
    link("Sitemap", `${baseUrl}/sitemap.xml`, "Every public URL on the site."),
    "",
  ].join("\n");
}

export async function GET() {
  const baseUrl = process.env.APP_URL || "https://www.reactify-solutions.com";
  return new Response(buildLlmsTxt(baseUrl), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
