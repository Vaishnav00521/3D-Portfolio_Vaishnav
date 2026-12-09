// Content for the Q-Commerce parametric insurance detail panel. Wording is taken from the author's README.
export const qcDetail = {
  title: "CodeofDuty: Parametric Income Protection for Q-Commerce Workers",
  tagline: "Guidewire DEVTrails 2026: Unicorn Chase \u2014 Phase 2 Final Submission",
  byline: "Built with determination by Team CodeofDuty for Guidewire DEVTrails 2026.",
  badges: ["Azure", "Java 17", "Spring Boot", "React + Vite", "Tailwind CSS", "Python"],
  overview: [
    "In the hyper-competitive world of quick commerce (10-minute deliveries), gig economy workers are the backbone. Yet, when severe weather strikes, political unrest halts traffic, or massive gridlocks occur, these riders face immediate, uncontrollable income loss\u2014often dropping by 20-30% on disrupted days.",
    "CodeofDuty introduces an enterprise-grade, fully automated parametric insurance platform designed explicitly to protect the earnings of Q-Commerce Delivery Partners. By leveraging real-time environmental and social data triggers, we eliminate the traditional claims process entirely. When a disruption breaches a predefined threshold, the payout is triggered automatically.",
  ],
  scope: {
    title: "Coverage scope",
    covered: { lead: "We cover", strong: "loss of income only", rest: "caused by external disruptions." },
    excluded: { lead: "We strictly", strong: "exclude", rest: "coverage for health, life, personal accidents, or vehicle repair and maintenance." },
  },
  persona: {
    title: "The target persona",
    text: "Meet Rahul, a 24-year-old delivery partner for a leading Q-Commerce platform (e.g., Zepto, Blinkit). Rahul relies on completing 20-30 orders a day to support his family. When a sudden monsoon floods the city streets or a localized strike imposes roadblocks, Rahul is forced to stop working. He doesn\u2019t just lose time; he loses wages. He cannot afford complex deductibles, nor does he have the time to file lengthy loss-of-income claims. He needs financial resilience that works as fast as he does.",
  },
  featureGroups: [
    {
      group: "Phase 2 highlights",
      items: [
        { icon: "split", title: "Split-Screen Reality UI", text: "A high-fidelity, dual-view interface. On the left, the \"Admin Simulator\" injects live environmental data. On the right, the exact mobile app interface (RiderShield) that the delivery partner sees in their pocket, updating in real-time." },
        { icon: "storm", title: "Multi-Variate Trigger Hub", text: "Expanded beyond just weather. The engine now actively simulates and processes parameters for Heavy Rainfall (>30mm), Extreme Heat (>42\u00b0C), AQI Hazards (>300), and Traffic Gridlock (<5km/h) mapped to the Vadodara city zone." },
        { icon: "pin", title: "GPS Fraud Guardian", text: "Implemented active telemetry validation. If a claim is triggered but the rider\u2019s phone pings outside the verified \"Impact Zone,\" the system instantly blocks the payout, proving enterprise-grade security." },
        { icon: "chart", title: "Actuarial Risk Pool Visualizer", text: "A live financial dashboard that dynamically deducts payouts from the global risk pool and recalculates the following week\u2019s premium to ensure business sustainability." },
        { icon: "palette", title: "Future Tech Aesthetic", text: "Rebuilt the entire frontend using a stunning \"Neurolink\" live-wallpaper aesthetic, featuring glassmorphism layering, glowing holographic radar rings, and dynamic data-node tracking." },
      ],
    },
    {
      group: "Core capabilities",
      items: [
        { icon: "calendar", title: "Dynamic Weekly Pricing", text: "The financial model and premium calculation are structured strictly on a Weekly basis, adapting dynamically to predicted local disruption risks using AI and predictive modeling." },
        { icon: "touch", title: "Zero-Touch Claims", text: "No forms, no adjusters, no delays. Payouts are entirely trigger-based (parametric). If the data verifies the event, the payout is processed instantly." },
        { icon: "shield", title: "Intelligent Fraud Detection", text: "Integrates GPS validation to ensure the worker was actively situated in the disrupted zone during the event, mitigating risk and preserving capital." },
      ],
    },
  ],
  workflowTitle: "Parametric trigger workflow",
  workflow: [
    "Environmental/Social Event Occurs: Severe waterlogging or a major protest disrupts specific city zones (e.g., Vadodara).",
    "Real-Time Polling: An Azure Function continuously polls the OpenWeatherMap API (environmental triggers) and TomTom Traffic API / Groq NLP (social disruption models).",
    "Threshold Breach Evaluation: The system detects that the disruption index exceeds the parametric contract limits for the affected geofence.",
    "Trigger Generation: The Azure Function signals the core Spring Boot Backend via real-time webhooks.",
    "Worker Validation & Disbursement: The backend verifies the rider\u2019s GPS ping and initiates an automated, simulated instant payout via Razorpay Test Mode.",
  ],
  roadmap: [
    { phase: "Phase 1", text: "Idea Document Completed (Financial model & risk assessment)." },
    { phase: "Phase 1", text: "Workflow Architecture Defined." },
    { phase: "Phase 2", text: "Live Spring Boot REST API deployed and routing claims." },
    { phase: "Phase 2", text: "Multi-Variate Parametric Service established." },
    { phase: "Phase 2", text: "Fraud Guardian (GPS Telemetry) logic implemented." },
    { phase: "Phase 2", text: "High-fidelity, split-screen React frontend built and deployed to Vercel." },
  ],
  stack: [
    { component: "Frontend", tech: "React.js & Vite", text: "Provides lightning-fast HMR and an optimized build process for our frontend dashboard." },
    { component: "Frontend", tech: "Tailwind CSS", text: "Powers the responsive Insurtech UI, utilizing advanced glassmorphism and animated backgrounds." },
    { component: "Mobile", tech: "React Native (Simulated via Mobile Web Container)", text: "Delivers a lightweight, performant Mobile Worker App (RiderShield) for our delivery partners." },
    { component: "Backend", tech: "Java 17 & Spring Boot", text: "The robust, enterprise-ready engine driving our core business logic, threshold evaluation, and transaction management." },
    { component: "Backend", tech: "Maven", text: "Handles dependency management and build automation." },
    { component: "Backend", tech: "Spring Security", text: "Secures all REST APIs with JWT-based authentication." },
    { component: "Backend", tech: "Hibernate ORM", text: "Manages seamless, structured interactions with our relational data layer." },
    { component: "Cloud", tech: "Azure App Service", text: "Highly scalable hosting for our Spring Boot backend and React dashboards." },
    { component: "Cloud", tech: "Azure Functions", text: "Serverless event-driven architecture polling real-time APIs for parametric triggers constraint-free." },
    { component: "Cloud", tech: "Azure SQL", text: "A secure, fully managed relational database storing policies, worker profiles, and trigger logs." },
    { component: "AI / ML", tech: "Python & Scikit-Learn", text: "Drives our Predictive Dynamic Weekly Pricing models." },
    { component: "AI / ML", tech: "Groq API / NLP", text: "Powers real-time social disruption analysis." },
    { component: "APIs", tech: "OpenWeatherMap & TomTom APIs", text: "Provides granular, real-time climate and traffic telemetry." },
  ],
  architecture: {
    frontend: { title: "Frontend", sub: "React + Vite", items: ["Admin Simulator (live data injection)", "RiderShield rider app (mobile web container)", "Risk pool dashboard"] },
    backend: { title: "Backend", pill: "Java 17 + Spring Boot", layers: ["REST API (Spring Security, JWT)", "Multi-Variate Parametric Service", "GPS Fraud Guardian", "Hibernate ORM"] },
    request: "Requests with JWT",
    response: "Live updates",
    fan: [
      { tag: "Azure", node: "Azure SQL", note: "Policies, worker profiles, trigger logs", dir: "down", variant: "azure" },
      { tag: "Azure", node: "Azure Functions", note: "Polls weather, traffic and social-disruption data, then signals the backend via webhooks", dir: "up", variant: "azure" },
      { tag: "External", node: "Razorpay Test Mode", note: "Simulated instant payout", dir: "down", variant: "cloud" },
    ],
    // The automation flow. Order follows the "Parametric trigger workflow" plus the risk-pool recalculation described under Phase 2.
    pipelines: [
      {
        name: "Detection",
        steps: [
          "Disruption event in a city zone",
          "Azure Function polls OpenWeatherMap, TomTom Traffic and Groq NLP",
          "Disruption index breaches the geofence threshold",
          "Webhook signals the Spring Boot backend",
        ],
      },
      {
        name: "Validation and payout",
        steps: ["Backend verifies the rider\u2019s GPS ping"],
        outcomes: [
          { label: "Inside the Impact Zone", text: "Simulated instant payout (Razorpay Test Mode)", ok: true },
          { label: "Outside the Impact Zone", text: "Payout blocked", ok: false },
        ],
      },
      { name: "Risk pool", steps: ["Payout is deducted from the global risk pool", "Following week\u2019s premium is recalculated"] },
    ],
  },
  media: { cover: "/projects/qcommerce-insurance-cover.webp", alt: "Parametric Income Protection for Q-Commerce Workers: a delivery rider in the rain, weather and traffic trigger icons, a protective shield with an umbrella and rupee symbol, and a phone showing a credited payout" },
};
