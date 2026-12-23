export interface ProductStat {
  label: string;
  value: string;
  description: string;
}

export interface ProductPricingTier {
  name: string;
  price: string;
  highlight?: boolean;
  features: string[];
}

export interface ProductUseCase {
  title: string;
  description: string;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface ProductTimelineStep {
  phase: string;
  detail: string;
}

export interface Product {
  id: string;
  name: string;
  tagline: string;
  category: string;
  status: "live" | "beta" | "coming-soon";
  launchYear: string;
  visible: boolean;
  briefDescription: string;
  fullDescription: string;
  images: string[];
  imageOrientation?: "landscape" | "portrait";
  logo?: string;
  productUrl?: string;
  accentFrom: string;
  accentTo: string;
  socialMedia: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    twitter?: string;
  };
  stats: ProductStat[];
  technologies: string[];
  functionalities: string[];
  keyFeatures: string[];
  targetAudience: string[];
  useCases: ProductUseCase[];
  pricing?: ProductPricingTier[];
  timeline: ProductTimelineStep[];
  challenge: string;
  solution: string;
  results: string[];
  faq: ProductFaq[];
}

const productsData: Product[] = [
  {
    id: "quicktalog",
    name: "Quicktalog",
    tagline: "Create a Stunning Digital Catalog in Minutes",
    category: "SaaS · AI Catalog Builder",
    status: "live",
    launchYear: "2024",
    visible: true,
    briefDescription:
      "AI-powered digital catalog platform that helps businesses create, share, and track mobile-friendly product catalogs instantly.",
    fullDescription:
      "Quicktalog is a comprehensive digital catalog platform designed for small and medium-sized businesses. It combines AI-powered content generation, OCR technology, and customizable templates to transform how businesses showcase their products. With real-time engagement tracking and seamless sharing capabilities, Quicktalog empowers businesses to improve sales efficiency and enhance customer experience.",
    images: [
      "/images/solutions/quicktalog/quicktalog-banner.png",
      "/images/solutions/quicktalog/quicktalog.png",
      "/images/solutions/quicktalog/quicktalog-builder.png",
      "/images/solutions/quicktalog/quicktalog-dashboard.png",
      "/images/solutions/quicktalog/quicktalog-analytics.png",
    ],
    productUrl: "https://www.quicktalog.app",
    accentFrom: "#00d4c8",
    accentTo: "#4ade80",
    socialMedia: {},
    stats: [
      {
        label: "Total Users",
        value: "2,000+",
        description: "Businesses and individuals using Quicktalog",
      },
      {
        label: "Catalogs Created",
        value: "500+",
        description: "Digital catalogs generated",
      },
      {
        label: "Catalogue Views",
        value: "100K+",
        description: "Total views across all catalogs",
      },
      {
        label: "Time To Launch",
        value: "< 5 min",
        description: "From idea to live, shareable catalog",
      },
    ],
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "PostgreSQL",
      "OpenAI API",
      "Tesseract OCR",
      "AWS S3",
      "Vercel",
    ],
    functionalities: [
      "AI-powered content generation for product descriptions",
      "OCR technology for digitizing existing printed materials",
      "Drag-and-drop catalog builder with real-time preview",
      "Customizable templates with brand colors and logos",
      "Multi-channel sharing (WhatsApp, Email, Social Media, QR codes)",
      "Real-time engagement analytics and tracking",
      "Mobile-responsive catalog viewing experience",
      "Product categorization and search functionality",
      "Instant catalog updates without reprinting",
      "Export catalogs as PDF or shareable links",
    ],
    keyFeatures: [
      "AI-powered automatic content generation",
      "OCR for adding existing materials",
      "Customizable templates and branding",
      "Real-time engagement tracking",
      "Mobile-friendly catalog viewing",
      "Multi-channel sharing capabilities",
      "Instant updates and modifications",
      "Analytics dashboard",
    ],
    targetAudience: [
      "Restaurants and cafes replacing printed menus",
      "Retailers running weekly promotions",
      "Service providers showcasing packages",
      "Event organizers and pop-up vendors",
      "Wholesalers with constantly changing pricing",
    ],
    useCases: [
      {
        title: "Restaurant menus",
        description:
          "Update prices and daily specials instantly, share via QR code on tables.",
      },
      {
        title: "Retail price lists",
        description:
          "Distribute via WhatsApp to customers and track which items drive the most views.",
      },
      {
        title: "Service packages",
        description:
          "Present tiered offerings with rich media, testimonials, and instant contact actions.",
      },
      {
        title: "Event catalogs",
        description:
          "Build vendor or schedule catalogs that update in real time as things change.",
      },
    ],
    pricing: [
      {
        name: "Starter",
        price: "Free",
        features: [
          "1 catalog",
          "3 categories · 15 items",
          "500 monthly views",
          "No credit card required",
        ],
      },
      {
        name: "Pro",
        price: "Paid",
        highlight: true,
        features: [
          "6 catalogs",
          "15 categories · 100 items",
          "5,000 monthly views",
          "10 AI generations",
        ],
      },
      {
        name: "Premium",
        price: "Paid",
        features: [
          "50 catalogs",
          "50 categories · 300 items",
          "40,000 monthly views",
          "Unlimited AI generations",
        ],
      },
    ],
    timeline: [
      {
        phase: "Discovery",
        detail:
          "Interviewed 40+ SMB owners to map friction around printed catalogs and last-minute price changes.",
      },
      {
        phase: "Design",
        detail:
          "Designed a drag-and-drop builder optimised for non-technical users, with mobile-first previews.",
      },
      {
        phase: "Build",
        detail:
          "Shipped an AI content generator, OCR pipeline, and analytics dashboard on Next.js + PostgreSQL.",
      },
      {
        phase: "Scale",
        detail:
          "Grew to 1,400+ users and 100K catalog views with zero paid acquisition.",
      },
    ],
    challenge:
      "Small and medium-sized businesses struggled with expensive and time-consuming traditional catalog printing. Updating product information required costly reprints, and businesses had no way to track customer engagement or measure catalog effectiveness. The lack of digital presence limited their reach and made it difficult to compete in an increasingly online marketplace.",
    solution:
      "We developed Quicktalog as an all-in-one digital catalog platform that eliminates printing costs and enables instant updates. By integrating AI-powered content generation, businesses can create professional product descriptions in seconds. The OCR feature allows them to digitize existing materials effortlessly. Customizable templates ensure brand consistency, while real-time analytics provide valuable insights into customer behavior and product popularity.",
    results: [
      "Reduced catalog creation time from hours to minutes",
      "Eliminated printing costs, saving businesses up to 90% on catalog expenses",
      "Increased customer engagement by 85% through mobile-friendly catalogs",
      "Enabled real-time product updates, improving sales efficiency",
      "Provided actionable analytics, helping businesses optimize their product offerings",
      "Expanded market reach through multi-channel digital sharing",
    ],
    faq: [
      {
        question: "How is this different from a website?",
        answer:
          "Quicktalog is purpose-built for catalogs and price lists. You can launch in minutes, update prices in real time, and share via QR code or link - no hosting, domains, or web design required.",
      },
      {
        question: "Do I need any technical skills to use it?",
        answer:
          "No. The drag-and-drop builder and AI content generator are designed for non-technical users. If you can write an email, you can build a catalog.",
      },
      {
        question: "How long does setup take?",
        answer:
          "Most customers go from sign-up to a live, shareable catalog in under five minutes.",
      },
      {
        question: "How do my customers open the catalog?",
        answer:
          "They simply tap a shared link or scan a QR code. No app downloads, no sign-ups, fully mobile-optimised.",
      },
    ],
  },
  {
    id: "unbg",
    name: "unbg",
    tagline: "Remove Image Backgrounds Instantly & for Free",
    category: "Privacy-First AI Tool",
    status: "live",
    launchYear: "2025",
    visible: true,
    briefDescription:
      "AI-powered background removal tool that runs 100% in the browser. No uploads, no sign-ups, no watermarks - just instant transparent PNGs.",
    fullDescription:
      "unbg is a free, privacy-first background removal tool powered by AI that runs entirely in the user's browser. Unlike cloud-based alternatives like remove.bg, unbg never uploads images to any server - all processing happens locally using an ONNX neural network model. It supports batch processing, a before/after comparison slider, manual brush editing (erase & restore), and high-resolution PNG downloads. Built with Next.js 16 and React 19, it delivers a premium, responsive experience on desktop and mobile.",
    images: [
      "/images/solutions/unbg/unbg-banner.png",
      "/images/solutions/unbg/unbg-home.png",
      "/images/solutions/unbg/unbg-processing.png",
      "/images/solutions/unbg/unbg-edit.png",
    ],
    productUrl: "https://unbg.tech",
    accentFrom: "#4ade80",
    accentTo: "#00d4c8",
    socialMedia: {},
    stats: [
      {
        label: "Processing",
        value: "100%",
        description: "Runs entirely in the browser - zero server uploads",
      },
      {
        label: "Cost",
        value: "$0",
        description: "Completely free with no limits or watermarks",
      },
      {
        label: "Privacy",
        value: "Total",
        description: "Images never leave the user's device",
      },
      {
        label: "Max File Size",
        value: "20 MB",
        description: "Supports PNG, JPG, WEBP, HEIC uploads",
      },
    ],
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "@imgly/background-removal",
      "ONNX Runtime Web",
      "WebAssembly",
      "Canvas API",
      "Vercel",
    ],
    functionalities: [
      "AI-powered background removal running locally in the browser",
      "Batch processing - upload and process multiple images at once",
      "Before/after comparison slider with reveal animation",
      "Manual brush editor with erase and restore modes",
      "Adjustable brush size for fine-tuning results",
      "High-resolution transparent PNG downloads",
      "Batch download all processed images",
      "Drag-and-drop and gallery upload support",
      "Mobile-optimized with full touch support",
      "HEIC/HEIF auto-conversion for mobile gallery photos",
    ],
    keyFeatures: [
      "100% browser-based - no server uploads",
      "AI-powered precision with ONNX neural network",
      "Free forever with no watermarks or limits",
      "Batch processing for multiple images",
      "Before/after comparison slider",
      "Manual erase & restore brush editor",
      "Mobile-first responsive design",
      "PWA-ready with offline model caching",
    ],
    targetAudience: [
      "E-commerce sellers needing fast product shots",
      "Content creators on Instagram, TikTok, YouTube",
      "Designers working in Figma, Canva or Photoshop",
      "Photographers building composites",
      "Real estate agents staging listings",
    ],
    useCases: [
      {
        title: "E-commerce listings",
        description:
          "Clean product shots for Amazon, Shopify, Etsy and eBay in seconds - no subscription required.",
      },
      {
        title: "Social content",
        description:
          "Cut out subjects for Instagram Reels, TikTok thumbnails, and YouTube covers without leaving the browser.",
      },
      {
        title: "Design workflows",
        description:
          "Drop transparent PNGs straight into Figma, Canva or presentation decks.",
      },
      {
        title: "Photography",
        description:
          "Headshots, passport photos, and composites with pixel-level brush refinement.",
      },
    ],
    timeline: [
      {
        phase: "Research",
        detail:
          "Benchmarked cloud-based tools for speed, privacy, and cost. Identified ONNX Runtime Web as a viable local alternative.",
      },
      {
        phase: "Prototype",
        detail:
          "Built a WASM pipeline that downloaded and cached an 80MB AI model entirely on the client.",
      },
      {
        phase: "Launch",
        detail:
          "Added batch processing, brush tools, comparison slider and mobile HEIC conversion.",
      },
      {
        phase: "Polish",
        detail:
          "Shipped a PWA with offline model caching, full touch support, and drag-and-drop batch uploads.",
      },
    ],
    challenge:
      "Existing background removal tools like remove.bg require uploading images to external servers, raising privacy concerns. Free tiers are heavily limited - low resolution, watermarks, or daily caps. Mobile users face additional friction with unsupported formats (HEIC) and poor touch experiences. Businesses and individuals needed a truly free, private, and unlimited solution.",
    solution:
      "We built unbg to run AI background removal entirely in the browser using WebAssembly and the ONNX Runtime. The AI model downloads once (~80MB) and is cached for instant subsequent use. Images never leave the device, guaranteeing complete privacy. We added a full editing suite with a comparison slider and brush tools for manual refinement, batch processing for efficiency, and universal mobile support including automatic HEIC conversion.",
    results: [
      "Eliminated all server-side image processing - 100% client-side",
      "Zero cost to users - no subscriptions, credits, or watermarks",
      "Full-resolution output with no quality degradation",
      "Reduced background removal workflow from minutes to seconds",
      "Universal mobile compatibility across all browsers and devices",
      "Complete user privacy - images never transmitted over the network",
    ],
    faq: [
      {
        question: "Is it really free, with no catch?",
        answer:
          "Yes. There are no credit systems, daily limits, or watermarks. All processing happens in your browser, which is why we can offer it completely free.",
      },
      {
        question: "Where do my images go?",
        answer:
          "Nowhere. They never leave your device. The AI runs locally using WebAssembly - we have no servers that receive your images.",
      },
      {
        question: "Why does the first image take longer?",
        answer:
          "On first use, the browser downloads the ~80MB AI model and caches it. After that, every subsequent image is processed in seconds, even offline.",
      },
      {
        question: "Does it work on mobile?",
        answer:
          "Yes. unbg is fully mobile-optimised with touch support and automatic HEIC/HEIF conversion for photos taken on iPhone.",
      },
    ],
  },
  {
    id: "linea",
    name: "Linea",
    tagline: "Bring Linear into Confluence",
    category: "Atlassian Forge App · Confluence ↔ Linear",
    status: "live",
    launchYear: "2026",
    visible: false,
    briefDescription:
      "Confluence Forge app that lets teams reference, link, and embed Linear issues directly inside Confluence pages - without ever leaving the editor or sending data to a third-party server.",
    fullDescription:
      "Linea is a privacy-first Atlassian Forge app that connects Confluence with Linear. It runs entirely inside Atlassian's Forge runtime, talks directly to the Linear API, and stores nothing on Reactify Solutions infrastructure. Teams can paste a Linear issue URL and get a live, formatted card; create new Linear issues from a Confluence page; and keep documentation and engineering work in lock-step.",
    images: [
      "/images/solutions/linea/linea-banner.png",
      "/images/solutions/linea/linea-card.png",
      "/images/solutions/linea/linea-create.png",
    ],
    productUrl: "https://marketplace.atlassian.com",
    accentFrom: "#5e6ad2",
    accentTo: "#00d4c8",
    socialMedia: {},
    stats: [
      {
        label: "Data sent to us",
        value: "0",
        description: "Linea has no Reactify backend - nothing is collected",
      },
      {
        label: "Runtime",
        value: "Forge",
        description: "Runs entirely inside Atlassian's sandboxed runtime",
      },
      {
        label: "Setup time",
        value: "< 2 min",
        description: "Install from the Marketplace and connect Linear",
      },
    ],
    technologies: [
      "Atlassian Forge",
      "TypeScript",
      "React",
      "Forge UI Kit",
      "Linear API (GraphQL)",
    ],
    functionalities: [
      "Paste a Linear URL and render a live issue card inline",
      "Create new Linear issues from a Confluence page",
      "Link Confluence pages to Linear issues for two-way context",
      "Filter and search Linear issues from a macro",
      "Per-space configuration of the connected Linear workspace",
    ],
    keyFeatures: [
      "Zero data collection - nothing leaves Atlassian and Linear",
      "Native Forge UI - no iframes, no custom hosting",
      "Secure credential storage via Forge storage APIs",
      "Live issue status, assignee, and labels",
      "Works across the Confluence editor and viewer",
    ],
    targetAudience: [
      "Engineering teams documenting in Confluence and shipping in Linear",
      "Product managers connecting specs to issues",
      "Operations teams running incident write-ups",
    ],
    useCases: [
      {
        title: "Spec → issue linking",
        description:
          "Reference Linear issues directly from a product spec so reviewers can see status without leaving the page.",
      },
      {
        title: "Sprint planning notes",
        description:
          "Embed an entire sprint's worth of Linear issues into a planning doc and keep statuses live.",
      },
      {
        title: "Incident reports",
        description:
          "Turn an incident retro into a set of Linear follow-up issues created straight from the page.",
      },
    ],
    timeline: [
      {
        phase: "Discovery",
        detail:
          "Talked to Confluence-heavy engineering teams about the gap between docs and Linear.",
      },
      {
        phase: "Design",
        detail:
          "Designed the macro and editor flows around Forge UI Kit primitives so it feels native.",
      },
      {
        phase: "Build",
        detail:
          "Implemented the Linear GraphQL integration and per-space config, all inside Forge.",
      },
      {
        phase: "Launch",
        detail:
          "Shipped to the Atlassian Marketplace as a private listing for early customers.",
      },
    ],
    challenge:
      "Teams that document in Confluence and execute in Linear constantly context-switch between the two tools, copy-pasting issue URLs that quickly go stale and losing track of which page maps to which issue.",
    solution:
      "Linea brings Linear into the Confluence editor. Issue cards stay live, new issues can be created without leaving the page, and because the app runs entirely on Forge there is no third-party backend, no data collection, and no extra security review for buyers.",
    results: [
      "Eliminated the doc ↔ issue context switch for early-access teams",
      "Removed the security-review burden that comes with third-party SaaS connectors",
      "Kept Linea fully inside the Atlassian/Linear trust boundary",
    ],
    faq: [
      {
        question: "Where is my data stored?",
        answer:
          "Linea has no Reactify Solutions backend. Configuration lives in Forge storage (Atlassian); issue data lives in Linear. Reactify never receives or stores anything.",
      },
      {
        question: "Do I need a Linear account?",
        answer:
          "Yes. Linea is a connector - you'll need a Linear workspace and an API key with the appropriate permissions.",
      },
      {
        question: "Which Atlassian products does it work with?",
        answer:
          "Linea targets Confluence Cloud. Jira and Data Center are not currently supported.",
      },
    ],
  },
  {
    id: "bark-off",
    name: "Bark Off",
    tagline: "Calm Your Dog's Barking with Positive Reinforcement",
    category: "Mobile App · React Native / Expo",
    status: "live",
    launchYear: "2026",
    visible: true,
    briefDescription:
      "Privacy-first mobile app that automatically detects dog barks and plays custom calming sounds, with on-device analytics to track behavior over time.",
    fullDescription:
      "Bark Off is a positive-reinforcement training companion for dog owners. It uses the device microphone to detect barks in real time, automatically plays custom calming sounds matched to the bark's intensity, and tracks every session so owners can identify triggers and measure progress. All audio processing happens on device - nothing is uploaded or stored on a server. No shock, no ultrasonic punishment, just data and gentle redirection.",
    images: [
      "/images/solutions/bark-off/bark-off-banner.jpg",
      "/images/solutions/bark-off/bark-off-problem.jpg",
      "/images/solutions/bark-off/bark-off-how-it-works.jpg",
      "/images/solutions/bark-off/bark-off-calming-voices.jpg",
      "/images/solutions/bark-off/bark-off-reports.jpg",
    ],
    logo: "/images/solutions/bark-off/logo.jpeg",
    productUrl: "https://bark-off.reactify-solutions.com/",
    accentFrom: "#f59e0b",
    accentTo: "#4ade80",
    socialMedia: {},
    stats: [
      {
        label: "Audio Processing",
        value: "100%",
        description: "Runs on device - no recordings ever uploaded",
      },
      {
        label: "Approach",
        value: "0 Shocks",
        description: "Positive reinforcement only, no punishment hardware",
      },
      {
        label: "Detection",
        value: "Real-time",
        description:
          "Microphone-based dBFS metering with adjustable sensitivity",
      },
      {
        label: "Background Audio",
        value: "Yes",
        description: "Keeps listening with the screen off",
      },
    ],
    technologies: [
      "React Native",
      "Expo",
      "TypeScript",
      "expo-av",
      "expo-file-system",
      "Reanimated",
      "Victory Native",
    ],
    functionalities: [
      "Real-time bark detection using the device microphone",
      "Auto-play calming sounds matched to bark intensity level",
      "Per-level custom sound recordings (record your own voice)",
      "Session tracking with timestamped bark events",
      "Visual reports and analytics charts for behavior trends",
      "Configurable sensitivity, thresholds, and cooldown timing",
      "Pet profile with per-pet sound and threshold presets",
      "Background audio support for screen-off listening",
    ],
    keyFeatures: [
      "Smart bark detection with adjustable sensitivity",
      "Custom calming sounds per bark intensity level",
      "Privacy-first - all processing stays on device",
      "Behavior analytics with session reports and charts",
      "Positive-reinforcement approach, never punitive",
      "Background listening when the screen is off",
      "Customizable thresholds and cooldown timing",
      "Per-pet profiles for multi-dog households",
    ],
    targetAudience: [
      "Dog owners with anxious or vocal pets",
      "Owners who leave dogs alone during the work day",
      "Professional dog trainers tracking client progress",
      "Pet sitters monitoring unfamiliar animals",
      "Multi-dog households needing per-pet behavioral insight",
    ],
    useCases: [
      {
        title: "Work-from-home distractions",
        description:
          "Let Bark Off listen during meetings and play a recorded reassurance clip the moment your dog starts barking.",
      },
      {
        title: "Separation anxiety training",
        description:
          "Run timed sessions while you step out, then review which moments triggered barks to build a desensitisation plan.",
      },
      {
        title: "Trainer-led programs",
        description:
          "Trainers configure thresholds and sound libraries per client, then review session charts to measure progress between visits.",
      },
      {
        title: "Multi-dog homes",
        description:
          "Switch profiles per pet so each dog gets the calming sounds and sensitivity that work for them.",
      },
    ],
    timeline: [
      {
        phase: "Discovery",
        detail:
          "Talked to dog owners and trainers about why shock and ultrasonic collars fail and what insight they actually want.",
      },
      {
        phase: "Prototype",
        detail:
          "Built an Expo prototype using on-device dBFS metering to validate bark detection without cloud audio.",
      },
      {
        phase: "Build",
        detail:
          "Added per-level sound recording, session logging, analytics charts, and background audio support.",
      },
      {
        phase: "Launch",
        detail:
          "Released after a private beta with dog owners and trainers that refined the sensitivity defaults and sound libraries.",
      },
    ],
    challenge:
      "Dog owners struggle with excessive barking when they're away or busy. Existing solutions either rely on punishment-based devices (shock or ultrasonic collars), require constant manual intervention, or provide no insight into when and how often the dog barks - making it impossible to identify triggers or measure progress over time.",
    solution:
      "Bark Off combines on-device audio metering with a positive-reinforcement playback engine. The microphone listens continuously (even with the screen off), classifies barks by intensity, and plays a custom calming sound the owner has recorded. Every event is logged locally so owners and trainers can see exactly when barks happen and whether interventions are working - all without sending a single audio sample off the device.",
    results: [
      "Eliminated the need for punishment-based anti-bark hardware",
      "Kept 100% of audio processing on device for full privacy",
      "Surfaced bark patterns owners had no previous visibility into",
      "Gave trainers a measurable baseline to evaluate progress between sessions",
    ],
    faq: [
      {
        question: "Does Bark Off record or upload my dog's audio?",
        answer:
          "No. All bark detection runs locally on your device using audio metering, not recordings. Nothing is uploaded, and no audio is stored on a server.",
      },
      {
        question: "Is this a shock or ultrasonic device?",
        answer:
          "No. Bark Off is purely positive-reinforcement - it plays calming sounds you record yourself. There is no punitive feedback of any kind.",
      },
      {
        question: "Will it keep working when my phone screen is off?",
        answer:
          "Yes. Bark Off uses background audio so it can keep listening and responding while the screen is locked.",
      },
      {
        question: "Can I use it for more than one dog?",
        answer:
          "Yes. You can create per-pet profiles with different sounds, sensitivity, and thresholds for each dog in the household.",
      },
    ],
  },
  {
    id: "shot-and-share",
    name: "Shot & Share",
    tagline: "Let Your Guests Capture the Moments You Miss",
    category: "SaaS · Event Photo Collection",
    status: "live",
    launchYear: "2026",
    visible: true,
    briefDescription:
      "QR-code photo collection for events. Guests scan a code on the table and hand you their photos - no app, no account, nothing to install.",
    fullDescription:
      "Shot & Share is a photo collection platform for weddings, birthdays, and company events. The host creates an event, gets a link and a card to print straight away, and puts it on the tables. Guests point a phone camera at it, pick their photos, and upload - there is no sign-in prompt anywhere on the guest side, because every sign-in prompt is a guest who never hands their photos over. Everything lands in one gallery that fills all night and comes down as a single file in the morning. Plans are paid once per event rather than by subscription, and limits are measured in gigabytes instead of photo counts, so a recent phone with large files is not punished.",
    images: [
      "/images/solutions/shot-and-share/shot-and-share-banner.png",
      "/images/solutions/shot-and-share/shot-and-share-how-it-works.png",
      "/images/solutions/shot-and-share/shot-and-share-why.png",
      "/images/solutions/shot-and-share/shot-and-share-pricing.png",
      "/images/solutions/shot-and-share/shot-and-share-comparison.png",
    ],
    productUrl: "https://www.shotandshare.com",
    accentFrom: "#e8556f",
    accentTo: "#a81742",
    socialMedia: {},
    stats: [
      {
        label: "Guest Friction",
        value: "0 Accounts",
        description: "No app, no sign-in - guests upload from the browser",
      },
      {
        label: "Free Plan",
        value: "1 GB",
        description: "About 150 photos, clean QR code, bulk ZIP download",
      },
      {
        label: "Keep Forever",
        value: "€29 Once",
        description:
          "Permanent storage as a one-off add-on, never a yearly charge",
      },
      {
        label: "Grace Period",
        value: "14 Days",
        description: "Expired events are paused and restorable, not deleted",
      },
    ],
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
      "PostgreSQL",
      "Supabase Storage",
      "Row Level Security",
      "Vercel",
    ],
    functionalities: [
      "Event creation with an instant share link and a QR card to print",
      "Account-free guest upload straight from the phone browser",
      "Shared live gallery that fills as guests upload, toggleable per event",
      "Photo and video uploads, up to 200 MB a clip on Plus and 500 MB on Pro",
      "Bulk ZIP download of every file in one go",
      "Revocable upload links - kill a leaked link and issue a fresh one",
      "Storage-based quotas with reservation before upload, so limits never overrun",
      "Expiry warnings at 14, 7 and 1 days, then a pause-and-restore window",
      "The Keep Forever add-on to keep an event's media permanently",
      "Live slideshow at the venue on Pro, driven from any laptop and projector",
      "Custom event pages with themes, cover images, and multiple albums",
    ],
    keyFeatures: [
      "Guests never sign in or install anything",
      "One gallery for every phone at the event",
      "Gigabyte quotas instead of photo counts",
      "Paid once per event, no subscription",
      "Clean, unwatermarked QR code even on the free plan",
      "Revocable links with immediate effect",
      "Nothing deleted quietly - warnings, then a restore window",
      "Live slideshow as photos arrive",
    ],
    targetAudience: [
      "Couples collecting guest photos from their wedding",
      "Birthday and anniversary hosts",
      "Companies running offsites, parties, and conferences",
      "Event planners handling collection on a client's behalf",
      "Anyone who ends up chasing photos in a group chat afterwards",
    ],
    useCases: [
      {
        title: "Weddings",
        description:
          "Put the QR card on every table and collect the whole day from 90+ phones, then download it as one ZIP the morning after.",
      },
      {
        title: "Birthdays and parties",
        description:
          "Drop the link in the group chat instead of asking twelve people to airdrop you their camera roll.",
      },
      {
        title: "Company events",
        description:
          "Collect offsite and conference photos without asking staff or attendees to create an account on anything.",
      },
      {
        title: "Venue slideshows",
        description:
          "Point a laptop at the projector and let guest photos appear on screen as they upload, with no venue software involved.",
      },
    ],
    pricing: [
      {
        name: "Free",
        price: "Free",
        features: [
          "1 GB of storage, about 150 photos",
          "Unlimited guests",
          "Photos kept for 30 days",
          "Photos only",
          "Bulk ZIP download",
          "Clean QR code, no watermark",
        ],
      },
      {
        name: "Plus",
        price: "€19",
        highlight: true,
        features: [
          "10 GB of storage, about 1,500 photos",
          "Unlimited guests",
          "Photos kept for 6 months",
          "Video, up to 200 MB a clip",
          "Bulk ZIP download",
          "Clean QR code, no watermark",
          "Custom event page",
        ],
      },
      {
        name: "Pro",
        price: "€39",
        features: [
          "30 GB of storage, about 4,400 photos",
          "Unlimited guests",
          "Photos kept for 12 months",
          "Video, up to 500 MB a clip",
          "Branded, print-ready QR card",
          "Live slideshow at the venue",
          "Multiple albums",
          "Priority support",
        ],
      },
    ],
    timeline: [
      {
        phase: "Discovery",
        detail:
          "Mapped where guest photos actually get lost - group chats, airdrops, and sign-in walls that stop uploads dead.",
      },
      {
        phase: "Design",
        detail:
          "Reduced the guest side to a single screen: open the link, choose photos, done. No account, no app, no onboarding.",
      },
      {
        phase: "Build",
        detail:
          "Built the event, quota, and revocable-token model on Supabase with row-level security, storage reservations, and ZIP archiving.",
      },
      {
        phase: "Launch",
        detail:
          "Shipped one-off per-event pricing with a genuinely usable free tier and the Keep Forever add-on for permanent storage.",
      },
    ],
    challenge:
      "After an event, the photos that matter are on other people's phones. Chasing them means group chats, half-finished airdrops, and compressed screenshots - and the tools built to solve it make it worse by asking every guest to install an app or create an account before they can upload. Free tiers cap you at fifty photos, watermark the QR code, and block bulk download, while permanent storage is sold as a subscription that people forget to renew until the photos are gone.",
    solution:
      "Shot & Share removes every step between a guest and their upload. Scanning the QR code opens a single browser screen with no sign-in prompt, and the photos land in the host's gallery immediately. Quotas are counted in gigabytes rather than photos, so a modern phone's file sizes are not penalised, and upload space is reserved before a transfer starts so an event can never silently overrun. Links are revocable, expiry is announced 14, 7 and 1 days ahead and then pauses the event rather than deleting it, and the Keep Forever add-on keeps everything permanently for a single €29 payment instead of a yearly charge.",
    results: [
      "Removed the account and app-install step that stops most guests uploading",
      "Made the free tier a working product - about 150 photos, clean QR code, bulk download",
      "Replaced photo-count caps with storage quotas - about 1,500 photos at the mid tier against 200",
      "Turned permanent storage into a one-off €29 payment instead of a yearly charge",
      "Made expiry recoverable, with staged warnings and a 14-day restore window",
      "Gave hosts a kill switch for shared links without rebuilding the event",
    ],
    faq: [
      {
        question: "Do guests need an account?",
        answer:
          "No. They open the link, choose photos and upload. There is no sign-in prompt anywhere on the guest side, on purpose - it is the single biggest reason people fail to hand over their photos.",
      },
      {
        question: "What happens when the storage window ends?",
        answer:
          "Emails go out 14, 7 and 1 days beforehand. When it ends the event is paused rather than deleted, and stays restorable for another 14 days. Add Keep Forever at any point and nothing is ever removed.",
      },
      {
        question: "Can I stop people uploading?",
        answer:
          "Yes. Revoke the link from the dashboard and it stops working immediately. You can then issue a fresh one for the people who should still have it.",
      },
      {
        question: "How many photos actually fit?",
        answer:
          "Plus holds about 1,500 and Pro about 4,400, based on a 7 MB photo. Modern phones vary, which is exactly why the limit is in gigabytes rather than a photo count.",
      },
      {
        question: "Can guests see what everyone else uploaded?",
        answer:
          "That is your choice per event. The shared gallery is on by default because guests like seeing the night from other people's phones, and it can be turned off.",
      },
      {
        question: "Is video included?",
        answer:
          "On the paid plans: up to 200 MB a clip on Plus, and up to 500 MB on Pro. The free plan is photos only - one large video would eat the entire free allowance.",
      },
    ],
  },
  {
    id: "toyz-race",
    name: "Toyz Race",
    tagline: "Pocket-Size Racers, Full-Size Mayhem",
    category: "Browser Game · 3D Arcade Racer",
    status: "live",
    launchYear: "2026",
    visible: true,
    briefDescription:
      "A 3D arcade racer for the browser. Tiny RC cars race through giant everyday worlds, with online multiplayer for up to 8 players and nothing to install.",
    fullDescription:
      "Toyz Race is a 3D arcade racer that runs in the browser. Players drive toy RC cars through giant everyday places: a bedroom, a kitchen, a garden, a beach, a snowy yard, a toy shop at night, a desert bazaar, a blocky valley, the moon and a pine forest. It installs as an app, plays offline in single player and has online rooms for up to 8 people, joined with a 4-letter code. The whole game is procedural: textures are painted on canvas, music and sound effects are synthesised with WebAudio, and the cars and tracks are built in code, so after the first load it needs nothing from the network. With the online build, players also get a name with no sign-up, leaderboards with ghost laps, a garage paid for with oil drops, match history, seasons and crews.",
    images: [
      "/images/solutions/toyz-race/toyz-race-banner.jpg",
      "/images/solutions/toyz-race/toyz-race-worlds.jpg",
      "/images/solutions/toyz-race/toyz-race-gameplay.jpg",
      "/images/solutions/toyz-race/toyz-race-modes.jpg",
      "/images/solutions/toyz-race/toyz-race-online.jpg",
      "/images/solutions/toyz-race/toyz-race-tech.jpg",
    ],
    logo: "/images/solutions/toyz-race/logo.png",
    productUrl: "https://toyz-race.reactify-solutions.com/",
    accentFrom: "#ff7b1c",
    accentTo: "#ffd23f",
    socialMedia: {},
    stats: [
      {
        label: "Tracks",
        value: "10",
        description: "Giant everyday worlds, each with shortcuts, ramps and boost pads",
      },
      {
        label: "Cars",
        value: "16",
        description: "Three classes, each car with its own signature power",
      },
      {
        label: "Online Rooms",
        value: "8 Players",
        description: "Join with a 4-letter code, bots fill the empty grid slots",
      },
      {
        label: "Audio Files",
        value: "0",
        description: "Every engine note and music track is synthesised live",
      },
    ],
    technologies: [
      "three.js",
      "WebGPU",
      "WebGL 2",
      "React",
      "Vite",
      "WebAudio API",
      "PWA (Workbox)",
      "Node.js",
      "WebSockets",
      "PostgreSQL",
      "Coolify",
    ],
    functionalities: [
      "Ten tracks with alternate routes, jump ramps, boost pads, and surfaces like sand, ice and mud",
      "Sixteen cars in Rookie, Amateur and Pro classes, each with a signature power and unlockable paint jobs",
      "Single Race, Championship, Time Trial with ghost replays, Elimination and Battery Battle",
      "Eighteen items, from the Fizz Rocket and Bubble Shield to the Tick Bomb and Paper Glider",
      "A style meter and combo chain that pays out for drifts, jumps and hits",
      "AI opponents at several difficulty levels, up to 12 cars in a race",
      "Online rooms for up to 8 players, joined with a 4-letter code or a link",
      "Player names with no email or password, leaderboards and ghost challenges",
      "A garage for paint, engines, turbos, spoilers and wheels, bought with oil drops",
      "Career progress: XP, daily challenges, seasons, rivals, crews and trophies",
      "Keyboard, gamepad and on-screen touch controls",
      "Installable PWA with offline play and updates that never interrupt a race",
    ],
    keyFeatures: [
      "Runs in any modern browser, nothing to download",
      "WebGPU rendering with a WebGL 2 fallback",
      "Fully procedural textures, music and sound",
      "Online multiplayer with a 4-letter room code",
      "Hand-tuned arcade car physics, no physics engine",
      "Plays offline as an installed app",
      "Leaderboards, ghosts and a garage to upgrade cars",
      "Works on desktop, phone and tablet",
    ],
    targetAudience: [
      "Casual players who want a race in under a minute",
      "Friends and families playing together on any device",
      "Kart racer fans looking for something new in the browser",
      "Offices and classrooms where installing a game is not an option",
      "Players who want to keep improving their laps on the leaderboards",
    ],
    useCases: [
      {
        title: "Quick race on a break",
        description:
          "Open the link, pick a car and race a pack of bots. No account, no download, no loading screen worth mentioning.",
      },
      {
        title: "Game night with friends",
        description:
          "Host a room, read the 4-letter code out loud and everyone joins from their own phone or laptop. Bots fill the empty slots.",
      },
      {
        title: "Chasing the leaderboard",
        description:
          "Run Time Trial against your own ghost, then race the ghost of the fastest lap on the board to find where it gains time.",
      },
      {
        title: "Offline on the go",
        description:
          "Install it once and it keeps working on a train or a plane, with updates waiting until the next launch.",
      },
    ],
    timeline: [
      {
        phase: "Prototype",
        detail:
          "Built a first track and hand-written arcade physics in three.js, with every texture and sound generated in code.",
      },
      {
        phase: "Content",
        detail:
          "Grew to ten themed tracks, sixteen cars with signature powers, eighteen items and five game modes.",
      },
      {
        phase: "Multiplayer",
        detail:
          "Added a lightweight WebSocket relay where the host's browser runs the race and other players' cars are smoothed between snapshots.",
      },
      {
        phase: "Online",
        detail:
          "Shipped player names, leaderboards, ghosts, a garage, career progress and crews on a self-hosted Node and PostgreSQL stack.",
      },
    ],
    challenge:
      "Most racing games ask a lot before the first race: a large download, an account, a store page, and a phone or console good enough to run them. Browser games avoid that but usually look flat and play alone. We wanted a racer that looks and feels like a console kart game, starts from a link in seconds, works on a phone as well as a desktop, and lets friends race each other without anyone signing up.",
    solution:
      "Toyz Race is built entirely in code. Textures are painted on canvas, every engine note and music track is synthesised with WebAudio, and the cars and tracks are generated at runtime, so the whole game is a small bundle that a service worker caches for offline play. It renders with three.js on WebGPU, falling back to WebGL 2, and scales its effects down on phones. For multiplayer, each player drives their own car locally with no input lag while the host's browser runs the bots, items and lap counts; a small Node relay only forwards messages between them. Online features such as names, leaderboards and the garage live in PostgreSQL on the same self-hosted server.",
    results: [
      "A console-style 3D racer that starts from a link with no install or sign-up",
      "Ten tracks, sixteen cars and five modes built from procedural textures, music and sound",
      "Online races for up to 8 players with no input lag on the player's own car",
      "Plays offline as an installed app on desktop and mobile",
      "Runs in production on a single self-hosted server: game, relay and online API",
    ],
    faq: [
      {
        question: "Do I need to download anything?",
        answer:
          "No. Toyz Race runs in the browser. You can also install it as an app from the browser menu, and then it works offline too.",
      },
      {
        question: "Does it work on phones?",
        answer:
          "Yes. It has on-screen touch controls and lowers its graphics settings on phones and tablets so the race stays smooth.",
      },
      {
        question: "How do I race with friends?",
        answer:
          "Host a room and share its 4-letter code or link. Up to 8 people can join, and bots fill the rest of the grid.",
      },
      {
        question: "Do I need an account to play online?",
        answer:
          "No email or password. You choose a player name the first time you start, and your progress is saved against it.",
      },
      {
        question: "Which controls are supported?",
        answer:
          "Keyboard, gamepad and on-screen touch controls are all supported.",
      },
    ],
  },
];

export default productsData;
