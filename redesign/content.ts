// All copy for the redesigned site, in English and Swedish.
// Every variant renders from this file, so the text is identical across
// variants and only the design differs. Strings are trusted and may contain
// a little inline HTML (<em>, <strong>, <a>); renderers insert them as-is.

export type Lang = "en" | "sv"
export type Who = "me" | "agents" | "both"
export type AiShare = "hand" | "hybrid" | "agent"
export type Frequency = "daily" | "regular" | "past"
export type ThreadStatus = "running" | "review" | "done" | "planning"

export interface AgentThread {
  agent: "Claude Code" | "Codex" | "T3 Code"
  branch: string
  status: ThreadStatus
  /** Log lines, shown one after another as if the agent were writing them. */
  lines: string[]
  /** 0–1 */
  progress: number
}

export interface Project {
  id: string
  name: string
  summary: string
  description: string
  aiShare: AiShare
  aiNote: string
  stack: string[]
  stats?: { value: string; label: string }[]
  links: { label: string; url: string }[]
  featured?: boolean
}

export interface MapPlace {
  name: string
  /** Position in a 400 × 360 SVG viewBox with Nyköping at (200, 180). */
  x: number
  y: number
  home?: boolean
  /** Roughly at the edge of the 1.5 h ring. */
  edge?: boolean
}

export const person = {
  name: "Joakim Johansson",
  initials: "JJ",
  email: "me@joakimjohansson.se",
  linkedin: "https://www.linkedin.com/in/webjocke/",
  github: "https://github.com/webjocke",
  githubHandle: "webjocke",
  x: "https://x.com/webjocke",
  instagram: "https://www.instagram.com/webjocke/",
  sourceCode: "https://github.com/webjocke/joakimjohansson.se",
  sizable: "https://sizable.se/",
  trustpilot: "https://se.trustpilot.com/review/sizable.se",
  headshot: "/static/headshot.jpg",
}

/** Schematic commute map. Coordinates are projected from real positions. */
export const mapPlaces: MapPlace[] = [
  { name: "Nyköping", x: 200, y: 180, home: true },
  { name: "Stockholm", x: 297, y: 77 },
  { name: "Södertälje", x: 257, y: 100 },
  { name: "Strängnäs", x: 202, y: 68 },
  { name: "Eskilstuna", x: 154, y: 70 },
  { name: "Västerås", x: 158, y: 27, edge: true },
  { name: "Katrineholm", x: 127, y: 136 },
  { name: "Norrköping", x: 124, y: 208 },
  { name: "Linköping", x: 72, y: 240 },
]
/** Ring radii in the same viewBox: about 45 minutes and about 1.5 hours. */
export const mapRings = { near: 88, far: 176 }

export interface Content {
  lang: Lang
  locale: string
  meta: {
    title: string
    description: string
    usesTitle: string
    usesDescription: string
    ogImageAlt: string
  }
  ui: {
    nav: {
      workflow: string
      projects: string
      experience: string
      toolbox: string
      contact: string
      uses: string
      home: string
    }
    skipToContent: string
    menu: string
    closeMenu: string
    switchLanguage: string
    /** Label for the link to the other language, written in that language. */
    otherLanguage: string
    otherLanguageShort: string
    themeToggle: string
    available: string
    backToTop: string
    threadStatus: Record<ThreadStatus, string>
  }
  person: { role: string; location: string; locationShort: string }
  hero: {
    availability: string
    titleLines: [string, string, string]
    lead: string
    primaryCta: string
    secondaryCta: string
    disciplines: string
    threads: AgentThread[]
  }
  /** "Not vibe coding": a spectrum from hand-written code to vibe coding. */
  approach: {
    kicker: string
    title: string
    lead: string
    /** Left to right: traditional engineering, agentic engineering, vibe coding. */
    scale: { label: string; note: string }[]
    /** Index in `scale` where Joakim works. */
    meIndex: number
    meLabel: string
  }
  workflow: {
    kicker: string
    title: string
    lead: string
    whoLabels: Record<Who, string>
    exampleLabel: string
    steps: { who: Who; title: string; summary: string; detail: string; example: string }[]
    boardTitle: string
    boardLead: string
    board: (AgentThread & { title: string; kind: string })[]
  }
  journey: {
    kicker: string
    title: string
    lead: string
    items: { when: string; text: string; highlight?: boolean }[]
    quote: string
    personal: string
    photoAlt: string
  }
  pitfalls: {
    kicker: string
    title: string
    lead: string
    items: { title: string; quote: string; answer: string }[]
  }
  aiStance: {
    kicker: string
    title: string
    paragraphs: string[]
    pointsTitle: string
    points: string[]
  }
  projects: {
    kicker: string
    title: string
    lead: string
    legend: Record<AiShare, string>
    linksLabel: string
    items: Project[]
  }
  experience: {
    kicker: string
    title: string
    lead: string
    items: { period: string; role: string; org: string; orgUrl?: string; description: string; tags: string[] }[]
    education: { label: string; text: string }
    languages: { label: string; text: string }
    linkedinCta: string
    githubCta: string
  }
  toolbox: {
    kicker: string
    title: string
    lead: string
    legend: Record<Frequency, string>
    groups: { name: string; items: { name: string; freq?: Frequency }[] }[]
    note: string
  }
  contact: {
    kicker: string
    title: string
    lead: string
    rows: { label: string; value: string }[]
    emailCta: string
    emailSubject: string
    elsewhere: string
    mapTitle: string
    mapLabels: { near: string; far: string; remote: string; sea: string }
  }
  colophon: { title: string; text: string; linkLabel: string }
  footer: { tagline: string; rights: string }
  uses: {
    kicker: string
    title: string
    lead: string
    updated: string
    groups: { title: string; items: { name: string; description: string }[] }[]
    back: string
  }
}

