/**
 * Flagship projects and their case studies, published with permission. Each
 * covers what the system does, the stack, and the problems it has to solve;
 * only facts the owner has confirmed are included.
 */
export type Project = {
  slug: string;
  title: string;
  context: string;
  summary: string;
  stack: string[];
  problem: string;
  built: string[];
  /** Abstract system boundaries. Never the real topology. */
  architecture: Architecture;
  hard: { title: string; body: string }[];
  note: string;
  /** A public place to check the work: the live site, or the source code. */
  link?: { href: string; label: string; kind?: "live" | "source" };
  /** Why there is nothing to link to, when there is no link. */
  noLink?: string;
  /** Shown on the home page; the Work page lists every project. */
  featured?: boolean;
};

/**
 * A simplified, public-safe picture of the system. Nodes sit in layers,
 * left to right. Responsibilities come from the case content above; notes
 * repeat only what the case already states. No hosts, keys or paths.
 */
export type ArchNode = {
  id: string;
  label: string;
  /** Column, left to right, starting at 0. */
  layer: number;
  responsibility: string;
  technology: string;
  note?: string;
};
export type ArchEdge = { source: string; target: string; label: string };
export type Architecture = {
  nodes: ArchNode[];
  edges: ArchEdge[];
  /** What the picture leaves out on purpose (infrastructure, real topology). */
  description: string;
  illustrative: true;
};

