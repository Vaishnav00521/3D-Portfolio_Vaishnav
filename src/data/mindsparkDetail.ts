// Content for the Mindspark AI detail panel. Wording is taken from the author's README and cover artwork.
export const mindsparkDetail = {
  title: "Mindspark AI",
  tagline: "The Next-Gen Neural Knowledge Workspace",
  author: "Vaishnav Shah",
  badges: ["Java", "Spring Boot", "PostgreSQL", "Groq", "Docker"],
  overview: [
    "Mindspark AI is an advanced RAG (Retrieval-Augmented Generation) system that transforms static PDF documents into interactive, neural conversations. Built with a Deep Aurora dark aesthetic, it fuses local privacy (ONNX embeddings) with hyper-fast cloud inference (Groq Llama-3).",
    "Mindspark AI isn't just a chatbot; it's a semantic analysis engine. By leveraging Vector Embeddings (pgvector) and Spring AI, it understands the context of your documents, not just keywords. It natively supports Hindi, English, and Hinglish, making it the ultimate study and professional companion.",
  ],
  featureGroups: [
    {
      group: "\u201cDeep Aurora\u201d Interface",
      items: [
        { icon: "palette", title: "Glassmorphism Design", text: "A stunning, responsive UI built with fluid clamp-based layouts." },
        { icon: "activity", title: "Neural Animations", text: "Pulse loaders, typewriter effects, and dynamic gradients." },
        { icon: "monitor", title: "Adaptive Layout", text: "Fits perfectly on Ultra-wide monitors, Laptops, and Tablets." },
      ],
    },
    {
      group: "Cognitive Capabilities",
      items: [
        { icon: "brain", title: "Neural Search (RAG)", text: "Uses ONNX MiniLM-L6-v2 (running locally) to vectorize PDFs for 100% private, free embedding generation." },
        { icon: "zap", title: "Hyper-Fast Inference", text: "Powered by Groq Cloud (Llama-3-70B) for millisecond-latency responses." },
        { icon: "languages", title: "Polyglot NLP", text: "Ask in Hindi (\"Iska summary batao\") and get accurate responses in the same language." },
      ],
    },
    {
      group: "Interactive Tools",
      items: [
        { icon: "mic", title: "Voice Command", text: "Native Speech-to-Text integration for hands-free querying." },
        { icon: "timer", title: "Session Management", text: "Live session timer and chat export (.txt) functionality." },
        { icon: "context", title: "Smart Context", text: "Auto-remembers the uploaded document context for follow-up questions." },
      ],
    },
  ],
  howItWorks: [
    "Upload PDF Document",
    "Create Vector Embeddings (ONNX - Local & Private)",
    "Store in PostgreSQL (pgvector)",
    "Ask Questions (RAG)",
    "Get Instant, Contextual Answers (Groq Llama-3)",
  ],
  why: ["Private & Secure Embeddings", "Context-Aware Answers", "Multi-Language Support", "Fast, Scalable & Free to Use"],
  stack: [
    { component: "Backend Core", tech: "Java 21 + Spring Boot 3.4", text: "Robust, high-performance REST API." },
    { component: "AI Framework", tech: "Spring AI (0.8.1/1.0 M6)", text: "Unified AI interaction layer." },
    { component: "Vector DB", tech: "PostgreSQL + pgvector", text: "High-dimensional vector storage (384-dim)." },
    { component: "LLM Engine", tech: "Groq API (Llama-3-70B)", text: "The inference engine (Chat)." },
    { component: "Embeddings", tech: "ONNX Runtime (Java)", text: "Free & Private local vectorization." },
    { component: "Frontend", tech: "HTML5, CSS3, Vanilla JS", text: "No-framework, lightweight \"Deep Aurora\" UI." },
    { component: "Container", tech: "Docker Compose", text: "Instant database orchestration." },
  ],
  architecture: {
    frontend: { title: "Frontend", sub: "HTML5, CSS3, Vanilla JS", items: ["Deep Aurora UI", "Voice Command (Speech-to-Text)", "Session timer and chat export (.txt)"] },
    backend: { title: "Backend", pill: "Java 21 + Spring Boot 3.4", layers: ["REST API", "Spring AI", "ONNX Runtime (local embeddings)"] },
    database: { compose: "Docker Compose", node: "PostgreSQL + pgvector (384-dim)" },
    cloud: { label: "External", node: "Groq API (Llama-3-70B)" },
    request: "PDF + questions",
    response: "Answers",
    // The automation flow. Order follows the "How It Works" steps; retrieval is the RAG step between question and answer.
    pipelines: [
      { name: "Ingestion", steps: ["Upload PDF", "ONNX embeddings (local & private)", "Store in pgvector"] },
      { name: "Query", steps: ["Ask a question (RAG)", "Retrieve context from pgvector", "Groq Llama-3-70B", "Contextual answer"] },
    ],
  },
  media: { cover: "/projects/mindspark-ai-cover.webp", alt: "Mindspark AI, the next-gen neural knowledge workspace: chat with your documents, RAG powered, private and secure, hyper-fast AI and multi-language, shown on a laptop" },
};
