export type FlowNode = { label: string; desc: string };

export type ProjectDetail = {
  problem: string;
  architecture: FlowNode[];
  // Fill these in later: they are shown on the project page only when present.
  challenges?: string[];
  learned?: string[];
};

export const projectDetails: Record<string, ProjectDetail> = {
  "atm-web3": {
    problem: "Banking apps usually treat traditional money and crypto as two separate worlds. This project explores one ATM that handles both safely, with an AI assistant on top.",
    architecture: [
      { label: "React UI (Vercel)", desc: "User-facing ATM interface deployed on Vercel." },
      { label: "Spring Boot API", desc: "Containerised backend that exposes the ATM operations." },
      { label: "JWT Auth", desc: "Stateless JWT authentication protects every cross-ledger call." },
      { label: "Fiat + Blockchain ledgers", desc: "Two ledgers: one for fiat money and one for Web3 / cryptocurrency transactions." },
      { label: "Lisa (Agentic AI)", desc: "NLP agent that runs financial operations and supports multiple languages." },
    ],
  },
  "mindspark-ai": {
    problem: "Students need fast, personalised help with learning and coding. Slow or costly model calls break the flow.",
    architecture: [
      { label: "Client", desc: "Learner asks a question or requests coding help." },
      { label: "Spring Boot microservices", desc: "Modular Java services handle each tutoring feature." },
      { label: "Model orchestration", desc: "Routes each request to the best model for speed and cost." },
      { label: "Gemini / Groq / Ollama", desc: "Gemini and Groq (LPU) APIs plus local Llama 3 through Ollama." },
    ],
  },
  "qcommerce-insurance": {
    problem: "Delivery riders lose income in extreme weather, and traditional claims are slow and manual.",
    architecture: [
      { label: "OpenWeather + TomTom", desc: "Live weather and logistics data sources." },
      { label: "Spring Boot analysis", desc: "Backend evaluates conditions against policy triggers." },
      { label: "Automated payout", desc: "When a trigger fires, payout starts instantly with no claim." },
      { label: "React alerts", desc: "Riders see coverage alerts and payout notifications live." },
    ],
  },
  "supply-chain": {
    problem: "Goods pass through suppliers, warehouses and customers, and bottlenecks hide without live visibility.",
    architecture: [
      { label: "React dashboard", desc: "Real-time tracking, stock alerts and reports." },
      { label: "Spring Boot REST API", desc: "Manages relations between inventory, orders and suppliers." },
      { label: "Cache", desc: "Speeds up reads for high-frequency data." },
      { label: "SQL database", desc: "Optimised queries over large inventory datasets." },
    ],
  },
  "life-connect": {
    problem: "Blood and organ deliveries are time-critical and need clear logistics tracking.",
    architecture: [
      { label: "Dashboard", desc: "Overview of requests and deliveries." },
      { label: "Inventory + tracking", desc: "Modules for stock and live delivery status." },
      { label: "Analytics", desc: "Reporting page for trends." },
    ],
  },
  "mind-ai": {
    problem: "Mood tracking apps rely on manual check-ins that people stop doing. This one is passive.",
    architecture: [
      { label: "React Native app", desc: "Cross-platform mobile client." },
      { label: "Django REST API", desc: "JWT-secured backend." },
      { label: "ML emotion engine", desc: "Facial emotion recognition and NLP analysis." },
      { label: "PostgreSQL + vault", desc: "Health data storage with cloud vault credentials." },
    ],
  },
};