export const projects: Project[] = [
  {
    slug: "donation-ecosystem",
    title: "Reengineering a Donation Ecosystem",
    context: "UNICEF Indonesia · with NOTCH",
    summary:
      "One-time and recurring donations across three payment gateways, a CMS for campaigns and reports, and the background processing in between.",
    stack: ["Next.js", "React", "NestJS", "PostgreSQL", "Prisma", "Redis", "Nginx"],
    problem:
      "Donations arrive through several payment gateways, once or every month. Each one has to land on the right campaign, be confirmed to the donor and show up in the reports staff rely on.",
    built: [
      "A public Next.js website for campaigns and giving.",
      "A React CMS where staff manage campaigns, donations, reports and users, with bilingual settings.",
      "A NestJS API on PostgreSQL (Prisma), with Redis handling background processing.",
      "Webhook handling for Midtrans, Xendit and DOKU, for one-time and recurring payments.",
    ],
    architecture: {
      nodes: [
        { id: "donor", label: "Donor", layer: 0, responsibility: "Chooses a campaign and gives, once or every month.", technology: "Browser" },
        { id: "website", label: "Public website", layer: 1, responsibility: "Campaign pages and the giving flow.", technology: "Next.js" },
        { id: "cms", label: "Staff CMS", layer: 1, responsibility: "Where staff manage campaigns, donations, reports and users, with bilingual settings.", technology: "React" },
        {
          id: "api",
          label: "API",
          layer: 2,
          responsibility: "The single source of truth: validates requests, records transactions and receives gateway webhooks.",
          technology: "NestJS · Prisma",
          note: "Payment-security requirements decide what is stored here, where it is validated and who can see it.",
        },
        { id: "db", label: "Database", layer: 3, responsibility: "Campaigns, donors and transactions.", technology: "PostgreSQL" },
        { id: "jobs", label: "Background jobs", layer: 3, responsibility: "Processing that should not hold up a donor's request.", technology: "Redis" },
        {
          id: "gateways",
          label: "Payment gateways",
          layer: 3,
          responsibility: "Take the payment and report the result back by webhook, for one-time and recurring donations.",
          technology: "Midtrans · Xendit · DOKU",
          note: "Each gateway has its own webhook format and retry behaviour; all of them must resolve into the same transaction record, exactly once.",
        },
      ],
      edges: [
        { source: "donor", target: "website", label: "gives" },
        { source: "website", target: "api", label: "creates a donation" },
        { source: "cms", target: "api", label: "manages content and reports" },
        { source: "api", target: "gateways", label: "starts a payment" },
        { source: "gateways", target: "api", label: "webhook with the result" },
        { source: "api", target: "db", label: "reads and writes" },
        { source: "api", target: "jobs", label: "queues background work" },
      ],
      description: "Nginx and Linux servers carry all of it and are left out of the picture.",
      illustrative: true,
    },
    hard: [
      {
        title: "Three gateways, one truth",
        body: "Each gateway has its own webhook format and retry behaviour. They all have to resolve into the same transaction record, exactly once.",
      },
      {
        title: "Recurring without double charging",
        body: "A monthly donation is a promise. Scheduling, retries and webhooks must never turn one promise into two charges.",
      },
      {
        title: "Security shapes the design",
        body: "Payment-security requirements decide what the system stores, where it is validated and who can see it. They come first, not last.",
      },
    ],
    note: "A team project at NOTCH. My work covered architecture, the database, deployment and server configuration, and payment validation and security.",
    link: { href: "https://supportunicefindonesia.org", label: "supportunicefindonesia.org" },
    featured: true,
  },
  {
    slug: "notch-erp",
    title: "An ERP That Knows Who Showed Up",
    context: "NOTCH · internal platform",
    summary: "Project tracking, HR and employee management, with face-recognition attendance tied to location.",
    stack: ["Next.js", "TypeScript", "NestJS", "FastAPI", "ONNX", "PostgreSQL", "Redis"],
    problem:
      "A growing team was tracking projects, people and attendance across separate tools. The goal: one platform, with attendance the team can trust.",
    built: [
      "Project tracking, HR and employee management in one Next.js platform on a NestJS API.",
      "Face-recognition attendance through a Python (FastAPI) service running an ONNX model, tied to location.",
      "Redis caching and query optimisation on the heaviest screens.",
    ],
    architecture: {
      nodes: [
        { id: "employee", label: "Employee", layer: 0, responsibility: "Checks in and works with projects and HR records.", technology: "Browser" },
        { id: "web", label: "Web app", layer: 1, responsibility: "Project tracking, HR and employee screens.", technology: "Next.js · TypeScript" },
        { id: "api", label: "API", layer: 2, responsibility: "Business rules, permissions and data access.", technology: "NestJS" },
        {
          id: "recognition",
          label: "Recognition service",
          layer: 3,
          responsibility: "Face-recognition attendance, tied to location.",
          technology: "FastAPI · ONNX",
          note: "Faces and locations are sensitive. They never leave the system, and nothing on this page is real data.",
        },
        { id: "db", label: "Database", layer: 3, responsibility: "Projects, people and attendance records.", technology: "PostgreSQL" },
        {
          id: "cache",
          label: "Cache",
          layer: 3,
          responsibility: "Keeps the heaviest screens quick as history grows.",
          technology: "Redis",
          note: "The measured improvement will be published once it is verified.",
        },
      ],
      edges: [
        { source: "employee", target: "web", label: "uses" },
        { source: "web", target: "api", label: "requests" },
        { source: "api", target: "recognition", label: "verifies a check-in" },
        { source: "api", target: "db", label: "reads and writes" },
        { source: "api", target: "cache", label: "caches heavy queries" },
      ],
      description: "Servers and deployment are left out of the picture.",
      illustrative: true,
    },
    hard: [
      {
        title: "Biometrics are not ordinary data",
        body: "Faces and locations are sensitive. They never leave the system, and every illustration on this page is synthetic.",
      },
      {
        title: "Fast while the data grows",
        body: "Dashboards slow down as history piles up. Caching and query work keep them quick; the measured improvement will be published once it is verified.",
      },
    ],
    note: "Built at NOTCH as an internal tool. Screens and data are not shown, by design.",
    featured: true,
  },
  {
    slug: "salesforce-middleware",
    title: "Keeping Two Systems in Agreement",
    context: "UNICEF Indonesia · Salesforce middleware",
    summary:
      "Synchronising donations into Salesforce through queues, so bursts of concurrent requests arrive in order and nothing is lost.",
    stack: ["NestJS", "React", "Vite", "BullMQ", "Redis", "PostgreSQL", "Prisma", "Jest"],
    problem:
      "Every donation has to reach Salesforce. Sent directly, a burst of concurrent requests can hit limits, fail halfway or arrive out of order.",
    built: [
      "A NestJS middleware between the donation platform and Salesforce.",
      "BullMQ queues on Redis that absorb bursts and process them in order.",
      "A React (Vite) dashboard and telemetry showing what is queued, synced or failed.",
      "Jest tests around the sync logic.",
    ],
    architecture: {
      nodes: [
        { id: "platform", label: "Donation platform", layer: 0, responsibility: "Where donations are recorded first.", technology: "The donation ecosystem" },
        { id: "dashboard", label: "Dashboard", layer: 0, responsibility: "Shows what is queued, synced or failed.", technology: "React · Vite" },
        { id: "middleware", label: "Middleware", layer: 1, responsibility: "Accepts donations to sync and puts each one on a queue.", technology: "NestJS" },
        {
          id: "queue",
          label: "Queue",
          layer: 2,
          responsibility: "Absorbs bursts of concurrent requests and processes them in order.",
          technology: "BullMQ · Redis",
          note: "A queue means Salesforce catches up moments later instead of instantly. What may be briefly behind, and what never may be, is the question it has to answer.",
        },
        {
          id: "store",
          label: "Request log",
          layer: 2,
          responsibility: "Saves every request sent to Salesforce and every response that comes back.",
          technology: "PostgreSQL · Prisma",
        },
        {
          id: "salesforce",
          label: "Salesforce",
          layer: 3,
          responsibility: "The CRM that has to end up agreeing with the platform.",
          technology: "Salesforce",
          note: "When a sync fails and runs again, it must update the same record instead of creating a second one.",
        },
      ],
      edges: [
        { source: "platform", target: "middleware", label: "sends donations" },
        { source: "dashboard", target: "middleware", label: "reads sync status" },
        { source: "middleware", target: "queue", label: "enqueues" },
        { source: "middleware", target: "store", label: "records requests and responses" },
        { source: "queue", target: "salesforce", label: "syncs, with retries" },
      ],
      description: "Telemetry, tests and servers are left out of the picture.",
      illustrative: true,
    },
    hard: [
      {
        title: "Now, or correct?",
        body: "A queue means Salesforce catches up moments later instead of instantly. The question every sync like this has to answer: what may be briefly behind, and what never may be?",
      },
      {
        title: "Retries that are safe to repeat",
        body: "When a sync fails and runs again, it must update the same record instead of creating a second one.",
      },
    ],
    note: "Built for UNICEF Indonesia. Repository links stay private.",
    featured: true,
  },
  // From the previous portfolio, with the client and role confirmed. Facts come
  // from the live site and the public source code; nothing beyond them.
  {
    slug: "arthorithm",
    title: "Knowing What Happened to Every Payment",
    context: "Personal project · in progress",
    summary:
      "Arthorithm, a backend that watches payments for Indonesian merchants on one or more payment gateways: it records what happened to each payment, spots where the merchant's records and the provider's disagree, and keeps a tamper-evident history of the evidence.",
    stack: ["Go", "PostgreSQL", "chi", "pgx", "sqlc", "goose", "OIDC", "Ed25519", "Docker Compose", "GitHub Actions"],
    problem:
      "Merchants in Indonesia often use more than one payment gateway, each with its own API, callbacks and error codes. A lost webhook leaves a paid order marked pending, a timed-out request retried by the client charges the customer twice, and working out what happened to one payment means searching logs across several systems. Monitoring catches HTTP errors, but not financial outcomes.",
    built: [
      "A multi-tenant API with organisations, projects and sandbox environments, API keys and roles. The tenant always comes from the authenticated credential, never from the request body.",
      "Payment creation with idempotency keys: a retry with the same key returns the original result instead of creating a second payment.",
      "A durable job runner in PostgreSQL, where workers claim jobs with leases and fencing tokens, so a stalled worker cannot overwrite the work of the one that replaced it.",
      "A webhook inbox that verifies, stores and acknowledges each provider callback in one transaction, then processes it once per delivery.",
      "Observer mode: the merchant's existing system sends events signed with Ed25519 through a small Go SDK built on the standard library alone, with no change of gateway.",
      "A hash-linked evidence chain: every payment event is canonicalised and chained with SHA-256, so changing a past record breaks the chain.",
      "Dashboard sign-in with OIDC and PKCE, server-side sessions, CSRF protection and rotating keys, plus per-tenant rate limits and quotas.",
      "An operator CLI for migrations, seeding, quotas, keys and health checks.",
    ],
    architecture: {
      nodes: [
        { id: "merchant", label: "Merchant system", layer: 0, responsibility: "Sends signed payment events, or creates payments in the sandbox.", technology: "Go SDK · API key" },
        { id: "dashboard", label: "Dashboard", layer: 0, responsibility: "Where a merchant's team signs in to follow its payments.", technology: "OIDC session" },
        { id: "cli", label: "Operator CLI", layer: 0, responsibility: "Migrations, seeding, quotas, keys and health checks.", technology: "arthoctl" },
        {
          id: "api",
          label: "API",
          layer: 1,
          responsibility: "Payments, observer events, provider webhooks and dashboard sessions.",
          technology: "Go · chi",
          note: "The tenant always comes from the authenticated credential, never from the request body.",
        },
        { id: "worker", label: "Worker", layer: 2, responsibility: "Claims jobs, calls the provider and applies the results.", technology: "Go" },
        { id: "scheduler", label: "Scheduler", layer: 2, responsibility: "Housekeeping, such as purging expired sessions.", technology: "Go" },
        {
          id: "db",
          label: "PostgreSQL",
          layer: 3,
          responsibility: "The single source of truth: payments, jobs, the webhook inbox, the outbox and the evidence chain.",
          technology: "PostgreSQL · pgx · sqlc",
          note: "No separate message broker: jobs and the inbox live in the database.",
        },
        { id: "provider", label: "Payment provider", layer: 3, responsibility: "Creates payments and reports their outcome by webhook.", technology: "Mock provider (sandbox)" },
      ],
      edges: [
        { source: "merchant", target: "api", label: "signed events" },
        { source: "dashboard", target: "api", label: "signs in" },
        { source: "provider", target: "api", label: "webhooks" },
        { source: "api", target: "db", label: "commits state and jobs" },
        { source: "worker", target: "db", label: "claims jobs with leases" },
        { source: "worker", target: "provider", label: "creates and looks up payments" },
        { source: "scheduler", target: "db", label: "housekeeping" },
        { source: "cli", target: "db", label: "migrates and seeds" },
      ],
      description: "Containers, networks and the local sign-in provider are left out. The provider is a mock: real gateway adapters come later.",
      illustrative: true,
    },
    hard: [
      {
        title: "A timeout is not a failure",
        body: "Before calling a provider, the worker commits a submitting state. If the call times out, the payment becomes unknown and is settled by looking it up with the provider, never by sending it again. That is what stops a double charge. No external call happens inside a database transaction, and no lock is held during one.",
      },
      {
        title: "Delivered at least once, applied once",
        body: "The system does not claim exactly-once delivery. Jobs and webhooks may run more than once; leases, fencing tokens and state guards make sure each business effect happens only once. Integration tests against real PostgreSQL cover lost leases, duplicate webhooks and idempotent replays.",
      },
      {
        title: "Money and tenants, kept exact",
        body: "Amounts are integer minor units with an explicit currency, never floats, and capped so they stay exact in JSON. Tenant isolation is in the schema itself, with composite foreign keys and scoped queries, and negative tests try to read across tenants.",
      },
    ],
    note: "A personal project, in progress, written as a specification before any code, with every design decision recorded as an architecture decision record. The backend foundation is done; real adapters for Xendit, DOKU and Midtrans wait on sandbox accounts, because each must be confirmed against the provider's own documentation first. Sandbox only: a mock provider and synthetic data, no real money.",
    noLink: "Nothing public to link to yet: it is still being built, and runs only in a sandbox.",
  },
  {
    slug: "rumah-jajan-rara",
    title: "Seven Brands, One Link",
    context: "Rumah Jajan Rara · in progress",
    summary:
      "A bilingual catalogue site, WhatsApp ordering and a phone-first admin for a halal home kitchen in Indonesia that has grown into seven product brands sharing one WhatsApp number.",
    stack: ["NestJS", "PostgreSQL", "Prisma", "Next.js", "React", "Vite", "Tailwind CSS", "TypeScript", "Zod"],
    problem:
      "Menus and prices lived only on poster images, so customers couldn't search them and every price change meant a new poster. Most orders began on WhatsApp with \"what's on the menu?\" and \"how much is it?\", which took up the owner's time. Customers who knew one brand didn't know the other six existed, and there was no single link for an Instagram bio or a printed QR code.",
    built: [
      "A bilingual (Indonesian and English) catalogue of all seven brands, where customers fill a basket and tap \"Pesan via WhatsApp\" to open WhatsApp with the whole order already typed.",
      "An order record behind every chat: the basket is saved first and gets an order code that goes into the message, so the owner can match the chat to an order. If saving is slow or fails, WhatsApp still opens.",
      "A phone-first admin that works at 360 px wide, where the owner and helpers manage prices, products, photos, orders, the production list, site content, reports and users.",
      "A NestJS API as the only gateway to the data, whose Zod schemas generate a public and a full OpenAPI contract; both front ends generate their types from them, and CI fails when the types are out of date.",
      "Admin sign-in with in-memory access tokens, single-use rotating refresh tokens in an httpOnly cookie, argon2id passwords, three roles checked per route and an audit log of every change.",
      "A static public site that rebuilds on demand: after each admin save the API calls a revalidation webhook with cache tags, so changes go live within seconds.",
      "Photos re-encoded to WebP at three sizes with location metadata stripped, an installable PWA with an offline menu, event-order forms and PDF price lists for resellers.",
    ],
    architecture: {
      nodes: [
        { id: "customer", label: "Customer", layer: 0, responsibility: "Browses the catalogue, fills a basket and orders over WhatsApp.", technology: "Phone browser" },
        { id: "owner", label: "Owner and helpers", layer: 0, responsibility: "Manage prices, products, orders and reports.", technology: "Phone browser" },
        {
          id: "web",
          label: "Public site",
          layer: 1,
          responsibility: "The bilingual catalogue of all seven brands, and the basket.",
          technology: "Next.js",
          note: "Static HTML that rebuilds on demand when the admin changes something.",
        },
        { id: "admin", label: "Admin", layer: 1, responsibility: "Phone-first dashboard for the business.", technology: "Vite · React" },
        {
          id: "whatsapp",
          label: "WhatsApp",
          layer: 2,
          responsibility: "Still the order channel, on purpose: customers already trust it and it needs no payment licence.",
          technology: "WhatsApp",
        },
        {
          id: "api",
          label: "API",
          layer: 2,
          responsibility: "The only gateway to the data: public catalogue routes and role-protected admin routes.",
          technology: "NestJS · Prisma · Zod",
          note: "Prices always come from the catalogue on the server, never from the browser.",
        },
        { id: "db", label: "Database", layer: 3, responsibility: "Brands, products, orders, users and the audit log.", technology: "PostgreSQL" },
        { id: "storage", label: "Photo storage", layer: 3, responsibility: "Product photos in three WebP sizes.", technology: "S3-compatible storage" },
      ],
      edges: [
        { source: "customer", target: "web", label: "browses and orders" },
        { source: "owner", target: "admin", label: "manages" },
        { source: "web", target: "api", label: "saves the basket, gets an order code" },
        { source: "web", target: "whatsapp", label: "opens the typed order" },
        { source: "admin", target: "api", label: "changes the catalogue and orders" },
        { source: "api", target: "web", label: "revalidates changed pages" },
        { source: "api", target: "db", label: "reads and writes" },
        { source: "api", target: "storage", label: "stores photos" },
      ],
      description: "Hosting, the domain setup and analytics are left out of the picture.",
      illustrative: true,
    },
    hard: [
      {
        title: "Ordering on WhatsApp, with a record",
        body: "The WhatsApp tab opens inside the customer's tap and is pointed at WhatsApp only after the order is saved, so popup blockers don't stop it. Saving never blocks the customer: after 4 seconds, or on failure, WhatsApp opens without the code. Web orders stay out of production lists and reports until the owner confirms them, because anyone can submit a basket.",
      },
      {
        title: "Two tabs, one cookie",
        body: "Refresh tokens are single-use, and reusing an old one signs that session out everywhere. Two open tabs refreshing at once would look like token theft, so tabs take turns through a Web Lock.",
      },
      {
        title: "Data rules that match the real business",
        body: "Money is whole rupiah, and an empty price means \"ask for the price\", never zero. Order lines copy the name and price at order time, deleted products are kept for reports, \"today\" is the Jakarta date wherever the server runs, and the seed never overwrites what the owner has edited.",
      },
    ],
    note: "A solo project, from planning and design direction to the backend and both front ends. It started with a written blueprint: requirements, product documents, UI direction and a roadmap. The API was built first so both front ends were built against a real contract. Release 1 is built and tested locally; deployment is pending. Next: online payment, production deployment and real product photos.",
    noLink: "Nothing public to link to yet: release 1 is built and tested locally, and deployment is pending.",
  },
  {
    slug: "notch-web-landing",
    title: "The Agency's Front Door",
    context: "NOTCH · company website and CMS",
    summary:
      "NOTCH's own website, the admin dashboard where staff run its articles and content, and the Go API and PostgreSQL database behind both.",
    stack: ["Next.js", "React", "TypeScript", "Go", "PostgreSQL", "Tailwind CSS"],
    problem:
      "A creative agency is judged on its own website first. It has to explain the services, show the work, publish articles and make it easy for a prospective client to get in touch, and the team has to be able to change all of that without a developer.",
    built: [
      "The company website: who NOTCH is, its services, its projects, its articles and its careers, with a contact form for new enquiries.",
      "A React admin dashboard (CMS) where staff manage the articles and the content of every page.",
      "Sign-in to the dashboard protected by an authenticator app.",
      "A Go API on PostgreSQL that stores the content and serves it to the website.",
      "A landing-page framework that client campaigns are built on, styled with Tailwind CSS.",
    ],
    architecture: {
      nodes: [
        { id: "visitor", label: "Visitor", layer: 0, responsibility: "A prospective client, a job seeker, or someone arriving from a campaign.", technology: "Browser" },
        { id: "staff", label: "Staff", layer: 0, responsibility: "Write articles and keep the website's content up to date.", technology: "Browser" },
        {
          id: "site",
          label: "Company website",
          layer: 1,
          responsibility: "About, services, projects, articles, careers and the contact form.",
          technology: "Next.js · TypeScript",
        },
        {
          id: "cms",
          label: "Admin dashboard",
          layer: 1,
          responsibility: "Where staff manage articles and page content.",
          technology: "React",
          note: "Signing in needs a code from an authenticator app.",
        },
        {
          id: "api",
          label: "API",
          layer: 2,
          responsibility: "Stores and checks content changes from the dashboard and serves the content the website shows.",
          technology: "Go",
        },
        { id: "db", label: "Database", layer: 3, responsibility: "Articles and page content.", technology: "PostgreSQL" },
      ],
      edges: [
        { source: "visitor", target: "site", label: "browses and gets in touch" },
        { source: "staff", target: "cms", label: "signs in and edits" },
        { source: "site", target: "api", label: "reads content" },
        { source: "cms", target: "api", label: "saves changes" },
        { source: "api", target: "db", label: "reads and writes" },
      ],
      description: "Hosting, analytics and the client landing pages are left out.",
      illustrative: true,
    },
    hard: [
      {
        title: "Content the team can run themselves",
        body: "Articles and page content live in the database and are edited from the dashboard, so the team can change the website without waiting on a developer or a new release.",
      },
      {
        title: "A second factor on the admin",
        body: "Whoever signs in to the dashboard can change what the public sees, so a password alone is not enough: sign-in also needs a code from an authenticator app.",
      },
      {
        title: "One framework, many landings",
        body: "The company site and the client landing pages share one framework, so a new campaign starts from parts that already work instead of a blank page.",
      },
    ],
    note: "Built at NOTCH.",
    link: { href: "https://notch.id", label: "notch.id", kind: "live" },
  },
  {
    slug: "freyku-ai",
    title: "Chatbots That Answer From Your Own Documents",
    context: "Personal project · AI SaaS platform",
    summary:
      "A multi-tenant platform where a business builds a chatbot from its own documents and puts it on its website, answering with a local model, a cloud model, or both.",
    stack: ["React", "NestJS", "FastAPI", "Celery", "PostgreSQL", "Qdrant", "Redis", "Ollama", "OpenAI", "Docker"],
    problem:
      "A business wants a chatbot that answers from its own documents and website, not from whatever a general model happens to know. Several businesses share one platform, so no one may ever see another's bots, documents or conversations, and every answer costs money if it goes to a cloud model.",
    built: [
      "A React dashboard where a team manages its bots, knowledge sources, API keys, members, usage and billing.",
      "A NestJS gateway with sign-in, refresh tokens, roles (owner, admin, member) and every query scoped to the user's organisation, plus live chat over WebSockets.",
      "A FastAPI service that finds the relevant passages in Qdrant and builds the answer from them (retrieval-augmented generation).",
      "Celery workers that ingest uploaded files, scrape web pages and reindex a bot's knowledge in the background.",
      "An embeddable chat widget a business adds to its own website.",
      "Local, cloud and hybrid answering: a local model through Ollama, OpenAI, or the local model checked and improved by the cloud one.",
    ],
    architecture: {
      nodes: [
        { id: "visitor", label: "Website visitor", layer: 0, responsibility: "Asks the business's chatbot a question.", technology: "Chat widget" },
        { id: "team", label: "Business team", layer: 0, responsibility: "Builds bots and feeds them documents and web pages.", technology: "Browser" },
        { id: "dashboard", label: "Dashboard", layer: 1, responsibility: "Bots, knowledge sources, API keys, members, usage and billing.", technology: "React · Vite" },
        {
          id: "gateway",
          label: "Gateway API",
          layer: 2,
          responsibility: "Signs users in, checks roles, keeps each organisation's data apart and carries live chat.",
          technology: "NestJS · Prisma · Socket.io",
          note: "Every bot, document and conversation belongs to one organisation, and every query is scoped to it.",
        },
        {
          id: "brain",
          label: "Brain",
          layer: 3,
          responsibility: "Finds the relevant passages and writes the answer with a local model, a cloud model, or both.",
          technology: "FastAPI · Ollama · OpenAI",
        },
        { id: "worker", label: "Workers", layer: 3, responsibility: "Ingest files, scrape pages and reindex knowledge in the background.", technology: "Celery · Redis" },
        { id: "db", label: "Database", layer: 4, responsibility: "Organisations, users, bots, conversations and usage.", technology: "PostgreSQL" },
        { id: "vectors", label: "Vector store", layer: 4, responsibility: "Embeddings of every document chunk, searched for each question.", technology: "Qdrant" },
      ],
      edges: [
        { source: "visitor", target: "gateway", label: "chats through the widget" },
        { source: "team", target: "dashboard", label: "manages bots" },
        { source: "dashboard", target: "gateway", label: "calls" },
        { source: "gateway", target: "brain", label: "asks for an answer" },
        { source: "gateway", target: "worker", label: "queues ingestion" },
        { source: "gateway", target: "db", label: "reads and writes" },
        { source: "worker", target: "vectors", label: "stores embeddings" },
        { source: "brain", target: "vectors", label: "searches" },
      ],
      description: "File storage, monitoring and the deployment setup are left out.",
      illustrative: true,
    },
    hard: [
      {
        title: "Many businesses, one platform",
        body: "Bots, documents and conversations all belong to an organisation, and the gateway scopes every query to the signed-in user's organisation, so one customer can never reach another's data.",
      },
      {
        title: "Answers from their documents, not from memory",
        body: "Uploaded files and scraped pages are split into chunks and embedded in the background; each question then pulls the closest chunks from Qdrant into the prompt, so the bot answers from the business's own material.",
      },
      {
        title: "A cheap model that gets checked",
        body: "In hybrid mode a local model answers first and a cloud model evaluates the answer and improves it when needed. The pairs and their scores are stored, so how often the local answer needed fixing can be measured. Without a cloud key it falls back to the local model alone.",
      },
    ],
    note: "A personal project.",
    link: { href: "https://github.com/commoners1/freyku-ai-chatbot", label: "github.com/commoners1/freyku-ai-chatbot", kind: "source" },
  },
  {
    slug: "parliament-hr",
    title: "Extending a Parliament's HR System",
    context: "Computer Network Services Group · Vanuatu Parliament",
    summary: "An HR system for the Parliament of Vanuatu: staff records, fingerprint attendance, leave, payroll and reports.",
    stack: ["PHP", "CodeIgniter 3", "MySQL", "Bootstrap", "JavaScript"],
    problem:
      "A parliament's staff records reach into everything: attendance, leave, pay, loans, training and discipline. They have to stay accurate, feed the reports people depend on, and be seen only by the right people.",
    built: [
      "Work on an existing CodeIgniter 3 HR system for the Parliament of Vanuatu.",
      "The system covers staff records, leave and leave balances, payroll, loans, reimbursements, training, awards and disciplinary history.",
      "Attendance comes from fingerprint scanners, pulled from the scanners' cloud service.",
      "Reports include staff by department and ministry, and VNPF (Vanuatu National Provident Fund) contributions.",
      "Access is granted per page and per role.",
    ],
    architecture: {
      nodes: [
        { id: "staff", label: "HR staff", layer: 0, responsibility: "Keep staff records, approve leave, run payroll and reports.", technology: "Browser" },
        { id: "scanners", label: "Fingerprint scanners", layer: 0, responsibility: "Record when staff check in and out.", technology: "Attendance devices" },
        {
          id: "app",
          label: "HR system",
          layer: 1,
          responsibility: "Staff records, attendance, leave, payroll, loans, training, discipline and reports, behind role-based access.",
          technology: "CodeIgniter 3 · PHP",
          note: "Salaries, medical details and disciplinary records live in one system, so every page checks the user's role.",
        },
        { id: "cloud", label: "Attendance cloud", layer: 1, responsibility: "Collects check-ins from the scanners.", technology: "Device cloud service" },
        { id: "db", label: "Database", layer: 2, responsibility: "Employees, attendance, leave, payroll and permissions.", technology: "MySQL" },
      ],
      edges: [
        { source: "staff", target: "app", label: "manage records and approvals" },
        { source: "scanners", target: "cloud", label: "upload check-ins" },
        { source: "app", target: "cloud", label: "pulls check-ins" },
        { source: "app", target: "db", label: "reads and writes" },
      ],
      description:
        "Servers, device details and real data are left out on purpose.",
      illustrative: true,
    },
    hard: [
      {
        title: "Attendance from hardware",
        body: "Check-ins start on fingerprint scanners and reach the system through their cloud service. Leave and pay can only rely on them once each one is matched to the right employee.",
      },
      {
        title: "Sensitive by design",
        body: "Pay, medical details and disciplinary records sit side by side, so access is decided per page and per role rather than all or nothing.",
      },
    ],
    note: "At Computer Network Services Group in Port Vila (2023), I extended an existing system. The modules above describe the system as a whole, not only my part.",
    noLink: "Nothing public to link to: this is a government HR system.",
  },
  {
    slug: "indohajj",
    title: "Hajj and Umrah, Online",
    context: "PT Akses Prima Indonesia · client project",
    summary: "A website for a Hajj and Umrah travel service, built with a colleague for a client of PT Akses Prima Indonesia.",
    stack: ["Laravel 8", "PHP", "Bootstrap", "JavaScript", "HTML", "CSS"],
    problem:
      "People choose a Hajj or Umrah service with care. The client needed a website that presents its services clearly to people planning the journey.",
    built: [
      "A Laravel 8 website for the client's Hajj and Umrah services.",
      "Pages built with Bootstrap, HTML, CSS and JavaScript.",
      "Built together with a colleague at PT Akses Prima Indonesia.",
    ],
    architecture: {
      nodes: [
        { id: "visitor", label: "Visitor", layer: 0, responsibility: "Someone planning a Hajj or Umrah journey.", technology: "Browser" },
        { id: "pages", label: "Website pages", layer: 1, responsibility: "What the visitor reads and browses.", technology: "Bootstrap · JavaScript" },
        { id: "app", label: "Laravel app", layer: 2, responsibility: "Serves the pages and the content behind them.", technology: "Laravel 8 · PHP" },
      ],
      edges: [
        { source: "visitor", target: "pages", label: "browses" },
        { source: "pages", target: "app", label: "served by" },
      ],
      description: "Hosting and content details are left out.",
      illustrative: true,
    },
    hard: [],
    note: "A client project at PT Akses Prima Indonesia (2022–2023), built with a colleague.",
    noLink: "Nothing public to link to: the site is not online at the moment.",
  },
  {
    slug: "suds-and-sparkle",
    title: "A Laundry Shop, Ordered Online",
    context: "Personal project",
    summary: "Laundry ordering for customers and a back office for the shop, with online payment.",
    stack: ["Laravel 8", "PHP", "MySQL", "JavaScript", "Midtrans", "mPDF"],
    problem:
      "A laundry shop runs on orders: which services a customer chose, whether the order is paid, and where it stands. This project puts that whole flow online, for the customer and for the shop.",
    built: [
      "Separate sign-in for customers and admins, with registration and password reset by email.",
      "Customers browse services, place orders, follow their order history and leave reviews.",
      "Admins manage customers, service categories, services and orders, including cancellations.",
      "Online payment through Midtrans, with the result reported back to the app.",
      "PDF and Excel exports, and a map for the customer's address.",
    ],
    architecture: {
      nodes: [
        { id: "customer", label: "Customer", layer: 0, responsibility: "Orders, pays and reviews.", technology: "Browser" },
        { id: "admin", label: "Shop admin", layer: 0, responsibility: "Runs services, customers and orders.", technology: "Browser" },
        {
          id: "app",
          label: "Laundry app",
          layer: 1,
          responsibility: "Orders, services, reviews, exports, and a separate sign-in for each side.",
          technology: "Laravel 8 · PHP",
        },
        { id: "db", label: "Database", layer: 2, responsibility: "Customers, services, orders, payments and reviews.", technology: "MySQL" },
        {
          id: "midtrans",
          label: "Midtrans",
          layer: 2,
          responsibility: "Takes the payment and reports its status back.",
          technology: "Payment gateway",
          note: "The app learns an order is paid from Midtrans' notification, which carries the transaction status and payment type.",
        },
      ],
      edges: [
        { source: "customer", target: "app", label: "orders, pays and reviews" },
        { source: "admin", target: "app", label: "manages services and orders" },
        { source: "app", target: "db", label: "reads and writes" },
        { source: "app", target: "midtrans", label: "starts a payment" },
        { source: "midtrans", target: "app", label: "reports the payment status" },
      ],
      description: "Hosting and email delivery are left out.",
      illustrative: true,
    },
    hard: [
      {
        title: "Paid means Midtrans says so",
        body: "An order's payment status follows the notification Midtrans sends back, with the transaction status and payment type for that order.",
      },
      {
        title: "Two sides, two sign-ins",
        body: "Customers and admins sign in separately, so each only reaches their own side of the shop.",
      },
    ],
    note: "My own project (2023).",
    link: { href: "https://github.com/08freyza/sudsnsparkles", label: "github.com/08freyza/sudsnsparkles", kind: "source" },
  },
  {
    slug: "john-law-firm",
    title: "A Law Firm's Website",
    context: "Personal project",
    summary: "A website for a law firm: the firm, its lawyers, its services, a gallery, and news and articles.",
    stack: ["Laravel 8", "PHP", "Bootstrap", "JavaScript", "HTML", "CSS"],
    problem: "A law firm's website has to earn trust quickly: who the lawyers are, what the firm handles, and that it is active.",
    built: [
      "Pages for the firm, its team of lawyers, its services and a gallery.",
      "News and articles, each on its own page with the title in its address.",
      "Built with Laravel 8 and Bootstrap.",
    ],
    architecture: {
      nodes: [
        { id: "visitor", label: "Visitor", layer: 0, responsibility: "A potential client getting to know the firm.", technology: "Browser" },
        { id: "site", label: "Website", layer: 1, responsibility: "Home, about, lawyers, services, gallery, and news and articles.", technology: "Laravel 8 · Bootstrap" },
        { id: "db", label: "Database", layer: 2, responsibility: "Services and articles.", technology: "SQL database" },
      ],
      edges: [
        { source: "visitor", target: "site", label: "browses" },
        { source: "site", target: "db", label: "reads services and articles" },
      ],
      description: "Hosting is left out.",
      illustrative: true,
    },
    hard: [
      {
        title: "Readable article links",
        body: "Each article's address carries its title, so a shared link says what it points to.",
      },
    ],
    note: "My own project (2023).",
    link: { href: "https://github.com/08freyza/johnlawfirm", label: "github.com/08freyza/johnlawfirm", kind: "source" },
  },
];

/** The flagship cases shown on the home page. */
export const featuredProjects = projects.filter((p) => p.featured);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Problems with an architecture graph: unknown edge ends, duplicate ids, isolated nodes. */
export function validateArchitecture(a: Architecture): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const n of a.nodes) {
    if (ids.has(n.id)) errors.push(`duplicate node "${n.id}"`);
    ids.add(n.id);
  }
  const linked = new Set<string>();
  for (const e of a.edges) {
    for (const end of [e.source, e.target]) if (!ids.has(end)) errors.push(`edge ${e.source} → ${e.target}: unknown node "${end}"`);
    linked.add(e.source).add(e.target);
  }
  for (const n of a.nodes) if (!linked.has(n.id)) errors.push(`node "${n.id}" has no edges`);
  return errors;
}

for (const p of projects) {
  const errors = validateArchitecture(p.architecture);
  if (errors.length) throw new Error(`Invalid architecture in "${p.slug}":\n${errors.join("\n")}`);
}
