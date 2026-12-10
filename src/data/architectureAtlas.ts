// Content for the Architecture section ("How I think about systems").
// Everything here is either quoted from the project data files or a plain restatement of it. Do not add claims that
// the project data does not support: each pattern's evidence must be traceable to a project's own README content.
import { projects } from "@/data/projects";
import { atmDetail } from "@/data/atmDetail";
import { mindsparkDetail } from "@/data/mindsparkDetail";
import { qcDetail } from "@/data/qcommerceDetail";
import { scDetail } from "@/data/supplyChainDetail";
import { tlDetail } from "@/data/traveloopDetail";
import { lcDetail } from "@/data/lifeConnectDetail";
import { vkDetail } from "@/data/vakasaDetail";
import { maDetail } from "@/data/mindAiDetail";

/** The parts of the reference blueprint that a pattern can light up. */
export type NodeId = "client" | "boundary" | "core" | "state" | "async" | "edge" | "ext";

export const blueprintNodes: { id: NodeId; label: string; sub: string }[] = [
  { id: "client", label: "Client", sub: "web, mobile, dashboard" },
  { id: "boundary", label: "Boundary", sub: "auth, limits, validation" },
  { id: "core", label: "Core services", sub: "rules and orchestration" },
  { id: "state", label: "State", sub: "ledgers, databases, vaults" },
  { id: "async", label: "Async lane", sub: "queues, workers, push" },
  { id: "edge", label: "Edge", sub: "on-device, offline-first" },
  { id: "ext", label: "Outside world", sub: "APIs, models, payments, sensors" },
];

/** Connections on the blueprint. A connection lights up when both of its ends are part of the selected pattern. */
export const blueprintLinks: { id: string; a: NodeId; b: NodeId }[] = [
  { id: "edge-client", a: "edge", b: "client" },
  { id: "client-boundary", a: "client", b: "boundary" },
  { id: "boundary-core", a: "boundary", b: "core" },
  { id: "core-state", a: "core", b: "state" },
  { id: "ext-core", a: "ext", b: "core" },
  { id: "core-async", a: "core", b: "async" },
  { id: "async-state", a: "async", b: "state" },
  { id: "edge-ext", a: "edge", b: "ext" },
];

export type Evidence = { slug: string; text: string };
export type Principle = {
  id: string;
  short: string;
  title: string;
  claim: string;
  nodes: NodeId[];
  evidence: Evidence[];
};

