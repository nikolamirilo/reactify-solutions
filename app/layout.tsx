import ClientLayout from "@/components/ClientLayout";
import { inter, josefinSans, roboto, spaceGrotesk, jetbrainsMono } from "@/fonts";
import { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.reactify-solutions.com"),
  title: {
    default: "Reactify Solutions",
    template: "%s | Reactify Solutions",
  },
  description:
    "Reactify Solutions - Your Partner in Cutting-Edge Web Development and Digital Transformation. We specialize in crafting innovative web solutions using the latest technologies to drive your business forward.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Reactify Solutions",
    images: ["/opengraph-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/twitter-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning lang="en" className={`dark ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(!t||t==='"dark"'||t==='dark'){document.documentElement.classList.add('dark')}else{document.documentElement.classList.remove('dark')}}catch(e){document.documentElement.classList.add('dark')}})()`,
          }}
        />
        {/* CodeBlock highlights with Prism.highlight() itself and injects the
            result via dangerouslySetInnerHTML. Left alone, prismjs also runs
            its own DOM-scanning auto-highlighter on mount, which mutates
            matching <pre> elements (adding tabindex="0") outside React's
            knowledge and causes a hydration mismatch warning. This flag must
            be set on window before prismjs's own module code first runs. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.Prism=window.Prism||{};window.Prism.manual=true;`,
          }}
        />
      </head>
      <body className={`bg-dark ${roboto.className}`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id":
                    "https://www.reactify-solutions.com/#organization",
                  name: "Reactify Solutions",
                  url: "https://www.reactify-solutions.com",
                  logo: "https://www.reactify-solutions.com/icon.png",
                  description:
                    "Cutting-edge digital solutions using the latest technologies to develop innovative software that enhances your online presence and drives growth.",
                  contactPoint: {
                    "@type": "ContactPoint",
                    contactType: "customer support",
                    email: "reactify.developer@gmail.com",
                    availableLanguage: ["English"],
                  },
                  makesOffer: [
                    {
                      "@type": "Offer",
                      itemOffered: {
                        "@type": "Service",
                        name: "Web & Mobile Apps",
                        description:
                          "Web apps, dashboards and SaaS products, plus iOS and Android apps built in React Native.",
                      },
                    },
                    {
                      "@type": "Offer",
                      itemOffered: {
                        "@type": "Service",
                        name: "AI Agents",
                        description:
                          "Agents and assistants that plan tasks, use tools and answer from your own documents and data.",
                      },
                    },
                    {
                      "@type": "Offer",
                      itemOffered: {
                        "@type": "Service",
                        name: "Backend & Data",
                        description:
                          "APIs, integrations, data pipelines, background processing and databases.",
                      },
                    },
                    {
                      "@type": "Offer",
                      itemOffered: {
                        "@type": "Service",
                        name: "Models & Infrastructure",
                        description:
                          "Custom models trained on your data and open models deployed on-premise or in a private cloud.",
                      },
                    },
                  ],
                },
                {
                  "@type": "WebSite",
                  "@id": "https://www.reactify-solutions.com/#website",
                  name: "Reactify Solutions",
                  url: "https://www.reactify-solutions.com",
                  publisher: {
                    "@id":
                      "https://www.reactify-solutions.com/#organization",
                  },
                  inLanguage: "en-US",
                },
              ],
            }),
          }}
        />
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
