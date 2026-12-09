// Content for the Global Supply Chain Control Tower detail panel. Wording is taken from the author's README.
export const scDetail = {
  title: "Global Supply Chain Control Tower",
  badges: ["React", "Spring Boot", "Flowable", "MIT License"],
  overview: [
    "The Supply Chain Control Tower is a state-of-the-art enterprise application designed to orchestrate global logistics, manage real-time inventory, and automate complex business processes.",
    "Unlike traditional ERPs, this system features a Cyberpunk-inspired Holographic Fleet Map, Glassmorphism UI, and a \"Brain\" (Flowable Engine) that autonomously approves orders based on inventory logic.",
  ],
  featureGroups: [
    {
      group: "Executive Dashboard",
      items: [
        { icon: "trend", title: "Live Stock Ticker", text: "Real-time financial market simulation." },
        { icon: "palette", title: "Glassmorphism UI", text: "Modern, frosted-glass aesthetic with ambient background glows." },
        { icon: "sun", title: "Smart Greetings", text: "Time-aware welcome messages for administrators." },
        { icon: "money", title: "Financial Metrics", text: "Instant visibility into IPO value, Market Cap, and Global Revenue." },
      ],
    },
    {
      group: "Holographic Fleet Manager",
      items: [
        { icon: "globe", title: "Interactive World Map", text: "A stunning, dark-mode map with scanning radar animations." },
        { icon: "radar", title: "Real-Time Tracking", text: "Pulsing \"Sonar\" effects for active vessels." },
        { icon: "ship", title: "Asset Deployment", text: "Register and deploy new ships to the global network instantly." },
      ],
    },
    {
      group: "Smart Inventory & Orders",
      items: [
        { icon: "workflow", title: "Automated Workflows", text: "Visual progress stepper (Placed \u2192 Processing \u2192 Approved) powered by Flowable BPMN." },
        { icon: "calc", title: "Wealth Calculator", text: "Auto-calculates total asset density in the warehouse." },
        { icon: "bell", title: "Intelligent Alerts", text: "Auto-tags items with \"Low Stock\" or \"Reorder Recommended\" badges." },
      ],
    },
    {
      group: "AI Analytics",
      items: [
        { icon: "chart", title: "Business Intelligence", text: "Composed charts combining revenue bars with order trend lines." },
        { icon: "idea", title: "Insight Cards", text: "AI-generated summaries of regional performance and cost distribution." },
      ],
    },
  ],
  workflowTitle: "Order workflow",
  workflowNote: "A visual progress stepper powered by Flowable BPMN. The \"Brain\" (Flowable Engine) autonomously approves orders based on inventory logic.",
  workflow: ["Placed", "Processing", "Approved"],
  roadmap: [
    { phase: "Planned", text: "Integration with IoT Sensors for real-time container temperature monitoring." },
    { phase: "Planned", text: "Blockchain integration for smart contract supplier payments." },
    { phase: "Planned", text: "Mobile App (React Native) for field logistics agents." },
  ],
  stack: [
    { component: "Frontend \u00b7 Framework", tech: "React 18 (Vite)", text: "" },
    { component: "Frontend \u00b7 Styling", tech: "Tailwind CSS", text: "Enterprise Design System" },
    { component: "Frontend \u00b7 Animations", tech: "Framer Motion", text: "Page transitions, Staggered lists" },
    { component: "Frontend \u00b7 Visualization", tech: "Recharts", text: "Data analytics" },
    { component: "Frontend \u00b7 Icons", tech: "Lucide React", text: "Icons" },
    { component: "Frontend \u00b7 Maps", tech: "Custom SVG Interactivity", text: "" },
    { component: "Backend \u00b7 Core", tech: "Java Spring Boot 3", text: "" },
    { component: "Backend \u00b7 Database", tech: "MySQL", text: "Hibernate/JPA" },
    { component: "Backend \u00b7 Automation", tech: "Flowable Workflow Engine", text: "Business Process Automation" },
    { component: "Backend \u00b7 Security", tech: "REST API Architecture", text: "with CORS configuration" },
  ],
  architecture: {
    client: { title: "Client Layer", sub: "React 18 (Vite)", items: ["Executive Dashboard", "Holographic Fleet Manager", "Smart Inventory & Orders", "AI Analytics"] },
    request: "fetch() API calls",
    response: "Data",
    api: { title: "Spring Boot 3", pill: "API + Logic Layers", layers: ["RestControllers (API Layer)", "Coordinators trigger Flowable Processes", "Services (stock deduction, alerts)"] },
    fan: [
      { tag: "Logic Layer", node: "Flowable Workflow Engine", note: "The \"Brain\": autonomously approves orders based on inventory logic", variant: "cloud" },
      { tag: "Data Layer", node: "MySQL", note: "Orders, Inventory, and Fleet", variant: "db" },
    ],
    // The automation flow, following the README's system architecture and feature descriptions.
    pipelines: [
      { name: "Request path", steps: ["Client: React fetches data via fetch() API calls", "API Layer: RestControllers handle the request", "Logic Layer: Coordinators trigger Flowable Processes", "Logic Layer: Services handle business logic", "Data Layer: MySQL stores Orders, Inventory, and Fleet"] },
      { name: "Order approval", steps: ["Placed", "Processing: Flowable applies inventory logic", "Approved"] },
      { name: "Inventory alerts", steps: ["Services handle stock deduction", "Items auto-tagged \"Low Stock\" or \"Reorder Recommended\""] },
    ],
  },
  media: { cover: "/projects/supply-chain-cover.webp", alt: "Global Supply Chain Control Tower: a laptop on a desk showing a glowing world map of shipping routes, in front of a window onto a container ship and port cranes at dusk" },
};
