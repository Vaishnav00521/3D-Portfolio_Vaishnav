export type Cert = { name: string; issuer: "Microsoft" | "Oracle" | "Udemy"; highlight?: boolean };

export const certifications: Cert[] = [
  { name: "Azure Administrator Associate (AZ-104)", issuer: "Microsoft", highlight: true },
  { name: "Azure AI Fundamentals (AI-900)", issuer: "Microsoft" },
  { name: "Data Fundamentals (DP-900)", issuer: "Microsoft" },
  { name: "Security, Compliance and Identity Fundamentals (SC-900)", issuer: "Microsoft" },
  { name: "Power Platform Fundamentals (PL-900)", issuer: "Microsoft" },
  { name: "OCI 2025 Certified DevOps Professional", issuer: "Oracle", highlight: true },
  { name: "OCI 2025 Certified Generative AI Professional", issuer: "Oracle", highlight: true },
  { name: "OCI 2025 Certified Foundations Associate", issuer: "Oracle" },
  { name: "OCI 2025 Certified AI Foundations Associate", issuer: "Oracle" },
  { name: "Oracle Data Platform 2025 Certified Foundations Associate", issuer: "Oracle" },
  { name: "Full Stack Web Development", issuer: "Udemy" },
  { name: "Full Stack Java Development (Java, JSP, Spring Boot, JS, React)", issuer: "Udemy" },
];
