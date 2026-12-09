export type Category = "java" | "ai" | "fullstack" | "mobile" | "web3";

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  category: Category[];
  stack: string[];
  highlights: string[];
  featured: boolean;
  github?: string;
  live?: string;
  /** Optional cover artwork, in /public. Projects without one get a generated cover. */
  cover?: string;
  coverAlt?: string;
  /** Set to false when the cover artwork already shows the tech stack. */
  coverChips?: boolean;
  /** Set to true for 16:9 artwork so the cover frame matches and nothing is cropped. */
  coverWide?: boolean;
  /** Where the category label sits on the cover, when the default top-left would cover part of the artwork. */
  coverLabel?: "bottom-right";
};

export const projects: Project[] = [
  {
    slug: "atm-web3",
    cover: "/projects/atm-web3.webp",
    coverAlt: "A green and gold ATM secured by Web3, flanked by blockchain ledger, smart contract and security panels",
    title: "ATM Simulation with Web3 Security",
    tagline: "A dual-ledger ATM that handles both fiat and crypto, with an AI agent named Lisa.",
    category: ["java", "web3", "ai"],
    stack: ["Java", "Spring Boot", "Blockchain", "NLP", "JWT", "Docker", "Vercel"],
    highlights: [
      "Dual-ledger design processes fiat and cryptocurrency transactions",
      "Lisa, an agentic AI, runs financial operations and gives multilingual support",
      "Stateless JWT authentication secures cross-ledger calls",
      "Containerised with Docker, UI deployed on Vercel",
    ],
    featured: true,
  },
  {
    slug: "mindspark-ai",
    cover: "/projects/mindspark-ai-cover.webp",
    coverAlt: "Mindspark AI, the next-gen neural knowledge workspace: chat with your documents, RAG powered, private and secure, hyper-fast AI and multi-language, shown on a laptop",
    coverChips: false,
    coverWide: true,
    title: "Mindspark AI",
    tagline: "An LLM-powered tutoring platform with fast, personalised answers.",
    category: ["java", "ai"],
    stack: ["Java", "Spring Boot", "Gemini API", "Groq API", "Ollama (Llama 3)", "REST"],
    highlights: [
      "Modular Java microservice backend for tutoring and coding help",
      "Orchestrates Gemini and Groq models, using Groq's LPU for speed",
      "Lowers backend inference cost while keeping latency low",
    ],
    featured: true,
  },
  {
    slug: "qcommerce-insurance",
    cover: "/projects/qcommerce-insurance-cover.webp",
    coverAlt: "Parametric Income Protection for Q-Commerce Workers: a delivery rider in the rain, weather and traffic trigger icons, a protective shield with an umbrella and rupee symbol, and a phone showing a credited payout",
    coverLabel: "bottom-right",
    title: "Q-Commerce Parametric Insurance",
    tagline: "Automatic payouts for delivery riders when extreme weather hits.",
    category: ["java", "fullstack"],
    stack: ["Java", "Spring Boot", "React", "Cloud DB", "OpenWeather API", "TomTom API"],
    highlights: [
      "Triggers instant payouts with no manual claims",
      "Spring Boot backend analyses live weather and logistics data",
      "React frontend shows coverage alerts and payout notifications",
    ],
    featured: true,
  },
  {
    slug: "supply-chain",
    cover: "/projects/supply-chain-cover.webp",
    coverAlt: "Global Supply Chain Control Tower: a laptop on a desk showing a glowing world map of shipping routes, in front of a window onto a container ship and port cranes at dusk",
    coverWide: true,
    coverLabel: "bottom-right",
    title: "Supply Chain Management System",
    tagline: "End-to-end tracking of goods from supplier to customer.",
    category: ["java", "fullstack"],
    stack: ["Spring Boot", "React", "SQL", "Caching"],
    highlights: [
      "REST API managing inventory, orders and suppliers",
      "React dashboard with real-time tracking and automatic stock alerts",
      "Optimised SQL queries and caching for high-frequency transactions",
    ],
    featured: true,
  },
  {
    slug: "traveloop",
    cover: "/projects/traveloop-cover.webp",
    coverAlt: "Traveloop, Plan Your Journey: a laptop showing the dashboard with a Bali trip, budget, travel modules and a route map, on a rock at sunset beside a backpack, camera and map",
    coverLabel: "bottom-right",
    title: "Traveloop",
    tagline: "A travel planning and itinerary platform with interactive trip maps.",
    category: ["fullstack"],
    stack: ["Next.js 16", "React 19", "Leaflet", "Lucide React"],
    highlights: [
      "Interactive trip maps with four tile modes, animated routes and distances in km",
      "14 travel planning tools in one dashboard",
      "Fluid layout with a mobile drawer and bottom tab bar",
    ],
    featured: false,
  },
  {
    slug: "life-connect",
    cover: "/projects/life-connect-cover.webp",
    coverAlt: "LifeConnect, Hemodynamic Logistics and Routing Grid: a laptop showing the Global Telemetry Command Center with a live ambulance route, ECG telemetry and a cold ischemia timer, beside a blood bag, an organ transport case and a hospital emergency entrance at night",
    coverWide: true,
    coverLabel: "bottom-right",
    title: "Life Connect",
    tagline: "Logistics dashboard for blood and organ delivery.",
    category: ["fullstack"],
    stack: ["React", "Tailwind CSS"],
    highlights: [
      "Dashboard, inventory and delivery tracking, request creation and analytics",
      "Modular, component-based and fully responsive",
    ],
    featured: false,
  },
  {
    slug: "vakasa",
    cover: "/projects/vakasa-cover.webp",
    coverAlt: "VAKASA, Personalized Vehicle AI: a laptop showing a vehicle health dashboard with a 96 percent health score, beside an OBD-II adapter and a black SUV in a showroom with Edge AI, Predictive Maintenance, CyberShield and Offline-First highlights",
    coverLabel: "bottom-right",
    coverWide: true,
    title: "VAKASA: Personalized Vehicle AI",
    tagline: "Offline-first, edge AI vehicle telemetry and predictive maintenance.",
    category: ["ai"],
    stack: ["Python", "ONNX", "TensorFlow Lite", "React", "Vite", "AWS IoT Core"],
    highlights: [
      "Processes OBD-II telemetry on the device, with safety alerts in under 100ms",
      "Predicts component anomalies before a failure occurs",
      "Works with no internet, and syncs lightweight logs to AWS IoT Core when connected",
    ],
    featured: false,
  },
  {
    slug: "mind-ai",
    cover: "/projects/mind-ai-cover.webp",
    coverAlt: "A person with glasses resting their chin on their hand and looking thoughtfully upward, seated at a desk in a warmly lit room with a glowing neon brain sign, plants, a laptop and a monitor showing a mountain sunset",
    title: "Mind AI Mood Tracker",
    tagline: "Passive mood tracking from facial emotion recognition and NLP.",
    category: ["mobile", "ai"],
    stack: ["Django REST", "React Native", "PostgreSQL", "ML", "NLP", "JWT", "Docker"],
    highlights: [
      "Real-time emotion detection with gamified interventions",
      "JWT authentication and cloud vault credential management protect health data",
    ],
    featured: false,
  },
];