export const principles: Principle[] = [
  {
    id: "boundary",
    short: "Verify at the boundary",
    title: "Nothing crosses the boundary unchecked.",
    claim: "Identity, limits and validation sit at the edge of the system, so the core only ever sees requests that were already checked.",
    nodes: ["client", "boundary", "core"],
    evidence: [
      { slug: "atm-web3", text: "Stateless JWT authentication protects every cross-ledger call." },
      { slug: "life-connect", text: "IP-based rate limiting and multi-step OTP verification stop fake emergency requests, and phone numbers are AES-256 encrypted in MySQL." },
      { slug: "qcommerce-insurance", text: "A GPS Fraud Guardian blocks the payout when the rider's phone is outside the verified Impact Zone." },
      { slug: "mind-ai", text: "JWT with role-based access control, encrypted journal fields, and secrets injected from a cloud vault." },
    ],
  },
  {
    id: "hotpath",
    short: "Keep the hot path light",
    title: "The request someone is waiting on does as little as possible.",
    claim: "Slow or bulky work moves to a queue, a cache or a push channel, so the person on the other end never waits for it.",
    nodes: ["core", "async", "state"],
    evidence: [
      { slug: "mind-ai", text: "Heavy ML inference and data aggregation run in Celery workers backed by Redis, which keeps the app fast." },
      { slug: "life-connect", text: "A persistent WebSocket tunnel replaces HTTP polling: one broadcast reaches every connected client." },
      { slug: "supply-chain", text: "Optimised SQL queries and caching serve high-frequency transactions." },
      { slug: "mindspark-ai", text: "Groq's LPU gives millisecond-latency answers while keeping backend inference cost low." },
    ],
  },
  {
    id: "source",
    short: "Process at the source",
    title: "Work happens where the data is born.",
    claim: "When latency, cost or privacy matter, the processing moves to the device and the cloud only receives summaries.",
    nodes: ["edge", "client", "ext"],
    evidence: [
      { slug: "vakasa", text: "OBD-II telemetry is processed on the device, with safety alerts in under 100ms and no internet needed." },
      { slug: "vakasa", text: "Only lightweight logs sync to AWS IoT Core when connectivity returns; the project's README projects up to 90% less cellular data." },
      { slug: "mindspark-ai", text: "PDF embeddings are generated locally with ONNX, so documents stay private and embedding is free." },
    ],
  },
  {
    id: "events",
    short: "Let events decide",
    title: "Where a rule can be written down, the data acts.",
    claim: "Instead of waiting for a person to approve or file something, the system reacts when a threshold is crossed.",
    nodes: ["ext", "core", "async"],
    evidence: [
      { slug: "qcommerce-insurance", text: "An Azure Function polls weather, traffic and social-disruption data. A threshold breach signals the backend by webhook and the payout starts with no claim form." },
      { slug: "supply-chain", text: "A Flowable workflow engine, called the Brain, approves orders automatically from inventory logic." },
      { slug: "life-connect", text: "SOS Overdrive broadcasts email and WebSocket alerts to every registered node within 100 km." },
      { slug: "vakasa", text: "Component anomalies are predicted before a failure happens, and the driver is alerted instantly." },
    ],
  },
  {
    id: "apart",
    short: "Keep apart what must not mix",
    title: "Separate ledgers, layers and audiences.",
    claim: "One concern should not be able to leak into another, so each gets its own place and its own rules.",
    nodes: ["boundary", "core", "state"],
    evidence: [
      { slug: "atm-web3", text: "Fiat and cryptocurrency live in two ledgers: USD reserves, and ETH and USDC vaults." },
      { slug: "atm-web3", text: "The backend is layered as security filters, controllers, services and models." },
      { slug: "mind-ai", text: "A Zen Garden app for users and a separate Clinical Chrome dashboard for therapists, who see anonymized aggregates." },
      { slug: "mindspark-ai", text: "Ingestion and query are two separate pipelines around the pgvector store." },
    ],
  },
  {
    id: "brain",
    short: "Pick the right brain",
    title: "Different requests deserve different engines.",
    claim: "Route by speed, cost and privacy instead of sending everything to one model or one service.",
    nodes: ["core", "ext"],
    evidence: [
      { slug: "mindspark-ai", text: "Orchestrates Gemini and Groq APIs plus a local Llama 3 through Ollama, routing each request for speed and cost." },
      { slug: "qcommerce-insurance", text: "Scikit-Learn drives the weekly pricing model, while Groq NLP analyses social disruption." },
      { slug: "atm-web3", text: "Lisa checks balances and risk rules, such as insufficient funds, before it updates the ledger." },
    ],
  },
];

export type Flow = { name: string; steps: string[]; outcomes?: { label: string; text: string; ok: boolean }[] };
export type Replay = { slug: string; tab: string; title: string; tagline: string; flows: Flow[] };

const meta = (slug: string) => {
  const p = projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`architectureAtlas: unknown project ${slug}`);
  return { title: p.title, tagline: p.tagline };
};

/** Replayable flows, one set per project, taken straight from each project's own architecture data. */
export const replays: Replay[] = [
  { slug: "atm-web3", tab: "ATM Web3", ...meta("atm-web3"), flows: [{
    name: "Lisa command",
    steps: atmDetail.lisaSteps,
    outcomes: [
      { label: "Rules pass", text: "The ledger is updated and Lisa replies in the user's language.", ok: true },
      { label: "A rule is hit", text: "A risk rule such as insufficient funds is checked before the ledger is touched.", ok: false },
    ],
  }] },
  { slug: "mindspark-ai", tab: "Mindspark", ...meta("mindspark-ai"), flows: mindsparkDetail.architecture.pipelines },
  { slug: "qcommerce-insurance", tab: "Q-Commerce", ...meta("qcommerce-insurance"), flows: qcDetail.architecture.pipelines },
  { slug: "supply-chain", tab: "Supply Chain", ...meta("supply-chain"), flows: scDetail.architecture.pipelines },
  { slug: "traveloop", tab: "Traveloop", ...meta("traveloop"), flows: tlDetail.architecture.pipelines },
  { slug: "life-connect", tab: "LifeConnect", ...meta("life-connect"), flows: lcDetail.architecture.pipelines },
  { slug: "vakasa", tab: "VAKASA", ...meta("vakasa"), flows: vkDetail.architecture.pipelines },
  { slug: "mind-ai", tab: "MindAI", ...meta("mind-ai"), flows: maDetail.architecture.pipelines },
];