const en: Content = {
  lang: "en",
  locale: "en_US",
  meta: {
    title: "Joakim Johansson — Full-stack developer building with AI agents",
    description:
      "Full-stack developer in Nyköping, Sweden. Over ten years of hand-written code, now building software with parallel AI agents (Claude Code, Codex and T3 Code) and reviewing everything that ships. Open to employment or contract work, remote or hybrid.",
    usesTitle: "Uses — Joakim Johansson",
    usesDescription:
      "The tools, agents and setup behind Joakim Johansson's agentic development workflow.",
    ogImageAlt: "Joakim Johansson, full-stack developer building with AI agents",
  },
  ui: {
    nav: {
      workflow: "How I work",
      projects: "Projects",
      experience: "Experience",
      toolbox: "Toolbox",
      contact: "Contact",
      uses: "Uses",
      home: "Home",
    },
    skipToContent: "Skip to content",
    menu: "Menu",
    closeMenu: "Close menu",
    switchLanguage: "Byt språk till svenska",
    otherLanguage: "Svenska",
    otherLanguageShort: "SV",
    themeToggle: "Switch between light and dark theme",
    available: "Available",
    backToTop: "Back to top",
    threadStatus: { running: "running", review: "in review", done: "done", planning: "planning" },
  },
  person: {
    role: "Full-stack developer",
    location: "Nyköping, Sweden",
    locationShort: "Nyköping",
  },
  hero: {
    availability: "Available for employment & contract work",
    titleLines: ["One developer.", "Many agents.", "One responsibility."],
    lead: "I've written code by hand for over ten years. Today I run several AI agents in parallel, and I own the architecture, the review and everything that reaches production.",
    primaryCta: "See how I work",
    secondaryCta: "Hire me",
    disciplines: "Full-stack · Agentic development · Nyköping, Sweden",
    threads: [
      {
        agent: "Claude Code",
        branch: "feat/contact-map",
        status: "running",
        lines: ["Reading AGENTS.md", "Planning 3 changes", "Writing tests… 12/14 passing"],
        progress: 0.7,
      },
      {
        agent: "Codex",
        branch: "fix/vat-rounding",
        status: "done",
        lines: ["Reproduced bug in invoice totals", "Rounding fixed, test added", "PR #212 opened ✓"],
        progress: 1,
      },
      {
        agent: "T3 Code",
        branch: "review/pr-211",
        status: "review",
        lines: ["Fresh-eyes review", "2 findings · 1 confirmed", "Waiting for Joakim"],
        progress: 0.45,
      },
      {
        agent: "Claude Code",
        branch: "docs/agents-md",
        status: "planning",
        lines: ["Collecting repo conventions", "Drafting deploy guardrails"],
        progress: 0.2,
      },
    ],
  },
  approach: {
    kicker: "Not vibe coding",
    title: "Agents write much of the code. I'm still the engineer.",
    lead: "Vibe coding is when nobody reads the code. That's not how I work. I use agents to build faster, and I read, review and take responsibility for everything that ships.",
    scale: [
      { label: "Traditional engineering", note: "People write every line by hand." },
      { label: "Agentic engineering", note: "Agents write code. A developer plans, reviews and owns the result." },
      { label: "Vibe coding", note: "Prompt, accept, ship. Nobody reads the code." },
    ],
    meIndex: 1,
    meLabel: "Where I work",
  },
  workflow: {
    kicker: "How I work",
    title: "How I build software today",
    lead: "I write less code by hand than I used to, but I think harder about it. I break the work down, run several agents in parallel in their own worktrees, and review everything before it reaches main.",
    whoLabels: { me: "Me", agents: "Agents", both: "Together" },
    exampleLabel: "Example",
    steps: [
      {
        who: "me",
        title: "Understand",
        summary: "Requirements, scope and a plan",
        detail:
          "Before any agent starts, I make sure I understand the problem: who it's for, what done looks like and what must not break. Big tasks get split into pieces that can run independently.",
        example:
          "“Split the invoice export into three tasks: data query, PDF layout and e-mail delivery. Each gets its own branch and its own definition of done.”",
      },
      {
        who: "me",
        title: "Brief",
        summary: "Context the agent can't guess",
        detail:
          "Agents only know what you tell them. Every repository has an AGENTS.md with conventions, guardrails and how to run things, and recurring know-how lives in reusable skills.",
        example:
          "From one of my AGENTS.md files: “Planning, reviewing, fixing or pushing does not authorize a production deployment.”",
      },
      {
        who: "agents",
        title: "Run in parallel",
        summary: "Claude Code, Codex and T3 Code in separate worktrees",
        detail:
          "Independent tasks run at the same time in isolated git worktrees, so agents never step on each other. I pick the tool and model that fit the task.",
        example:
          "A normal afternoon: a feature, a bug fix, a dependency upgrade and a research spike. Four threads, one me.",
      },
      {
        who: "both",
        title: "Review",
        summary: "A fresh agent first, then me",
        detail:
          "A separate review agent that hasn't seen the original reasoning hunts for bugs first. Then I read every diff myself. Confident-sounding code gets the same scrutiny as anything else.",
        example:
          "A typical finding: “The retry loop re-sends the e-mail on timeout, so a customer could get the same invoice twice.” Confirmed, fixed, test added.",
      },
      {
        who: "both",
        title: "Verify",
        summary: "Tests, a real browser and CI",
        detail:
          "“It compiles” is not done. Changes are verified where they run: tests, type checks, the actual page in a browser, the console and the logs.",
        example: "Frontend changes are opened on a local server and clicked through before I call them done.",
      },
      {
        who: "me",
        title: "Ship",
        summary: "Pull request, merge, deploy, on my OK",
        detail:
          "Agents can prepare a release, but production deploys and anything irreversible need my explicit approval. Secrets never enter an agent's context.",
        example: "My deploys need an Ansible Vault password that only I type in. No agent ever sees it.",
      },
    ],
    boardTitle: "A normal day, in threads",
    boardLead: "Each card is one agent thread. I move between them: answer questions, review, merge.",
    board: [
      {
        kind: "feature",
        title: "Contact map",
        agent: "Claude Code",
        branch: "feat/contact-map",
        status: "running",
        lines: ["Writing tests… 12/14"],
        progress: 0.7,
      },
      {
        kind: "bugfix",
        title: "VAT rounding",
        agent: "Codex",
        branch: "fix/vat-rounding",
        status: "done",
        lines: ["PR #212 opened"],
        progress: 1,
      },
      {
        kind: "review",
        title: "PR #211",
        agent: "T3 Code",
        branch: "review/pr-211",
        status: "review",
        lines: ["2 findings · 1 confirmed"],
        progress: 0.45,
      },
      {
        kind: "research",
        title: "New payment API",
        agent: "Codex",
        branch: "spike/payments",
        status: "planning",
        lines: ["Reading the API docs"],
        progress: 0.2,
      },
      {
        kind: "chore",
        title: "Dependency upgrade",
        agent: "Claude Code",
        branch: "chore/deps",
        status: "running",
        lines: ["Type check passing"],
        progress: 0.55,
      },
      {
        kind: "docs",
        title: "Deploy guardrails",
        agent: "Claude Code",
        branch: "docs/agents-md",
        status: "done",
        lines: ["Merged"],
        progress: 1,
      },
    ],
  },
  journey: {
    kicker: "About me",
    title: "Hand-written code for over ten years. Then I got hooked.",
    lead: "I started programming at upper secondary school, founded my own company while still there, built an e-commerce platform from scratch and have spent the last few years as a system developer, writing C# and TypeScript by hand in a team.",
    items: [
      { when: "2013–16", text: "Information technology at Realgymnasiet: programming, web development and video production." },
      { when: "2015", text: "Founded Sizable AB while still at school, selling electronics on Tradera." },
      { when: "2016–18", text: "Programming studies at Linköping University." },
      { when: "2018", text: "Chose to build Sizable's own e-commerce platform from scratch." },
      {
        when: "2023",
        text: "System developer at LearningWell: full-stack work in an agile team with C#/.NET, TypeScript, React, MSSQL and Azure DevOps.",
      },
      { when: "2024–25", text: "Hooked: from autocomplete to Claude Code and Codex doing real work.", highlight: true },
      { when: "2026", text: "Conductor: several parallel agent threads in T3 Code, every day.", highlight: true },
    ],
    quote:
      "I'm not an AI guru. I'm a regular developer who has written a lot of code by hand, and that's exactly why I notice when an agent is off track.",
    personal:
      "I live in Nyköping, about an hour south of Stockholm, and I still tinker with electronics and home automation in my spare time.",
    photoAlt: "Portrait of Joakim Johansson",
  },
  pitfalls: {
    kicker: "The pitfalls",
    title: "AI is the future. It's not an autopilot.",
    lead: "I strongly believe in agentic development. That's exactly why I take its pitfalls seriously.",
    items: [
      {
        title: "Confident mistakes",
        quote: "An agent sounds just as sure when it's wrong.",
        answer: "Tests first, verification in the real environment, and review by an agent that hasn't seen my conclusion.",
      },
      {
        title: "Lost context",
        quote: "An agent only knows what you tell it.",
        answer: "An AGENTS.md in every repository, reusable skills and short, well-scoped briefs.",
      },
      {
        title: "Review debt",
        quote: "More code, faster, means more to review.",
        answer: "Small pull requests, generated review reports, and I read every diff.",
      },
      {
        title: "Over-engineering",
        quote: "Agents love abstractions.",
        answer: "Written style rules: minimal indirection, local logic and real-world data models.",
      },
      {
        title: "Security",
        quote: "An agent can leak a key or deploy the wrong thing.",
        answer: "No secrets in context, vault passwords stay with me, and deploys need my explicit OK.",
      },
      {
        title: "Losing understanding",
        quote: "Stop reading the code and you stop understanding the system.",
        answer: "I own the architecture and can explain every line that runs in production.",
      },
    ],
  },
  aiStance: {
    kicker: "AI at work",
    title: "I'm looking for a team that believes in AI",
    paragraphs: [
      "I want to work somewhere that sees AI-assisted development as the future, not as a risk to be minimised. A team that wants to go further: more parallel work, better tooling, sharper reviews. That's where I can contribute the most.",
      "Believing in AI also means handling it responsibly.",
    ],
    pointsTitle: "With your code, I:",
    points: [
      "Follow your AI policy and use the tools and accounts you have approved.",
      "Never put secrets, credentials or customer data in prompts.",
      "Keep a human, me, in charge of reviews, merges and deploys.",
      "Can explain and take responsibility for every line I ship.",
    ],
  },
  projects: {
    kicker: "Projects",
    title: "Things I've built, with and without agents",
    lead: "Every project is labelled with how much of it agents wrote. It's honest, and usually a good conversation starter.",
    legend: { hand: "Hand-written", hybrid: "Hybrid", agent: "Agent-built" },
    linksLabel: "Links",
    items: [
      {
        id: "sizable",
        name: "Sizable",
        summary: "My own e-commerce platform and electronics store",
        description:
          "An online store for electronics hobbyists and professionals in Sweden, running on an e-commerce platform I built from scratch: storefront, admin, payments, shipping and bookkeeping integrations. It started on Google Cloud, moved to Cloudflare Workers and now runs on my own server with PostgreSQL. Agents did the latest migration.",
        aiShare: "hybrid",
        aiNote: "Hand-written platform, agent-assisted migration",
        stack: ["TypeScript", "Node.js", "PostgreSQL", "Caddy", "Klarna", "Shipmondo"],
        stats: [
          { value: "4.8/5", label: "on Trustpilot" },
          { value: "2,000+", label: "orders shipped" },
          { value: "500+", label: "products" },
        ],
        links: [
          { label: "sizable.se", url: "https://sizable.se/" },
          { label: "Reviews on Trustpilot", url: "https://se.trustpilot.com/review/sizable.se" },
        ],
        featured: true,
      },
      {
        id: "enkelsynk",
        name: "Enkelsynk",
        summary: "Bookkeeping sync for Swedish businesses",
        description:
          "Syncs sales from Shopify, Quickbutik and Sizable into Spiris, Fortnox or Bokio, so the books keep themselves up to date. A Bun and React web app, a separate worker service and PostgreSQL. Visual design by David Sindemark.",
        aiShare: "agent",
        aiNote: "Built with agents, reviewed by me",
        stack: ["Bun", "React", "Effect TS", "PostgreSQL", "Docker"],
        links: [
          { label: "enkelsynk.se", url: "https://enkelsynk.se/" },
          { label: "Design by Sindemark", url: "https://sindemark.com/uppdrag/enkelsynk" },
        ],
      },
      {
        id: "mr-overview",
        name: "MR Overview",
        summary: "Review reports for agent-written changes",
        description:
          "Generates a self-contained HTML report that ties the exact Git changes to a zoomable system map, requirements, AI review notes and captured evidence, so reviewing a large agent-made change doesn't mean drowning in diffs.",
        aiShare: "agent",
        aiNote: "Built with agents",
        stack: ["TypeScript", "Node.js", "Git"],
        links: [],
      },
      {
        id: "skills",
        name: "Agent skills",
        summary: "Open-source skills for coding agents",
        description:
          "Reusable, opinionated skills in the open Agent Skills format, such as the code-style rules I give every agent. Install them with npx skills add webjocke/skills.",
        aiShare: "hybrid",
        aiNote: "Written together with agents",
        stack: ["SKILL.md", "Markdown"],
        links: [{ label: "github.com/webjocke/skills", url: "https://github.com/webjocke/skills" }],
      },
      {
        id: "platform",
        name: "Self-hosted platform",
        summary: "My own production environment",
        description:
          "A Mac mini M4 running Linux VMs and Docker, managed with Ansible and Ansible Vault, with Caddy in front. It hosts Sizable, Enkelsynk and a static-site service on sizable.dev that agents can publish to. This site included.",
        aiShare: "hybrid",
        aiNote: "Designed by me, much of it written by agents",
        stack: ["Ansible", "Docker", "Caddy", "Linux", "Lima"],
        links: [],
      },
      {
        id: "redmine-mcp",
        name: "Redmine & GitLab MCP",
        summary: "Letting agents pick up real tickets",
        description:
          "An MCP server and workflow that let a coding agent take the next Redmine ticket, move it to In progress, branch from main, implement the fix and hand it over as a GitLab merge request for human review.",
        aiShare: "agent",
        aiNote: "Built with agents",
        stack: ["TypeScript", "MCP", "Redmine", "GitLab"],
        links: [],
      },
      {
        id: "pollwell",
        name: "PollWell",
        summary: "Live polls for company events",
        description:
          "An open-source poll site made for internal events at LearningWell, where the audience answers questions live from their phones. Runs on Cloudflare Workers and Durable Objects.",
        aiShare: "hybrid",
        aiNote: "Hand-written with AI assistance",
        stack: ["TypeScript", "Cloudflare Workers", "Durable Objects"],
        links: [{ label: "GitHub", url: "https://github.com/webjocke/pollwell" }],
      },
      {
        id: "zeijlon",
        name: "Zeijlon Systems website",
        summary: "Client work through Sizable AB",
        description: "A company website for Zeijlon Systems, built through Sizable AB in 2015.",
        aiShare: "hand",
        aiNote: "Written before agents",
        stack: ["HTML", "CSS", "JavaScript"],
        links: [],
      },
      {
        id: "small",
        name: "Arduino & small tools",
        summary: "Small things, written by hand",
        description:
          "multiClick, an Arduino library for single, double and long button presses. A Python bridge from CAN bus to keypresses. A Google Photos slideshow card for Home Assistant. A batch tool that puts an overlay image on every image in a folder.",
        aiShare: "hand",
        aiNote: "Written before agents",
        stack: ["C++", "Arduino", "Python", "Home Assistant"],
        links: [{ label: "github.com/webjocke", url: "https://github.com/webjocke" }],
      },
    ],
  },
  experience: {
    kicker: "Experience",
    title: "CV in brief",
    lead: "The short version. The long version is on LinkedIn.",
    items: [
      {
        period: "Apr 2023 – now",
        role: "System developer (full-stack)",
        org: "LearningWell",
        orgUrl: "https://www.learningwell.se/",
        description:
          "Full-time, hybrid in Nyköping. Full-stack development in an agile team, from database to UI, along with product planning and estimation.",
        tags: ["C#", ".NET", "React", "TypeScript", "MSSQL", "Azure DevOps", "RabbitMQ"],
      },
      {
        period: "Mar 2015 – now",
        role: "CEO & founder",
        org: "Sizable AB",
        orgUrl: "https://sizable.se/",
        description:
          "I run the Sizable electronics store on my own e-commerce platform: development, operations, integrations and customer service. Sizable AB is registered for F-tax, so I can also take on contract work through it.",
        tags: ["TypeScript", "PostgreSQL", "Docker", "Ansible"],
      },
    ],
    education: {
      label: "Education",
      text: "Programming studies at Linköping University (2016–2018). Information technology at Realgymnasiet (2013–2016). Certified in HTML5 Application Development Fundamentals (Certiport).",
    },
    languages: { label: "Languages", text: "Swedish (native) and English (daily, fluent)." },
    linkedinCta: "LinkedIn",
    githubCta: "GitHub",
  },
  toolbox: {
    kicker: "Toolbox",
    title: "Tools I use",
    lead: "Grouped by area and marked by how often I use them. That's more honest than percentage bars.",
    legend: { daily: "Daily", regular: "Regularly", past: "Earlier / when needed" },
    groups: [
      {
        name: "AI & agentic",
        items: [
          { name: "Claude Code", freq: "daily" },
          { name: "Codex", freq: "daily" },
          { name: "T3 Code", freq: "daily" },
          { name: "AGENTS.md & context design", freq: "daily" },
          { name: "Parallel worktrees", freq: "daily" },
          { name: "MCP servers", freq: "regular" },
          { name: "Agent Skills", freq: "regular" },
          { name: "Multi-agent review", freq: "regular" },
        ],
      },
      {
        name: "Languages",
        items: [
          { name: "TypeScript", freq: "daily" },
          { name: "JavaScript", freq: "daily" },
          { name: "C#", freq: "regular" },
          { name: "SQL", freq: "regular" },
          { name: "Bash", freq: "regular" },
          { name: "Go", freq: "past" },
          { name: "C++ (Arduino)", freq: "past" },
          { name: "PHP", freq: "past" },
          { name: "Python", freq: "past" },
        ],
      },
      {
        name: "Frameworks & runtimes",
        items: [
          { name: "Bun", freq: "daily" },
          { name: "Node.js", freq: "daily" },
          { name: "React", freq: "daily" },
          { name: "Effect TS", freq: "regular" },
          { name: ".NET", freq: "regular" },
          { name: "Next.js", freq: "regular" },
          { name: "WordPress", freq: "past" },
        ],
      },
      {
        name: "Data & messaging",
        items: [
          { name: "PostgreSQL", freq: "daily" },
          { name: "MSSQL", freq: "regular" },
          { name: "RabbitMQ", freq: "regular" },
          { name: "MySQL", freq: "past" },
          { name: "Cloudflare KV & Durable Objects", freq: "past" },
        ],
      },
      {
        name: "Cloud, ops & OS",
        items: [
          { name: "Docker & Compose", freq: "daily" },
          { name: "Linux", freq: "daily" },
          { name: "macOS", freq: "daily" },
          { name: "Azure", freq: "regular" },
          { name: "Ansible", freq: "regular" },
          { name: "Caddy", freq: "regular" },
          { name: "Windows Server", freq: "regular" },
          { name: "VMware", freq: "past" },
          { name: "Cloudflare", freq: "past" },
          { name: "Google Cloud", freq: "past" },
        ],
      },
      {
        name: "Networking",
        items: [
          { name: "HTTP & REST", freq: "daily" },
          { name: "TCP/IP", freq: "regular" },
          { name: "DNS", freq: "regular" },
          { name: "TLS", freq: "regular" },
          { name: "WebSockets", freq: "regular" },
          { name: "SFTP", freq: "past" },
          { name: "CAN bus", freq: "past" },
        ],
      },
      {
        name: "Collaboration & DevOps",
        items: [
          { name: "Git", freq: "daily" },
          { name: "GitHub", freq: "daily" },
          { name: "GitLab", freq: "regular" },
          { name: "Azure DevOps", freq: "regular" },
          { name: "CI/CD", freq: "regular" },
          { name: "Redmine", freq: "regular" },
        ],
      },
      {
        name: "Integrations",
        items: [
          { name: "Shopify" },
          { name: "Klarna" },
          { name: "Spiris" },
          { name: "Fortnox" },
          { name: "Bokio" },
          { name: "Algolia" },
          { name: "Brevo" },
          { name: "Shipmondo" },
        ],
      },
      {
        name: "Ways of working",
        items: [
          { name: "Agile teamwork", freq: "daily" },
          { name: "Product planning", freq: "daily" },
          { name: "Realistic estimates", freq: "daily" },
          { name: "Requirements analysis", freq: "regular" },
          { name: "Code review", freq: "daily" },
          { name: "Troubleshooting", freq: "daily" },
        ],
      },
      {
        name: "Spoken languages",
        items: [
          { name: "Swedish (native)", freq: "daily" },
          { name: "English (fluent)", freq: "daily" },
        ],
      },
    ],
    note: "Not a complete list. If something's missing, I've probably touched it or can pick it up quickly.",
  },
  contact: {
    kicker: "Contact",
    title: "Shall we build something together?",
    lead: "I'm open to both employment and contract work. Send me an e-mail about your team and what you're building.",
    rows: [
      { label: "Open to", value: "Employment or contract work (through Sizable AB, registered for F-tax)" },
      { label: "Remote", value: "Fully remote, also for companies outside Sweden. I work in CET/CEST." },
      {
        label: "Hybrid",
        value:
          "Office days in Östergötland, Sörmland or Stockholm. Up to about 1.5 hours from Nyköping works once a week.",
      },
      { label: "Start", value: "Flexible. Let's talk." },
      { label: "Languages", value: "Swedish and English, every day." },
    ],
    emailCta: "E-mail me",
    emailSubject: "Hello from joakimjohansson.se",
    elsewhere: "Also on",
    mapTitle: "Where I can work from",
    mapLabels: { near: "≈ 45 min", far: "≈ 1.5 h · once a week", remote: "Remote: anywhere", sea: "Baltic Sea" },
  },
  colophon: {
    title: "Built with agents",
    text: "This site was designed and built in parallel agent threads in T3 Code, then reviewed by me. The source is on GitHub.",
    linkLabel: "View the source",
  },
  footer: {
    tagline: "Full-stack developer in Nyköping, Sweden · Sizable AB",
    rights: "© 2026 Joakim Johansson",
  },
  uses: {
    kicker: "Uses",
    title: "The setup behind the agents",
    lead: "The tools and conventions I use to run several coding agents at once without losing control.",
    updated: "Updated December 2026",
    groups: [
      {
        title: "Agents",
        items: [
          { name: "Claude Code", description: "My main agent for most tasks, in the terminal and inside T3 Code." },
          { name: "Codex", description: "A second agent for parallel work and second opinions on well-scoped tasks." },
          {
            name: "T3 Code",
            description: "Where I run many agent threads side by side, each in its own worktree, and switch between them.",
          },
          { name: "Models", description: "Claude models for most work and OpenAI models through Codex, chosen per task." },
        ],
      },
      {
        title: "Context & guardrails",
        items: [
          {
            name: "AGENTS.md / CLAUDE.md",
            description: "Instructions in every repository: conventions, how to test, and what an agent must never do.",
          },
          {
            name: "Agent skills",
            description: "Reusable know-how for code style, deploys, publishing static sites and bookkeeping. Some are open source.",
          },
          { name: "Hooks", description: "Every file an agent edits is formatted automatically." },
          {
            name: "MCP servers",
            description: "Give agents access to issue trackers (Redmine, GitLab), bookkeeping (Spiris), design (Figma) and documentation.",
          },
        ],
      },
      {
        title: "Hardware & hosting",
        items: [
          { name: "Mac", description: "macOS for all development." },
          { name: "Mac mini M4", description: "Production server at home: Linux VMs through Lima, Docker and Caddy." },
          { name: "sizable.dev", description: "My static-site service. Agents publish test sites like this one over SFTP." },
        ],
      },
      {
        title: "Runtime & tooling",
        items: [
          { name: "Bun", description: "Default runtime, package manager and bundler for TypeScript projects." },
          { name: "Git & GitHub CLI", description: "Branches, worktrees and pull requests. Agents use gh too." },
          { name: "Docker Compose", description: "Every service runs the same way locally and in production." },
          { name: "Ansible & Vault", description: "Infrastructure as code. Secrets are encrypted, and only a human types the password." },
        ],
      },
    ],
    back: "Back to the start page",
  },
}

