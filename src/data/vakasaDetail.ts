// Content for the VAKASA detail panel. Wording is taken from the author's README.
export const vkDetail = {
  title: "VAKASA",
  tagline: "Personalized Vehicle AI",
  subline: "Offline-First, Edge AI-Powered Vehicle Telemetry & Predictive Maintenance",
  closing: "Built with love for the future of intelligent driving.",
  badges: ["Python", "ONNX", "TensorFlow Lite", "React + Vite", "AWS IoT Core"],
  overview: [
    "VAKASA is a state-of-the-art Personalized Vehicle AI designed to transform vehicle ownership and maintenance from a reactive, costly stressor into a predictable, seamlessly managed experience.",
    "Traditional vehicle diagnostics rely on latency-heavy cloud servers and expensive proprietary telematics hardware. VAKASA flips this model. By utilizing powerful Edge AI, VAKASA processes OBD-II sensor telemetry entirely on the device (within the vehicle cabin). This ensures real-time fault detection, instantaneous safety alerts (< 100ms), and 100% functionality even in deep rural areas with zero internet connectivity.",
    "Whether you drive a traditional ICE vehicle (like a Tata Harrier) or an electric vehicle (like a Tata Nexon EV), VAKASA serves as an intelligent, hyper-modern, and privacy-first companion.",
  ],
  features: [
    { icon: "cpu", title: "On-Device Edge AI Intelligence", text: "Runs highly optimized ONNX and TensorFlow Lite models directly on embedded hardware for zero-latency inference. No cloud connection required for core safety features." },
    { icon: "car", title: "Stunning Interactive UI", text: "A premium, React/Vite-powered local dashboard featuring photorealistic 360\u00b0 interactive 3D vehicle models and real-time health gauges." },
    { icon: "battery", title: "Comprehensive Diagnostics", text: "Supports both ICE metrics (engine RPM, oil life, coolant temp) and EV-specific metrics (battery cell temps, state of charge, range degradation)." },
    { icon: "shield", title: "CyberShield Integration", text: "Dedicated modules for automotive cybersecurity, actively monitoring for anomalous network activity on the vehicle\u2019s CAN bus." },
    { icon: "cloud", title: "Asynchronous Cloud Sync", text: "Automatically securely offloads lightweight historical sensor logs, predictive insights, and fault reports to AWS IoT Core only when cellular connectivity is established, reducing data costs by up to 90%." },
    { icon: "alert", title: "Instantaneous Alerting", text: "Predicts component anomalies (e.g., alternator degradation, abnormal thermal patterns) before a catastrophic failure occurs." },
  ],
  philosophyTitle: "Offline-first architecture",
  philosophy: "VAKASA is built on an Offline-First philosophy.",
  stages: [
    "Data Ingestion & Preprocessing: We interface directly with the vehicle\u2019s onboard diagnostics via OBD-II protocols. The ingestion pipeline, built in Python, utilizes NumPy and Pandas for rigorous, real-time data cleaning, missing-value management (via offline queues), and feature extraction on the edge device.",
    "Edge AI & Machine Learning: We train lightweight machine learning models using Scikit-learn for anomaly detection and fault classification. These models are quantized and converted to ONNX and TFLite formats to run seamlessly on resource-constrained hardware.",
    "Embedded Hardware Layer: VAKASA is optimized for low-cost, off-the-shelf single-board computers (like the Raspberry Pi or NVIDIA Jetson Nano), ensuring it remains an accessible upgrade for everyday car owners.",
    "Local UI & Alerting: The immediate safety feedback loop operates entirely within the vehicle via a local web dashboard. When cellular connectivity is restored, the system dispatches SMS or push notifications.",
    "Cloud Extension: AWS IoT Core acts as an asynchronous sync mechanism for long-term fleet management, aggregate health reporting, and predictive analytics.",
  ],
  impactTitle: "Projected impact & key benefits",
  impactNote: "Because VAKASA relies on localized, offline-first processing, we project the following quantifiable impacts:",
  impact: [
    { value: "30% to 40%", title: "Reduction in Unplanned Downtime", text: "By predicting anomalies before complete failure, owners can schedule proactive maintenance, ensuring safer road trips and daily commutes." },
    { value: "< 100ms", title: "Near-Zero Latency Alerts", text: "Processing telemetry on the edge triggers instantaneous driver alerts, critical for preventing accidents caused by sudden mechanical failures." },
    { value: "Up to 90%", title: "Reduction in Cellular Data Costs", text: "Processing 100% of raw data locally and transmitting only lightweight summaries drastically reduces bandwidth reliance and protects user privacy." },
    { value: "20% to 30%", title: "Decrease in Maintenance Expenditures", text: "Catching issues at the \"early anomaly\" stage avoids exponentially more expensive roadside repairs and catastrophic component replacements." },
  ],
  stack: [
    { component: "Edge & AI", tech: "Python 3.x", text: "Core ingestion and ML pipeline." },
    { component: "Edge & AI", tech: "Scikit-Learn / TensorFlow", text: "Model training and evaluation." },
    { component: "Edge & AI", tech: "ONNX / TensorFlow Lite", text: "High-performance, quantized model inference on edge devices." },
    { component: "Edge & AI", tech: "Pandas & NumPy", text: "Edge data preprocessing and feature engineering." },
    { component: "Edge & AI", tech: "OBD-II Protocols", text: "Real-time sensor telemetry extraction." },
    { component: "Local UI", tech: "React.js & Vite", text: "Hyper-fast, modern frontend framework." },
    { component: "Local UI", tech: "Custom CSS3", text: "Premium, automotive-studio-style dark mode styling, glassmorphism, and responsive design." },
    { component: "Local UI", tech: "CarView360", text: "Custom-built, interactive 360\u00b0 vehicle viewer component for photorealistic car rendering." },
    { component: "Cloud", tech: "AWS IoT Core", text: "Secure, asynchronous cloud synchronization for historical logs." },
    { component: "Cloud", tech: "Flask / FastAPI", text: "Lightweight local API serving the dashboard." },
  ],
  architecture: {
    dashboard: { title: "Dashboard", sub: "React + Vite", items: ["Real-time health gauges", "CarView360 interactive 360\u00b0 vehicle", "ICE and EV diagnostics", "Instant safety alerts"] },
    request: "Local API requests",
    response: "Telemetry and alerts",
    edge: { title: "Edge device", pill: "Python 3.x", layers: ["OBD-II ingestion", "Cleaning and feature extraction (NumPy, Pandas)", "ONNX / TFLite anomaly detection and fault classification", "Local API (Flask / FastAPI)"] },
    fan: [
      { tag: "Vehicle", node: "OBD-II protocols", note: "Sensor telemetry from onboard diagnostics; CAN bus monitored by CyberShield", dir: "up", variant: "db" },
      { tag: "Cloud", node: "AWS IoT Core", note: "Lightweight logs, insights and fault reports, only when cellular connectivity is established", dir: "down", variant: "cloud" },
      { tag: "Messaging", node: "SMS or push", note: "Sent when cellular connectivity is restored", dir: "down", variant: "cloud" },
    ],
    // The automation flows, following the README's architecture and features.
    pipelines: [
      { name: "Real-time safety loop (offline)", steps: ["OBD-II sensor telemetry", "On-device cleaning and feature extraction", "Edge model inference (ONNX / TFLite)", "Alert on the local dashboard in under 100ms"] },
      {
        name: "Anomaly detection",
        steps: ["Sensor features reach the model"],
        outcomes: [
          { label: "Normal", text: "Health gauges keep updating", ok: true },
          { label: "Anomaly", text: "Predicted before a catastrophic failure, driver alerted instantly", ok: false },
        ],
      },
      {
        name: "Connectivity sync",
        steps: ["Cellular connectivity check"],
        outcomes: [
          { label: "Connected", text: "Lightweight summaries sync to AWS IoT Core; SMS or push notifications sent", ok: true },
          { label: "No internet", text: "100% of functionality continues on the device; data waits in offline queues", ok: false },
        ],
      },
      { name: "Model pipeline", steps: ["Train lightweight models with Scikit-learn", "Quantize and convert to ONNX and TFLite", "Run on a Raspberry Pi or NVIDIA Jetson Nano"] },
    ],
  },
  media: { cover: "/projects/vakasa-cover.webp", alt: "VAKASA, Personalized Vehicle AI: a laptop showing a vehicle health dashboard with a 96 percent health score, beside an OBD-II adapter and a black SUV in a showroom with Edge AI, Predictive Maintenance, CyberShield and Offline-First highlights" },
};
