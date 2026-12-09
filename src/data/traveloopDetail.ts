// Content for the Traveloop detail panel. Wording is taken from the author's README.
export const tlDetail = {
  title: "Traveloop",
  tagline: "Plan Your Journey",
  badges: ["Next.js 16", "React 19", "Vanilla CSS", "Leaflet", "Lucide React"],
  overview: [
    "Traveloop is a modern, comprehensive travel planning and itinerary management platform. Built with a stunning dark-themed \"glassmorphism\" aesthetic, the application provides an end-to-end suite of tools designed to help users craft, visualize, and manage their perfect journeys.",
    "This project was engineered to deliver a highly polished, production-ready frontend experience with fluid responsiveness across all devices and advanced interactive mapping capabilities.",
  ],
  featureGroups: [
    {
      group: "Advanced Interactive Trip Mapping",
      intro: "A high-end geographic visualization engine powered by react-leaflet.",
      items: [
        { icon: "layers", title: "Multi-Mode Rendering", text: "Instantly switch between 4 custom map tiles: Standard, Dark Matter (Theme Default), Satellite, and Terrain." },
        { icon: "route", title: "Intelligent Routing", text: "Features animated, dashed polyline routes connecting trip stops, complete with real-time distance calculations (in km) between destinations." },
        { icon: "pin", title: "Custom Visualization", text: "Replaces default map pins with dynamic, numbered, color-coded SVG markers that match the application\u2019s design system." },
        { icon: "fit", title: "Viewport Management", text: "Includes an auto \"Fit Bounds\" tool to perfectly frame your entire itinerary, alongside a fullscreen toggle." },
      ],
    },
    {
      group: "Fluid Responsive Architecture",
      intro: "The platform was built from the ground up to be seamless across desktop, tablet, and mobile displays.",
      items: [
        { icon: "phone", title: "Mobile-First Navigation", text: "Features a sticky top header with a hamburger menu, an off-canvas slide-out sidebar drawer, and a persistent bottom tab bar for smartphone users." },
        { icon: "grid", title: "Dynamic Grid Collapsing", text: "Complex interfaces like the Dashboard, Budget Planner, and Explore views fluidly transition from multi-column grids down to single-column stacked layouts utilizing modern CSS clamp() and media query techniques." },
      ],
    },
    {
      group: "Comprehensive Travel Modules",
      intro: "Traveloop consolidates 14 distinct travel planning tools into one cohesive dashboard:",
      items: [
        { icon: "dash", title: "Dashboard", text: "A central hub showing upcoming trips, quick actions, and aggregated statistics." },
        { icon: "calendar", title: "Itinerary Builder", text: "A chronological drag-and-drop interface for planning day-to-day activities." },
        { icon: "wallet", title: "Budget & Expenses", text: "Track total trip costs against a predefined budget with visual breakdowns." },
        { icon: "checks", title: "Packing Checklist", text: "Categorized checklists (Clothing, Electronics, Documents) to ensure nothing is forgotten." },
        { icon: "compass", title: "Explore", text: "Discover and filter through activities, luxury hotels, and car rentals with dynamic dummy data." },
        { icon: "users", title: "Community", text: "A social feed for discovering trip inspiration from other travelers." },
        { icon: "file", title: "Trip Notes, Invoices, Profile, & Settings", text: "Essential utilities for managing personal details and travel documents." },
      ],
    },
  ],
  design: {
    title: "Deep Void / Glassmorphism",
    intro: "Traveloop utilizes a custom \"Deep Void / Glassmorphism\" design system:",
    items: [
      { icon: "palette", title: "Backgrounds", text: "Deep dark blues and blacks (var(--bg-base), var(--bg-surface)) layered with translucent glass panels (backdrop-filter: blur())." },
      { icon: "type", title: "Typography", text: "A premium font pairing using \"Sora\" (or similar display fonts) for bold, structural headers and clean sans-serif for readable data." },
      { icon: "sparkles", title: "Accents", text: "Strategic use of vibrant Teal (var(--accent)) and Gold (var(--gold)) for call-to-actions, badges, and interactive states." },
    ],
  },
  stack: [
    { component: "Framework", tech: "Next.js 16", text: "App Router" },
    { component: "UI Library", tech: "React 19", text: "" },
    { component: "Styling", tech: "Vanilla CSS", text: "CSS Modules & Globals \u2014 no heavy utility frameworks, utilizing modern CSS variables for a strict design token system." },
    { component: "Mapping", tech: "Leaflet & react-leaflet", text: "" },
    { component: "Icons", tech: "Lucide React", text: "" },
  ],
  architecture: {
    shell: { title: "App shell", sub: "Responsive", items: ["Sticky top header with hamburger menu", "Off-canvas sidebar drawer", "Persistent bottom tab bar (smartphones)"] },
    request: "Navigation",
    response: "Views",
    app: { title: "Next.js 16", pill: "App Router + React 19", layers: ["Pages: the travel modules", "React components", "CSS Modules + global design tokens"] },
    fan: [
      { tag: "Mapping", node: "Leaflet & react-leaflet", note: "Map tiles, numbered SVG markers, animated routes, Fit Bounds, fullscreen", variant: "cloud" },
      { tag: "Content", node: "Dynamic dummy data", note: "Used by Explore for activities, hotels and car rentals", variant: "db" },
    ],
    // The automation flow, following the README's mapping and responsive features.
    pipelines: [
      {
        name: "Trip map",
        steps: [
          "Trip stops",
          "Numbered, color-coded SVG markers replace default pins",
          "Animated, dashed polyline route connects the stops",
          "Real-time distance (km) between destinations",
          "Fit Bounds frames the whole itinerary",
        ],
      },
      {
        name: "Map modes",
        steps: ["Choose a map tile"],
        outcomes: [
          { label: "Dark Matter", text: "Theme default", ok: true },
          { label: "Standard", text: "Map tile", ok: true },
          { label: "Satellite", text: "Map tile", ok: true },
          { label: "Terrain", text: "Map tile", ok: true },
        ],
      },
      {
        name: "Responsive layout",
        steps: [
          "Screen narrows from desktop to tablet and mobile",
          "Multi-column grids collapse to single-column stacks (CSS clamp() and media queries)",
          "Hamburger header, slide-out drawer and bottom tab bar take over navigation",
        ],
      },
    ],
  },
  media: { cover: "/projects/traveloop-cover.webp", alt: "Traveloop, Plan Your Journey: a laptop showing the dashboard with a Bali trip, budget, travel modules and a route map, on a rock at sunset beside a backpack, camera and map" },
};