const sv: Content = {
  lang: "sv",
  locale: "sv_SE",
  meta: {
    title: "Joakim Johansson – Fullstack-utvecklare som bygger med AI-agenter",
    description:
      "Fullstack-utvecklare i Nyköping. Över tio år av handskriven kod, nu bygger jag mjukvara med parallella AI-agenter (Claude Code, Codex och T3 Code) och granskar allt som levereras. Öppen för anställning eller konsultuppdrag, remote eller hybrid.",
    usesTitle: "Uses – Joakim Johansson",
    usesDescription: "Verktygen, agenterna och uppsättningen bakom Joakim Johanssons agentiska arbetssätt.",
    ogImageAlt: "Joakim Johansson, fullstack-utvecklare som bygger med AI-agenter",
  },
  ui: {
    nav: {
      workflow: "Arbetssätt",
      projects: "Projekt",
      experience: "Erfarenhet",
      toolbox: "Verktyg",
      contact: "Kontakt",
      uses: "Uses",
      home: "Start",
    },
    skipToContent: "Hoppa till innehållet",
    menu: "Meny",
    closeMenu: "Stäng menyn",
    switchLanguage: "Switch language to English",
    otherLanguage: "English",
    otherLanguageShort: "EN",
    themeToggle: "Växla mellan ljust och mörkt tema",
    available: "Tillgänglig",
    backToTop: "Till toppen",
    threadStatus: { running: "kör", review: "granskas", done: "klar", planning: "planerar" },
  },
  person: {
    role: "Fullstack-utvecklare",
    location: "Nyköping",
    locationShort: "Nyköping",
  },
  hero: {
    availability: "Tillgänglig för anställning & konsultuppdrag",
    titleLines: ["En utvecklare.", "Flera agenter.", "Ett ansvar."],
    lead: "Jag har skrivit kod för hand i över tio år. I dag kör jag flera AI-agenter parallellt och står själv för arkitekturen, granskningen och allt som når produktion.",
    primaryCta: "Se hur jag jobbar",
    secondaryCta: "Anlita mig",
    disciplines: "Fullstack · Agentisk utveckling · Nyköping",
    threads: [
      {
        agent: "Claude Code",
        branch: "feat/kontakt-karta",
        status: "running",
        lines: ["Läser AGENTS.md", "Planerar 3 ändringar", "Skriver tester… 12/14 gröna"],
        progress: 0.7,
      },
      {
        agent: "Codex",
        branch: "fix/moms-avrundning",
        status: "done",
        lines: ["Återskapade felet i fakturasumman", "Avrundningen rättad, test tillagt", "PR #212 öppnad ✓"],
        progress: 1,
      },
      {
        agent: "T3 Code",
        branch: "review/pr-211",
        status: "review",
        lines: ["Granskning med fräscha ögon", "2 fynd · 1 bekräftat", "Väntar på Joakim"],
        progress: 0.45,
      },
      {
        agent: "Claude Code",
        branch: "docs/agents-md",
        status: "planning",
        lines: ["Samlar repots konventioner", "Skissar regler för deploy"],
        progress: 0.2,
      },
    ],
  },
  approach: {
    kicker: "Inte vibe coding",
    title: "Agenterna skriver mycket av koden. Jag är fortfarande ingenjören.",
    lead: "Vibe coding är när ingen läser koden. Så jobbar inte jag. Jag använder agenter för att bygga snabbare, och jag läser, granskar och tar ansvar för allt som levereras.",
    scale: [
      { label: "Traditionell utveckling", note: "Människor skriver varje rad för hand." },
      { label: "Agentisk utveckling", note: "Agenter skriver kod. En utvecklare planerar, granskar och äger resultatet." },
      { label: "Vibe coding", note: "Prompta, acceptera, leverera. Ingen läser koden." },
    ],
    meIndex: 1,
    meLabel: "Här jobbar jag",
  },
  workflow: {
    kicker: "Arbetssätt",
    title: "Så bygger jag mjukvara i dag",
    lead: "Jag skriver mindre kod för hand än förr, men jag tänker mer på den. Jag delar upp jobbet, kör flera agenter parallellt i egna worktrees och granskar allt innan det når main.",
    whoLabels: { me: "Jag", agents: "Agenter", both: "Tillsammans" },
    exampleLabel: "Exempel",
    steps: [
      {
        who: "me",
        title: "Förstå",
        summary: "Krav, avgränsning och en plan",
        detail:
          "Innan någon agent börjar ser jag till att förstå problemet: vem det är för, hur ”klart” ser ut och vad som inte får gå sönder. Stora uppgifter delas upp i bitar som kan köras var för sig.",
        example:
          "”Dela upp fakturaexporten i tre uppgifter: datahämtning, PDF-layout och e-postutskick. Varje uppgift får en egen gren och en egen definition av klart.”",
      },
      {
        who: "me",
        title: "Brief",
        summary: "Kontext som agenten inte kan gissa",
        detail:
          "En agent vet bara det du berättar. Varje repo har en AGENTS.md med konventioner, skyddsräcken och hur man kör saker, och återkommande kunskap ligger i återanvändbara skills.",
        example:
          "Ur en av mina AGENTS.md: ”Att planera, granska, rätta eller pusha ger inte tillstånd att deploya till produktion.”",
      },
      {
        who: "agents",
        title: "Parallellt",
        summary: "Claude Code, Codex och T3 Code i separata worktrees",
        detail:
          "Oberoende uppgifter körs samtidigt i isolerade git-worktrees, så agenterna aldrig trampar på varandra. Jag väljer verktyg och modell efter uppgiften.",
        example:
          "En vanlig eftermiddag: en ny funktion, en buggfix, en beroendeuppgradering och en utredning. Fyra trådar, en jag.",
      },
      {
        who: "both",
        title: "Granska",
        summary: "Först en fräsch agent, sedan jag",
        detail:
          "En separat granskningsagent som inte har sett det ursprungliga resonemanget letar buggar först. Sedan läser jag varje diff själv. Kod som låter säker granskas lika noga som allt annat.",
        example:
          "Ett typiskt fynd: ”Omförsöksloopen skickar mejlet igen vid timeout, så en kund kan få samma faktura två gånger.” Bekräftat, rättat, test tillagt.",
      },
      {
        who: "both",
        title: "Verifiera",
        summary: "Tester, en riktig webbläsare och CI",
        detail:
          "”Det kompilerar” betyder inte klart. Ändringar verifieras där de körs: tester, typkontroll, den faktiska sidan i en webbläsare, konsolen och loggarna.",
        example: "Ändringar i frontend öppnas på en lokal server och klickas igenom innan jag kallar dem klara.",
      },
      {
        who: "me",
        title: "Leverera",
        summary: "Pull request, merge och deploy, efter mitt OK",
        detail:
          "Agenter kan förbereda en release, men deploy till produktion och allt som inte går att ångra kräver mitt uttryckliga godkännande. Hemligheter kommer aldrig in i en agents kontext.",
        example: "Mina deployer kräver ett Ansible Vault-lösenord som bara jag skriver in. Ingen agent ser det.",
      },
    ],
    boardTitle: "En vanlig dag, i trådar",
    boardLead: "Varje kort är en agenttråd. Jag rör mig mellan dem: svarar på frågor, granskar och mergar.",
    board: [
      {
        kind: "funktion",
        title: "Kontaktkarta",
        agent: "Claude Code",
        branch: "feat/kontakt-karta",
        status: "running",
        lines: ["Skriver tester… 12/14"],
        progress: 0.7,
      },
      {
        kind: "buggfix",
        title: "Momsavrundning",
        agent: "Codex",
        branch: "fix/moms-avrundning",
        status: "done",
        lines: ["PR #212 öppnad"],
        progress: 1,
      },
      {
        kind: "granskning",
        title: "PR #211",
        agent: "T3 Code",
        branch: "review/pr-211",
        status: "review",
        lines: ["2 fynd · 1 bekräftat"],
        progress: 0.45,
      },
      {
        kind: "utredning",
        title: "Nytt betal-API",
        agent: "Codex",
        branch: "spike/betalningar",
        status: "planning",
        lines: ["Läser API-dokumentationen"],
        progress: 0.2,
      },
      {
        kind: "underhåll",
        title: "Beroendeuppgradering",
        agent: "Claude Code",
        branch: "chore/deps",
        status: "running",
        lines: ["Typkontrollen går igenom"],
        progress: 0.55,
      },
      {
        kind: "dokumentation",
        title: "Regler för deploy",
        agent: "Claude Code",
        branch: "docs/agents-md",
        status: "done",
        lines: ["Mergad"],
        progress: 1,
      },
    ],
  },
  journey: {
    kicker: "Om mig",
    title: "Handskriven kod i över tio år. Sedan fastnade jag.",
    lead: "Jag började programmera på gymnasiet, grundade mitt eget bolag medan jag fortfarande gick där, byggde en e-handelsplattform från grunden och har de senaste åren skrivit C# och TypeScript för hand som systemutvecklare i ett team.",
    items: [
      { when: "2013–16", text: "Informationsteknik på Realgymnasiet: programmering, webbutveckling och videoproduktion." },
      { when: "2015", text: "Grundade Sizable AB medan jag fortfarande gick i skolan och sålde elektronik på Tradera." },
      { when: "2016–18", text: "Programmeringsstudier vid Linköpings universitet." },
      { when: "2018", text: "Valde att bygga Sizables egen e-handelsplattform från grunden." },
      {
        when: "2023",
        text: "Systemutvecklare på LearningWell: fullstack i ett agilt team med C#/.NET, TypeScript, React, MSSQL och Azure DevOps.",
      },
      { when: "2024–25", text: "Fast: från autocomplete till att Claude Code och Codex gör riktigt arbete.", highlight: true },
      { when: "2026", text: "Dirigent: flera parallella agenttrådar i T3 Code, varje dag.", highlight: true },
    ],
    quote:
      "Jag är ingen AI-guru. Jag är en vanlig utvecklare som har skrivit väldigt mycket kod för hand, och just därför märker jag när en agent är ute och cyklar.",
    personal:
      "Jag bor i Nyköping, ungefär en timme söder om Stockholm, och pysslar fortfarande med elektronik och hemautomation på fritiden.",
    photoAlt: "Porträtt av Joakim Johansson",
  },
  pitfalls: {
    kicker: "Fallgroparna",
    title: "AI är framtiden. Men det är ingen autopilot.",
    lead: "Jag tror starkt på agentisk utveckling. Just därför tar jag fallgroparna på allvar.",
    items: [
      {
        title: "Självsäkra fel",
        quote: "En agent låter lika säker när den har fel.",
        answer: "Tester först, verifiering i riktig miljö och granskning av en agent som inte har sett min slutsats.",
      },
      {
        title: "Tappad kontext",
        quote: "En agent vet bara det du berättar.",
        answer: "En AGENTS.md i varje repo, återanvändbara skills och korta, avgränsade briefar.",
      },
      {
        title: "Granskningsskuld",
        quote: "Mer kod snabbare betyder mer att granska.",
        answer: "Små pull requests, genererade granskningsrapporter, och jag läser varje diff.",
      },
      {
        title: "Överbyggda lösningar",
        quote: "Agenter älskar abstraktioner.",
        answer: "Nedskrivna stilregler: minimal indirection, lokal logik och datamodeller som speglar verkligheten.",
      },
      {
        title: "Säkerhet",
        quote: "En agent kan läcka en nyckel eller deploya fel sak.",
        answer: "Inga hemligheter i kontexten, vault-lösenord stannar hos mig och deploy kräver mitt uttryckliga OK.",
      },
      {
        title: "Förlorad förståelse",
        quote: "Den som slutar läsa koden slutar förstå systemet.",
        answer: "Jag äger arkitekturen och kan förklara varje rad som körs i produktion.",
      },
    ],
  },
  aiStance: {
    kicker: "AI på jobbet",
    title: "Jag söker ett team som tror på AI",
    paragraphs: [
      "Jag vill jobba någonstans där AI-stödd utveckling ses som framtiden, inte som en risk att minimera. Ett team som vill längre: mer parallellt arbete, bättre verktyg och skarpare granskning. Där gör jag mest nytta.",
      "Att tro på AI betyder också att hantera det ansvarsfullt.",
    ],
    pointsTitle: "Med er kod gör jag så här:",
    points: [
      "Jag följer er AI-policy och använder de verktyg och konton ni har godkänt.",
      "Jag lägger aldrig hemligheter, inloggningsuppgifter eller kunddata i prompts.",
      "En människa, jag, ansvarar för granskning, merge och deploy.",
      "Jag kan förklara och ta ansvar för varje rad jag levererar.",
    ],
  },
  projects: {
    kicker: "Projekt",
    title: "Saker jag har byggt, med och utan agenter",
    lead: "Varje projekt är märkt med hur mycket av det agenter har skrivit. Det är ärligt, och brukar sätta igång ett bra samtal.",
    legend: { hand: "Handskriven", hybrid: "Hybrid", agent: "Agentbyggd" },
    linksLabel: "Länkar",
    items: [
      {
        id: "sizable",
        name: "Sizable",
        summary: "Min egen e-handelsplattform och elektronikbutik",
        description:
          "En webbutik för elektronikhobbyister och proffs i Sverige, som körs på en e-handelsplattform jag byggt från grunden: butik, admin, betalningar, frakt och bokföringsintegrationer. Den började på Google Cloud, flyttade till Cloudflare Workers och körs nu på min egen server med PostgreSQL. Den senaste flytten gjorde agenter.",
        aiShare: "hybrid",
        aiNote: "Handskriven plattform, flytt med hjälp av agenter",
        stack: ["TypeScript", "Node.js", "PostgreSQL", "Caddy", "Klarna", "Shipmondo"],
        stats: [
          { value: "4,8/5", label: "på Trustpilot" },
          { value: "2 000+", label: "skickade ordrar" },
          { value: "500+", label: "produkter" },
        ],
        links: [
          { label: "sizable.se", url: "https://sizable.se/" },
          { label: "Omdömen på Trustpilot", url: "https://se.trustpilot.com/review/sizable.se" },
        ],
        featured: true,
      },
      {
        id: "enkelsynk",
        name: "Enkelsynk",
        summary: "Bokföringssynk för svenska företag",
        description:
          "Synkar försäljning från Shopify, Quickbutik och Sizable till Spiris, Fortnox eller Bokio, så att bokföringen håller sig själv uppdaterad. En webbapp i Bun och React, en separat worker-tjänst och PostgreSQL. Grafisk design av David Sindemark.",
        aiShare: "agent",
        aiNote: "Byggd med agenter, granskad av mig",
        stack: ["Bun", "React", "Effect TS", "PostgreSQL", "Docker"],
        links: [
          { label: "enkelsynk.se", url: "https://enkelsynk.se/" },
          { label: "Design av Sindemark", url: "https://sindemark.com/uppdrag/enkelsynk" },
        ],
      },
      {
        id: "mr-overview",
        name: "MR Overview",
        summary: "Granskningsrapporter för kod som agenter skrivit",
        description:
          "Skapar en fristående HTML-rapport som kopplar de exakta Git-ändringarna till en zoombar systemkarta, krav, AI-granskning och insamlade bevis, så att granskningen av en stor ändring inte drunknar i diffar.",
        aiShare: "agent",
        aiNote: "Byggd med agenter",
        stack: ["TypeScript", "Node.js", "Git"],
        links: [],
      },
      {
        id: "skills",
        name: "Agent skills",
        summary: "Skills för kodagenter, som öppen källkod",
        description:
          "Återanvändbara skills i det öppna Agent Skills-formatet, till exempel de stilregler jag ger varje agent. Installera dem med npx skills add webjocke/skills.",
        aiShare: "hybrid",
        aiNote: "Skrivna tillsammans med agenter",
        stack: ["SKILL.md", "Markdown"],
        links: [{ label: "github.com/webjocke/skills", url: "https://github.com/webjocke/skills" }],
      },
      {
        id: "platform",
        name: "Egen driftplattform",
        summary: "Min egen produktionsmiljö",
        description:
          "En Mac mini M4 med Linux-VM:ar och Docker, som styrs med Ansible och Ansible Vault och har Caddy framför. Den kör Sizable, Enkelsynk och en tjänst för statiska sajter på sizable.dev som agenter kan publicera till. Den här sajten också.",
        aiShare: "hybrid",
        aiNote: "Designad av mig, till stor del skriven av agenter",
        stack: ["Ansible", "Docker", "Caddy", "Linux", "Lima"],
        links: [],
      },
      {
        id: "redmine-mcp",
        name: "Redmine & GitLab-MCP",
        summary: "Låter agenter ta riktiga ärenden",
        description:
          "En MCP-server och ett arbetsflöde som låter en kodagent ta nästa ärende i Redmine, flytta det till Pågående, skapa en gren från main, implementera rättningen och lämna över den som en merge request i GitLab för mänsklig granskning.",
        aiShare: "agent",
        aiNote: "Byggd med agenter",
        stack: ["TypeScript", "MCP", "Redmine", "GitLab"],
        links: [],
      },
      {
        id: "pollwell",
        name: "PollWell",
        summary: "Liveomröstningar för företagsevent",
        description:
          "En omröstningssajt med öppen källkod, gjord för interna event på LearningWell, där publiken svarar på frågor direkt från mobilen. Körs på Cloudflare Workers och Durable Objects.",
        aiShare: "hybrid",
        aiNote: "Handskriven med AI-stöd",
        stack: ["TypeScript", "Cloudflare Workers", "Durable Objects"],
        links: [{ label: "GitHub", url: "https://github.com/webjocke/pollwell" }],
      },
      {
        id: "zeijlon",
        name: "Zeijlon Systems webbplats",
        summary: "Kunduppdrag via Sizable AB",
        description: "En företagswebbplats för Zeijlon Systems, byggd via Sizable AB 2015.",
        aiShare: "hand",
        aiNote: "Skriven före agenterna",
        stack: ["HTML", "CSS", "JavaScript"],
        links: [],
      },
      {
        id: "small",
        name: "Arduino & småverktyg",
        summary: "Små saker, skrivna för hand",
        description:
          "multiClick, ett Arduino-bibliotek för enkel-, dubbel- och långtryck. En Python-brygga från CAN-bus till tangenttryck. Ett bildspelskort med Google Foto för Home Assistant. Ett verktyg som lägger en överläggsbild på alla bilder i en mapp.",
        aiShare: "hand",
        aiNote: "Skrivna före agenterna",
        stack: ["C++", "Arduino", "Python", "Home Assistant"],
        links: [{ label: "github.com/webjocke", url: "https://github.com/webjocke" }],
      },
    ],
  },
  experience: {
    kicker: "Erfarenhet",
    title: "CV i korthet",
    lead: "Den korta versionen. Den långa finns på LinkedIn.",
    items: [
      {
        period: "apr 2023 – nu",
        role: "Systemutvecklare (fullstack)",
        org: "LearningWell",
        orgUrl: "https://www.learningwell.se/",
        description:
          "Heltid, hybrid i Nyköping. Fullstack-utveckling i ett agilt team, från databas till gränssnitt, tillsammans med produktplanering och tidsuppskattning.",
        tags: ["C#", ".NET", "React", "TypeScript", "MSSQL", "Azure DevOps", "RabbitMQ"],
      },
      {
        period: "mar 2015 – nu",
        role: "VD & grundare",
        org: "Sizable AB",
        orgUrl: "https://sizable.se/",
        description:
          "Jag driver elektronikbutiken Sizable på min egen e-handelsplattform: utveckling, drift, integrationer och kundservice. Sizable AB har F-skatt, så jag kan även ta konsultuppdrag genom bolaget.",
        tags: ["TypeScript", "PostgreSQL", "Docker", "Ansible"],
      },
    ],
    education: {
      label: "Utbildning",
      text: "Programmering vid Linköpings universitet (2016–2018). Informationsteknik på Realgymnasiet (2013–2016). Certifierad i HTML5 Application Development Fundamentals (Certiport).",
    },
    languages: { label: "Språk", text: "Svenska (modersmål) och engelska (dagligen, flytande)." },
    linkedinCta: "LinkedIn",
    githubCta: "GitHub",
  },
  toolbox: {
    kicker: "Verktyg",
    title: "Verktyg jag använder",
    lead: "Grupperade efter område och märkta efter hur ofta jag använder dem. Det är ärligare än procentstaplar.",
    legend: { daily: "Dagligen", regular: "Regelbundet", past: "Tidigare / vid behov" },
    groups: [
      {
        name: "AI & agentiskt",
        items: [
          { name: "Claude Code", freq: "daily" },
          { name: "Codex", freq: "daily" },
          { name: "T3 Code", freq: "daily" },
          { name: "AGENTS.md & kontextdesign", freq: "daily" },
          { name: "Parallella worktrees", freq: "daily" },
          { name: "MCP-servrar", freq: "regular" },
          { name: "Agent Skills", freq: "regular" },
          { name: "Granskning med flera agenter", freq: "regular" },
        ],
      },
      {
        name: "Programspråk",
        items: [
          { name: "TypeScript", freq: "daily" },
          { name: "JavaScript", freq: "daily" },
          { name: "C#", freq: "regular" },
          { name: "SQL", freq: "regular" },
          { name: "Bash", freq: "regular" },
          { name: "Go", freq: "past" },
          { name: "C++ (Arduino)", freq: "past" },
          { name: "PHP", freq: "past" },
          { name: "Python", freq: "past" },
        ],
      },
      {
        name: "Ramverk & runtimes",
        items: [
          { name: "Bun", freq: "daily" },
          { name: "Node.js", freq: "daily" },
          { name: "React", freq: "daily" },
          { name: "Effect TS", freq: "regular" },
          { name: ".NET", freq: "regular" },
          { name: "Next.js", freq: "regular" },
          { name: "WordPress", freq: "past" },
        ],
      },
      {
        name: "Data & meddelanden",
        items: [
          { name: "PostgreSQL", freq: "daily" },
          { name: "MSSQL", freq: "regular" },
          { name: "RabbitMQ", freq: "regular" },
          { name: "MySQL", freq: "past" },
          { name: "Cloudflare KV & Durable Objects", freq: "past" },
        ],
      },
      {
        name: "Moln, drift & OS",
        items: [
          { name: "Docker & Compose", freq: "daily" },
          { name: "Linux", freq: "daily" },
          { name: "macOS", freq: "daily" },
          { name: "Azure", freq: "regular" },
          { name: "Ansible", freq: "regular" },
          { name: "Caddy", freq: "regular" },
          { name: "Windows Server", freq: "regular" },
          { name: "VMware", freq: "past" },
          { name: "Cloudflare", freq: "past" },
          { name: "Google Cloud", freq: "past" },
        ],
      },
      {
        name: "Nätverk",
        items: [
          { name: "HTTP & REST", freq: "daily" },
          { name: "TCP/IP", freq: "regular" },
          { name: "DNS", freq: "regular" },
          { name: "TLS", freq: "regular" },
          { name: "WebSockets", freq: "regular" },
          { name: "SFTP", freq: "past" },
          { name: "CAN-bus", freq: "past" },
        ],
      },
      {
        name: "Samarbete & DevOps",
        items: [
          { name: "Git", freq: "daily" },
          { name: "GitHub", freq: "daily" },
          { name: "GitLab", freq: "regular" },
          { name: "Azure DevOps", freq: "regular" },
          { name: "CI/CD", freq: "regular" },
          { name: "Redmine", freq: "regular" },
        ],
      },
      {
        name: "Integrationer",
        items: [
          { name: "Shopify" },
          { name: "Klarna" },
          { name: "Spiris" },
          { name: "Fortnox" },
          { name: "Bokio" },
          { name: "Algolia" },
          { name: "Brevo" },
          { name: "Shipmondo" },
        ],
      },
      {
        name: "Arbetssätt",
        items: [
          { name: "Agilt teamarbete", freq: "daily" },
          { name: "Produktplanering", freq: "daily" },
          { name: "Realistisk tidsuppskattning", freq: "daily" },
          { name: "Kravanalys", freq: "regular" },
          { name: "Kodgranskning", freq: "daily" },
          { name: "Felsökning", freq: "daily" },
        ],
      },
      {
        name: "Talade språk",
        items: [
          { name: "Svenska (modersmål)", freq: "daily" },
          { name: "Engelska (flytande)", freq: "daily" },
        ],
      },
    ],
    note: "Listan är inte komplett. Saknas något har jag förmodligen rört vid det, eller kan lära mig det snabbt.",
  },
  contact: {
    kicker: "Kontakt",
    title: "Ska vi bygga något tillsammans?",
    lead: "Jag är öppen för både anställning och konsultuppdrag. Skicka ett mejl om ert team och vad ni bygger.",
    rows: [
      { label: "Öppen för", value: "Anställning eller konsultuppdrag (via Sizable AB, som har F-skatt)" },
      { label: "Remote", value: "Helt på distans, även för företag utanför Sverige. Jag jobbar i svensk tid (CET/CEST)." },
      {
        label: "Hybrid",
        value:
          "Kontorsdagar i Östergötland, Sörmland eller Stockholm. Upp till ca 1,5 timme från Nyköping fungerar en dag i veckan.",
      },
      { label: "Start", value: "Flexibel. Hör av dig så pratar vi." },
      { label: "Språk", value: "Svenska och engelska, varje dag." },
    ],
    emailCta: "Mejla mig",
    emailSubject: "Hej via joakimjohansson.se",
    elsewhere: "Finns även på",
    mapTitle: "Var jag kan jobba",
    mapLabels: { near: "≈ 45 min", far: "≈ 1,5 h · en dag/vecka", remote: "Remote: var som helst", sea: "Östersjön" },
  },
  colophon: {
    title: "Byggd med agenter",
    text: "Den här sajten designades och byggdes i parallella agenttrådar i T3 Code och granskades sedan av mig. Källkoden finns på GitHub.",
    linkLabel: "Se källkoden",
  },
  footer: {
    tagline: "Fullstack-utvecklare i Nyköping · Sizable AB",
    rights: "© 2026 Joakim Johansson",
  },
  uses: {
    kicker: "Uses",
    title: "Uppsättningen bakom agenterna",
    lead: "Verktygen och konventionerna jag använder för att köra flera kodagenter samtidigt utan att tappa kontrollen.",
    updated: "Uppdaterad december 2026",
    groups: [
      {
        title: "Agenter",
        items: [
          { name: "Claude Code", description: "Min huvudagent för de flesta uppgifter, i terminalen och i T3 Code." },
          { name: "Codex", description: "En andra agent för parallellt arbete och second opinions på väl avgränsade uppgifter." },
          {
            name: "T3 Code",
            description: "Där jag kör många agenttrådar sida vid sida, var och en i sin egen worktree, och växlar mellan dem.",
          },
          { name: "Modeller", description: "Claude-modeller för det mesta och OpenAI-modeller via Codex, valda efter uppgift." },
        ],
      },
      {
        title: "Kontext & skyddsräcken",
        items: [
          {
            name: "AGENTS.md / CLAUDE.md",
            description: "Instruktioner i varje repo: konventioner, hur man testar och vad en agent aldrig får göra.",
          },
          {
            name: "Agent skills",
            description: "Återanvändbar kunskap om kodstil, deploy, publicering av statiska sajter och bokföring. En del är öppen källkod.",
          },
          { name: "Hooks", description: "Varje fil en agent ändrar formateras automatiskt." },
          {
            name: "MCP-servrar",
            description: "Ger agenter tillgång till ärendesystem (Redmine, GitLab), bokföring (Spiris), design (Figma) och dokumentation.",
          },
        ],
      },
      {
        title: "Hårdvara & hosting",
        items: [
          { name: "Mac", description: "macOS för all utveckling." },
          { name: "Mac mini M4", description: "Produktionsserver hemma: Linux-VM:ar via Lima, Docker och Caddy." },
          { name: "sizable.dev", description: "Min tjänst för statiska sajter. Agenter publicerar testsajter som den här via SFTP." },
        ],
      },
      {
        title: "Runtime & verktyg",
        items: [
          { name: "Bun", description: "Standardval för runtime, pakethantering och bundling i TypeScript-projekt." },
          { name: "Git & GitHub CLI", description: "Grenar, worktrees och pull requests. Agenterna använder också gh." },
          { name: "Docker Compose", description: "Varje tjänst körs likadant lokalt som i produktion." },
          { name: "Ansible & Vault", description: "Infrastruktur som kod. Hemligheter är krypterade och bara en människa skriver lösenordet." },
        ],
      },
    ],
    back: "Tillbaka till startsidan",
  },
}

export const content: Record<Lang, Content> = { en, sv }
