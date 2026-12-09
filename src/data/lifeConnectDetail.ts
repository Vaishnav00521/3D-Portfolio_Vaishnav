// Content for the LifeConnect detail panel. Wording is taken from the author's README.
export const lcDetail = {
  title: "LifeConnect",
  tagline: "Hemodynamic Logistics & Routing Grid",
  byline: "Vaishnav Shah \u2014 B.Tech Computer Science Engineering | Microsoft Industry Embedded Program",
  closing: "Built with love to save lives.",
  badges: ["React", "Spring Boot", "MySQL", "Security"],
  overview: [
    "A decentralized, real-time medical logistics platform engineered to route blood, plasma, and organs to critical patients using geospatial algorithms and military-grade encryption.",
    "LifeConnect is an enterprise-grade, full-stack application built to solve the critical \"last-mile\" problem in medical emergency logistics. By replacing static databases with a real-time geospatial routing engine, LifeConnect connects hospitals and patients to the nearest available, verified donors within milliseconds.",
    "The system features live cold-ischemia tracking for organ transport, automated WebSocket dispatch triggers, and a Zero-Trust identity verification system.",
  ],
  featureGroups: [
    {
      group: "Geospatial Routing Engine (Haversine Implementation)",
      items: [
        { icon: "ruler", title: "Haversine at the SQL layer", text: "Utilizes the Haversine formula directly at the SQL query layer to calculate spherical distances between geographic coordinates." },
        { icon: "target", title: "10km Geo-Fence", text: "This allows the system to instantly establish a 10km Geo-Fence and filter thousands of nodes in real-time." },
      ],
    },
    {
      group: "Military-Grade Security & Zero-Trust",
      items: [
        { icon: "lock", title: "AES-256 Encryption", text: "Patient and donor Personally Identifiable Information (PII), such as phone numbers, are physically scrambled in the MySQL database using custom JPA Attribute Converters." },
        { icon: "key", title: "OTP Verification", text: "Multi-step cryptographic OTP verification ensures high data integrity and eliminates fake emergency requests." },
        { icon: "gauge", title: "Rate Limiting", text: "IP-based cooldown shields prevent API abuse and SMTP spamming during Emergency SOS Overdrives." },
      ],
    },
    {
      group: "Event-Driven Telemetry (WebSockets)",
      items: [
        { icon: "radio", title: "Persistent WebSocket tunnel", text: "Bypasses traditional HTTP polling by maintaining a persistent StompJS/SockJS WebSocket tunnel." },
        { icon: "bell", title: "Instant broadcast", text: "When a critical shortage or SOS is triggered, the Java Spring Boot backend broadcasts a payload that instantly triggers push notifications on all connected frontend clients." },
      ],
    },
    {
      group: "Organ & Plasma Node (Temporal Logistics)",
      items: [
        { icon: "heart", title: "Organ transport micro-system", text: "A dedicated micro-system for tracking highly sensitive organ transports." },
        { icon: "hourglass", title: "Temporal engine", text: "The React frontend utilizes an independent Javascript temporal engine to parse ISO-8601 timestamps from the backend, rendering mathematically accurate, real-time countdowns for Cold Ischemia viability windows." },
      ],
    },
  ],
  modulesTitle: "System modules",
  modules: [
    { icon: "activity", title: "Global Telemetry Command Center", text: "An analytical dashboard for hospital administrators. Features a live Recharts ECG monitor fed by simulated ping latency, and real-time donut charts aggregating global blood capacity directly from live SQL counts." },
    { icon: "users", title: "Donor Hub & Journey Tracker", text: "A gamified dashboard for verified nodes (donors). Features a \"Pizza Tracker\" style horizontal stepper for blood transit status, dynamically calculated eligibility countdowns, and animated milestone badges." },
    { icon: "siren", title: "SOS Overdrive", text: "A rate-limited, high-priority emergency endpoint. Bypasses the standard 10km routing constraint to blast emails and WebSocket alerts to every registered node within a 100km radius during critical mass-casualty events." },
  ],
  stack: [
    { component: "Frontend", tech: "React (Vite)", text: "" },
    { component: "Frontend", tech: "Tailwind CSS v4", text: "Glassmorphism & Responsive Grids" },
    { component: "Frontend", tech: "Framer Motion", text: "High-fidelity physics-based animations" },
    { component: "Frontend", tech: "Zustand", text: "Global State Management" },
    { component: "Frontend", tech: "Recharts", text: "Dynamic data visualization & ECG monitors" },
    { component: "Backend", tech: "Java 21 / Spring Boot 3", text: "" },
    { component: "Backend", tech: "Spring Data JPA & Hibernate", text: "" },
    { component: "Backend", tech: "WebSockets", text: "Spring Messaging" },
    { component: "Backend", tech: "JavaMailSender", text: "Automated SMTP Triggers" },
    { component: "Backend", tech: "Swagger / OpenAPI 3.0", text: "Auto-generated documentation" },
    { component: "Database", tech: "MySQL 8.0", text: "Relational Data & Geospatial Queries" },
  ],
  apiDocs: { title: "API documentation", text: "This project utilizes Springdoc OpenAPI. Once the backend server is running, you can explore the fully interactive API documentation and test endpoints without a frontend client." },
  architecture: {
    frontend: { title: "Frontend", sub: "React (Vite)", items: ["Global Telemetry Command Center", "Donor Hub & Journey Tracker", "Cold Ischemia temporal engine", "Zustand global state"] },
    request: "REST requests",
    response: "WebSocket pushes",
    backend: { title: "Backend", pill: "Java 21 / Spring Boot 3", layers: ["IP-based rate limiting", "REST controllers (OpenAPI docs)", "Geospatial routing engine (Haversine)", "JPA with AES-256 attribute converters"] },
    fan: [
      { tag: "Database", node: "MySQL 8.0", note: "Relational data and geospatial queries; PII stored encrypted", variant: "db" },
      { tag: "Real-time", node: "WebSockets (Spring Messaging)", note: "StompJS/SockJS broadcast to all connected clients", variant: "cloud" },
      { tag: "Email", node: "JavaMailSender", note: "Automated SMTP triggers", variant: "cloud" },
    ],
    // The automation flows, following the README's features and modules.
    pipelines: [
      { name: "Routing request", steps: ["Hospital or patient raises a request", "Haversine query at the SQL layer", "10km Geo-Fence filters the nodes", "Nearest available, verified donors found"] },
      {
        name: "Verification",
        steps: ["Request arrives", "IP-based rate limiting", "Multi-step OTP verification"],
        outcomes: [
          { label: "Verified", text: "Request proceeds to routing", ok: true },
          { label: "Not verified", text: "Fake emergency request eliminated", ok: false },
        ],
      },
      {
        name: "SOS Overdrive",
        steps: ["Critical shortage or SOS triggered", "Rate-limited endpoint bypasses the 10km constraint", "Alert goes to every registered node within 100km"],
        outcomes: [
          { label: "Email", text: "Automated SMTP trigger", ok: true },
          { label: "WebSocket", text: "Instant push notification on connected clients", ok: true },
        ],
      },
      { name: "Organ transport", steps: ["Backend sends ISO-8601 timestamps", "Temporal engine parses them in the React frontend", "Real-time Cold Ischemia viability countdown"] },
    ],
  },
  media: { cover: "/projects/life-connect-cover.webp", alt: "LifeConnect, Hemodynamic Logistics and Routing Grid: a laptop showing the Global Telemetry Command Center with a live ambulance route, ECG telemetry and a cold ischemia timer, beside a blood bag, an organ transport case and a hospital emergency entrance at night" },
};
