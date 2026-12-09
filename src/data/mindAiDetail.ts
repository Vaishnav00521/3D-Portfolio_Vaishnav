// Content for the MindAI detail panel. Wording is taken from the author's README.
export const maDetail = {
  title: "MindAI",
  tagline: "Global Mental Health & AI Analytics Platform",
  author: "Authored and Architected by Vaishnav Shah.",
  badges: ["Python", "Django", "React", "PostgreSQL", "Celery"],
  overview: [
    "MindAI is a full-stack, enterprise-grade mental health monitoring and behavioral intervention system. Moving beyond simple mood tracking, it utilizes clinical-grade psychological frameworks (PHQ-9, GAD-7) and machine learning to proactively predict stress, burnout, and emotional trends.",
    "Designed with a dual-sided architecture, it features a calming, gamified \"Zen Garden\" interface for daily users, and a secure, data-dense \"Clinical Chrome\" B2B dashboard for therapists and HR departments.",
  ],
  sidesTitle: "Dual-sided architecture",
  sides: [
    { icon: "leaf", title: "Zen Garden", text: "A calming, gamified interface for daily users." },
    { icon: "steth", title: "Clinical Chrome", text: "A secure, data-dense B2B dashboard for therapists and HR departments." },
  ],
  features: [
    { icon: "brain", title: "AI Mood Prediction Engine", text: "Utilizes XGBoost and Scikit-learn to analyze sleep, productivity, and past survey data to predict future emotional states and flag burnout risks." },
    { icon: "users", title: "Enterprise B2B Therapist Portal", text: "Role-Based Access Control (RBAC) allows clinicians to monitor anonymized patient aggregates, track critical risk alerts, and export compliance-ready reports." },
    { icon: "shield", title: "Zero-Trust Security & Compliance", text: "Engineered for HIPAA/GDPR readiness with JWT authentication, encrypted journal fields, and dynamic cloud vault secret injection." },
    { icon: "game", title: "Gamified Behavioral Interventions", text: "A responsive 3x3 \"Wellness Quests\" matrix that encourages daily micro-habits (mindfulness, hydration, breathing) through tactical UI feedback." },
    { icon: "calendar", title: "52-Week Consistency Matrix", text: "GitHub-style interactive heatmap visualizing a year of emotional data, powered by complex Django aggregation pipelines." },
    { icon: "zap", title: "Asynchronous Processing", text: "Heavy ML inference and data aggregation are offloaded to Celery background workers and Redis to maintain a blazing-fast user experience." },
  ],
  stack: [
    { component: "Backend \u00b7 Framework", tech: "Python, Django, Django REST Framework (DRF)", text: "" },
    { component: "Backend \u00b7 Database", tech: "PostgreSQL", text: "Cloud-ready, UUID primary keys, composite indexing" },
    { component: "Backend \u00b7 Authentication", tech: "SimpleJWT (JSON Web Tokens)", text: "Custom Role-Based User Model" },
    { component: "Backend \u00b7 Machine Learning", tech: "Scikit-learn, Pandas, NLTK", text: "NLTK for sentiment analysis" },
    { component: "Backend \u00b7 Async tasks", tech: "Celery, Redis", text: "" },
    { component: "Frontend \u00b7 Framework", tech: "React.js (Vite)", text: "" },
    { component: "Frontend \u00b7 Styling", tech: "Tailwind CSS", text: "Custom \"Zen Garden\" & \"Clinical Chrome\" themes" },
    { component: "Frontend \u00b7 Visualization", tech: "Chart.js, react-chartjs-2", text: "Custom CSS Grid Heatmaps" },
    { component: "Frontend \u00b7 Routing & state", tech: "React Router DOM, Axios", text: "" },
  ],
  architecture: {
    client: { title: "Web client", sub: "React.js (Vite)", items: ["Zen Garden: Wellness Quests 3x3 matrix", "52-week consistency heatmap (Chart.js, CSS Grid)", "Clinical Chrome: therapist and HR dashboard"] },
    request: "REST via Axios (JWT)",
    response: "JSON",
    backend: { title: "Backend", pill: "Django + DRF", layers: ["SimpleJWT authentication and RBAC", "REST API (Django REST Framework)", "Aggregation pipelines", "Encrypted journal fields"] },
    fan: [
      { tag: "Database", node: "PostgreSQL", note: "UUID primary keys and composite indexing", dir: "down", variant: "db" },
      { tag: "Background", node: "Celery + Redis", note: "Heavy ML inference (XGBoost, Scikit-learn, NLTK) and data aggregation", dir: "down", variant: "cloud" },
      { tag: "Secrets", node: "Cloud vault", note: "Dynamic secret injection", dir: "down", variant: "cloud" },
    ],
    // The automation flows, following the README's features.
    pipelines: [
      { name: "Mood prediction", steps: ["Sleep, productivity and past survey data (PHQ-9, GAD-7)", "Work queued in Redis for a Celery worker", "XGBoost and Scikit-learn analyze the data", "Future emotional state predicted, burnout risk flagged"] },
      { name: "Clinician access", steps: ["Therapist or HR user signs in (SimpleJWT)", "Role-Based Access Control applies", "Anonymized patient aggregates, critical risk alerts and compliance-ready report exports"] },
      { name: "Consistency heatmap", steps: ["Emotional data is logged", "Django aggregation pipelines run", "52-week consistency heatmap renders"] },
      { name: "Privacy", steps: ["Journal entry is saved", "Journal fields are encrypted", "Stored in PostgreSQL"] },
    ],
  },
  media: { cover: "/projects/mind-ai-cover.webp", alt: "A person with glasses resting their chin on their hand and looking thoughtfully upward, seated at a desk in a warmly lit room with a glowing neon brain sign, plants, a laptop and a monitor showing a mountain sunset" },
};
