// Content for the ATM project detail panel. Wording is supplied by the author; do not embellish.
export const atmDetail = {
  title: "Global ATM Blockchain & Agentic AI System",
  overview:
    "A full-stack Web3 ATM platform featuring Lisa, a multilingual agentic AI that carries out secure financial transactions from natural language commands. Built with a Spring Boot backend, a React and Vite frontend, and a Dockerised backend and database.",
  author: "Vaishnav Shah",
  features: [
    { icon: "bot", title: "Agentic AI Router (Lisa)", text: "Processes commands such as \"Transfer 500 USDC\" and securely updates the database ledger in real time" },
    { icon: "languages", title: "Multilingual", text: "Understands and replies in English, Hindi, Marathi and Gujarati" },
    { icon: "shield", title: "Security", text: "Spring Security with stateless JWT authentication for API endpoints and user sessions" },
    { icon: "layers", title: "Dual Ledger", text: "Tracks fiat reserves (USD) and crypto vaults (ETH, USDC)" },
    { icon: "container", title: "Containerised", text: "Docker and Docker Compose for the Java service and MySQL" },
    { icon: "monitor", title: "Modern UI", text: "Responsive React interface with Framer Motion and Tailwind CSS" },
  ],
  lisaSteps: [
    "The user types or speaks a command",
    "The request is sent with the user's JWT",
    "AiController passes it to LisaAgentService",
    "The service reads the intent, checks balances and risk rules such as insufficient funds, updates MySQL and replies in the user's language",
  ],
  stack: [
    { group: "Backend", items: ["Java 21", "Spring Boot 3.5", "Spring Security", "Spring Data JPA", "Hibernate", "JWT (jjwt)", "MySQL 8.0"] },
    { group: "Frontend", items: ["React", "Vite", "Tailwind CSS", "Framer Motion", "Lucide React", "Axios"] },
    { group: "DevOps", items: ["Docker", "Docker BuildKit", "Docker Compose", "Maven"] },
  ],
  // Names come straight from the author's architecture notes. Order follows the request path described in "How Lisa works".
  architecture: {
    frontend: { pages: ["Dashboard", "Wallet", "Contracts"], components: ["LisaAI", "Sidebar"], client: "Axios token interceptors" },
    backend: { layers: ["Security filters", "Controllers", "Services", "Models"], image: "Dockerfile", database: "MySQL", compose: "Docker Compose for MySQL and the backend" },
    request: "Request with JWT",
    response: "Response",
  },
  media: {
    video: "/projects/atm-blockchain-animation.mp4",
    poster: "/projects/atm-blockchain-emerald.webp",
    alt: "Animation of the Global ATM Blockchain and Agentic AI System",
  },
};
