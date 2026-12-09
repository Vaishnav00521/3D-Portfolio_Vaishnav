// Content for the PDF resume (public/resume.pdf), built by scripts/build-resume.mjs.
// Self-contained on purpose (no imports) so the build script can load it directly with Node.
//
// Wording and order follow the original resume. The two projects that were replaced on the portfolio are
// replaced here too: Event Management System became Traveloop, and Student Expense Tracker became VAKASA.
// Their bullets come from the same READMEs as the portfolio's detail panels (src/data/traveloopDetail.ts and
// src/data/vakasaDetail.ts). Text between ** ** is printed in bold.

export type ResumeProject = { title: string; subtitle?: string; bullets: string[] };

export const resume = {
  name: "VAISHNAV PANKAJ SHAH",
  role: "JAVA CLOUD DEVELOPER",
  phone: "7387210250",
  email: "vaishnavshah.005@gmail.com",
  linkedin: "https://linkedin.com/in/vaishnav-shah-00521v",
  github: "https://github.com/Vaishnav00521",
  location: "Vadodara, INDIA",

  summary:
    "Highly motivated and results-driven **(CSE)** student with a strong academic foundation and practical experience in Java development. Proficient in **Java** and core **OOP** principles, with foundational knowledge of the **Spring Boot** framework and **RESTful API** development demonstrated through academic and personal projects. Actively specializing in cloud technologies, including exposure to **AWS/Azure services (EC2, S3, Docker)**. Eager to secure a challenging role/internship as a Java Cloud Developer to contribute hands-on skills in scalable, cloud-native application development within an Agile environment. Proven ability to translate complex requirements into functional software through hands-on project experience.",

  skills: [
    ["Core Languages", "Java (Core, J2EE), SQL, Python, JavaScript, HTML5, CSS3"],
    ["Frameworks", "Spring Boot, Spring MVC, Spring Security, Hibernate"],
    ["Web Services", "RESTful APIs, SOAP, Microservices, JSON, XML, Web3 (Blockchain)"],
    ["Databases", "MySQL, PostgreSQL, Oracle, MongoDB, Supabase, Firebase"],
    ["Cloud Technologies", "Microsoft Azure Cloud, Oracle Cloud Infrastructure (OCI)"],
    ["Data Science & AI", "Natural Language Processing (NLP), Data Analysis, Generative AI + Machine Learning"],
    ["Microsoft Azure Cloud services", "Compute & Containers (IaaS, PaaS, SaaS, AKS), Storage, Identity, Security, Governance"],
    ["Developer Tools", "GitHub, Maven, Gradle, Docker, Microsoft Power Platform Fundamentals, Ansible"],
    ["Soft Skills", "Problem-Solving, Communication, Leadership, Decision-Making, Agile Methodologies"],
  ] as [string, string][],

  projects: [
    {
      title: "Life Connect -",
      subtitle: "Blood and Organ Delivery Management System",
      bullets: [
        "Developed a comprehensive, responsive front-end application to manage the logistics of blood and organ delivery.",
        "Tailwind CSS to create a clean, scalable, and fully responsive user interface.",
        "Key features including a dynamic dashboard, inventory and delivery tracking modules, a new request creation system, and a reporting/analytics page.",
        "Engineered a modular and well-structured codebase with distinct components and functionality, ensuring maintainability and ease of future development.",
      ],
    },
    {
      title: "ATM Simulation System with Web3 Security -",
      bullets: [
        "**Description:** A comprehensive Web3 ATM simulation system featuring a secure dual-ledger architecture to process and manage both fiat and cryptocurrency transactions.",
        "**Tech Stack:** Java, Spring Boot, Blockchain (Web3), Agentic AI (NLP), JWT, Docker, Vercel.",
        "Integrated \"Lisa,\" an advanced Agentic AI utilizing Natural Language Processing (NLP) to execute complex financial operations and provide multi-lingual user support.",
        "Secured the cloud-native backend infrastructure using stateless JWT authentication for safe cross-ledger interactions.",
        "Containerized the entire application ecosystem using Docker and deployed the user interface via Vercel to create a highly available, production-ready environment.",
      ],
    },
    {
      title: "Supply Chain Management System -",
      bullets: [
        "Developed a robust, large-scale enterprise solution to streamline end-to-end logistics and inventory tracking. The system optimizes the flow of goods from suppliers to customers, reducing operational bottlenecks through real-time data visualization.",
        "Scalable Architecture: Built a RESTful API using Spring Boot to manage complex data relations between inventory, orders, and suppliers.",
        "Dynamic UI: Created a responsive dashboard in React featuring real-time tracking, automated stock alerts, and interactive reporting modules.",
        "Performance: Implemented optimized SQL queries and caching to handle high-frequency transaction data and large inventory datasets.",
      ],
    },
    {
      // Replaces: Event Management System
      title: "Traveloop -",
      subtitle: "Travel Planning and Itinerary Management Platform",
      bullets: [
        "**Tech Stack:** Next.js 16, React 19, Vanilla CSS, Leaflet (react-leaflet), Lucide React",
        "Developed a modern travel planning platform with a dark glassmorphism interface that brings **14 planning tools** (dashboard, itinerary builder, budget and expenses, packing checklist, explore and community) into one dashboard.",
        "**Interactive Trip Mapping:** Built a map engine with four switchable tile modes (Standard, Dark Matter, Satellite, Terrain), animated dashed routes with real-time distances in km, custom numbered SVG markers, an auto \"Fit Bounds\" tool and a fullscreen toggle.",
        "**Responsive Architecture:** Engineered a fluid layout with a mobile drawer, a persistent bottom tab bar and CSS clamp() and media-query grids that collapse from multi-column to single-column views.",
      ],
    },
    {
      title: "Q-Commerce Parametric Insurance Platform -",
      bullets: [
        "**Tech Stack:** Java, Spring Boot, React, Cloud Databases, OpenWeather API, TomTom API",
        "Architected a decentralized, full-stack platform to trigger instant, automated insurance payouts for delivery riders during extreme weather, eliminating manual claims.",
        "Engineered a scalable Spring Boot backend to analyze real-time environmental and logistics data, integrated with a React frontend for live coverage alerts and payout notifications.",
      ],
    },
    {
      title: "Mindspark AI -",
      subtitle: "A LLM based AI-powered educational platform",
      bullets: [
        "**Tech Stack:** Java, Spring Boot, Google Gemini API, Groq API (LPU), Ollama LLM3 RESTful APIs",
        "Engineered a modular Java microservice backend for an AI-powered educational platform, delivering highly personalized tutoring and coding assistance with ultra-low latency.",
        "Integrated Gemini and Groq APIs, leveraging Groq's LPU technology to optimize model orchestration, accelerate inference speeds, and significantly reduce backend costs.",
      ],
    },
    {
      // Replaces: Student Expense Tracker
      title: "VAKASA -",
      subtitle: "Personalized Vehicle AI: Offline-First Predictive Maintenance",
      bullets: [
        "**Tech Stack:** Python (NumPy, Pandas, Scikit-learn), ONNX, TensorFlow Lite, React + Vite, AWS IoT Core",
        "Designed an offline-first Edge AI platform that processes OBD-II vehicle telemetry on the device, giving real-time fault detection and safety alerts in under 100 ms with full functionality even with no internet connection.",
        "Trained lightweight anomaly-detection and fault-classification models, quantized and converted to ONNX and TFLite to run on low-cost single-board computers (Raspberry Pi, NVIDIA Jetson Nano).",
        "Predicted component anomalies such as alternator degradation before failure, added a CyberShield module that watches the CAN bus for anomalous activity, and built a React/Vite dashboard with interactive 3D vehicle models and health gauges for both ICE and EV metrics.",
        "Synced lightweight sensor logs and fault reports to AWS IoT Core only when connectivity was available, reducing data costs by up to 90%.",
      ],
    },
    {
      title: "Mind AI - Mood Tracker Platform",
      bullets: [
        "**Description:** A frictionless, highly scalable mental health platform utilizing real-time facial emotion recognition and NLP analysis for passive mood tracking and AI-driven behavioral interventions.",
        "**Tech Stack:** Django REST Framework, React Native, PostgreSQL, Machine Learning (Facial Emotion Recognition), NLP, JWT, Docker.",
        "Engineered a robust cloud-native backend using Django and PostgreSQL, seamlessly integrated with a cross-platform React Native mobile application.",
        "Implemented real-time emotion detection algorithms to passively track user mood, delivering personalized, gamified interventions to boost user engagement.",
        "Enforced industry-standard data privacy and security measures, incorporating secure JWT authentication and advanced cloud vault credential management to protect sensitive health data.",
      ],
    },
  ] as ResumeProject[],

  certifications: [
    "Microsoft Azure Associate Certification (AZ-104) | Microsoft",
    "Microsoft Azure AI Fundamentals (AI-900) | Microsoft",
    "Microsoft Data Fundamentals (DP-900) | Microsoft",
    "Microsoft Security, Compliance and Identity Fundamentals (SC-900) | Microsoft",
    "Microsoft Power Platform Fundamentals (PL-900) | Microsoft",
    "Oracle Cloud Infrastructure 2025 Certified Foundations Associate | Oracle",
    "Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate | Oracle",
    "Oracle Data Platform 2025 Certified Foundations Associate | Oracle",
    "Oracle Cloud Infrastructure 2025 Certified DevOps Professional | Oracle",
    "Oracle Cloud Infrastructure 2025 Certified Generative AI Professional | Oracle",
    "Full Stack Web Development Certification | Udemy",
    "Full Stack Java Development Certification : Java + JSP + Spring Boot + JS + React | Udemy",
  ],

  education: {
    degree: "Bachelor of Technology in Computer Science (Specialization in Microsoft)",
    school: "Parul University, Vadodara, Gujarat",
    graduation: "Expected Graduation: May 2027",
  },
};
