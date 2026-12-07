// Short copy for the v2 design. Kept deliberately brief: every section has a
// headline and at most a couple of sentences. The text talks about the work
// more than about the person.

import type { Lang } from "../../content.ts"

/** An agent thread in the hero. `next` is what I answer when it has finished. */
export interface Thread {
  title: string
  next: string
}

export interface ProjectCard {
  name: string
  text: string
  url: string
  image?: string
  /** Colour theme for cards without a screenshot. */
  tone?: "wall"
  glyph?: "skill"
}

/** A technology. `logo` names a file in ./logos; without one the name stands alone. */
export interface Tool {
  name: string
  logo?: string
}

export interface Copy {
  nav: { story: string; work: string; about: string; setup: string; contact: string }
  hero: { lines: [string, string, string]; lead: string; primary: string; secondary: string }
  threads: Thread[]
  story: { statement: string; chapters: { when: string; title: string; text: string }[] }
  projects: { title: string; lead: string; hint: string; cards: ProjectCard[] }
  sizable: {
    title: string
    text: string[]
    /** `stars` shows a rating as five stars next to the value. */
    stats: { value: string; label: string; stars?: number }[]
    visit: string
    reviews: string
  }
  about: {
    title: string
    text: string[]
    photoAlt: string
    toolsTitle: string
    tools: { label: string; items: Tool[] }[]
  }
  contact: {
    title: string
    lead: string
    terms: string[]
    email: string
    map: { title: string; sea: string }
  }
  setup: {
    title: string
    lead: string
    updated: string
    /** `logo` names a file in ./logos; without one the item shows its initials. */
    groups: { title: string; items: { name: string; text: string; logo?: string }[] }[]
  }
  footer: { source: string }
}

// The technologies are the same in both languages, apart from a few labels.
const tools = (labels: [string, string, string, string, string, string]): Copy["about"]["tools"] => [
  {
    label: labels[0],
    items: [
      { name: "T3 Code" },
      { name: "MCP", logo: "mcp" },
      { name: "Claude Code", logo: "claude" },
      { name: "Codex", logo: "codex" },
    ],
  },
  {
    label: labels[1],
    items: [
      { name: "TypeScript", logo: "typescript" },
      { name: "C#", logo: "csharp" },
      { name: ".NET", logo: "dotnet" },
      { name: "Go", logo: "go" },
      { name: "C++", logo: "cplusplus" },
      { name: "Arduino", logo: "arduino" },
      { name: "PHP", logo: "php" },
    ],
  },
  {
    label: labels[2],
    items: [
      { name: "Effect", logo: "effect" },
      { name: "Bun", logo: "bun" },
      { name: "React", logo: "react" },
      { name: "Next.js", logo: "nextjs" },
      { name: "Node", logo: "node" },
      { name: "WordPress", logo: "wordpress" },
    ],
  },
  {
    label: labels[3],
    items: [
      { name: "PostgreSQL", logo: "postgresql" },
      { name: "MSSQL", logo: "mssql" },
      { name: "RabbitMQ", logo: "rabbitmq" },
    ],
  },
  {
    label: labels[4],
    items: [
      { name: "Docker", logo: "docker" },
      { name: "Linux", logo: "linux" },
      { name: "Ansible", logo: "ansible" },
      { name: "Azure", logo: "azure" },
      { name: "Cloudflare", logo: "cloudflare" },
    ],
  },
  {
    label: labels[5],
    items: [
      { name: "GitHub", logo: "github" },
      { name: "GitLab", logo: "gitlab" },
      { name: "Azure DevOps", logo: "azuredevops" },
      { name: "Redmine", logo: "redmine" },
    ],
  },
]

const en: Copy = {
  nav: { story: "Story", work: "Projects", about: "About", setup: "Setup", contact: "Contact" },
  hero: {
    lines: ["One developer.", "Many agents.", "One responsibility."],
    lead: "Full-stack developer in Nyköping, Sweden, with over ten years of experience. Building great software, faster, with AI.",
    primary: "See the projects",
    secondary: "Get in touch",
  },
  threads: [
    { title: "Stock sync", next: "Replay last week's orders and diff the stock." },
    { title: "Review PR #211", next: "That's the symptom. Why does the cache go stale?" },
    { title: "Upgrade Bun", next: "Pin the same version in CI and the Dockerfile." },
    { title: "Contact map", next: "Load it when it scrolls into view, and test at 320px." },
    { title: "Payment API", next: "Idempotency first. A retry must never charge twice." },
    { title: "Release", next: "All green. Ship it and watch the error rate." },
  ],
  story: {
    statement:
      "It started with a company and an e-commerce platform built from scratch. Today it is all about one thing: great software, built faster.",
    chapters: [
      { when: "2016", title: "Linköping University", text: "Two years of programming studies." },
      {
        when: "2018",
        title: "Sizable AB",
        text: "A complete e-commerce platform, built from scratch: storefront, admin, payments and shipping. It runs an electronics store to this day.",
      },
      {
        when: "2023",
        title: "LearningWell East AB",
        text: "System developer in an agile team: C#/.NET, TypeScript, React, Node.js and PostgreSQL, on-premise.",
      },
      { when: "Today", title: "AI in every step", text: "Several agents in parallel, every day. More time for what matters: the right solution, sooner." },
    ],
  },
  projects: {
    title: "Projects",
    lead: "Live, in use and open to look at.",
    hint: "Swipe",
    cards: [
      {
        name: "Sizable",
        text: "A complete e-commerce platform, built from scratch.",
        url: "https://sizable.se/",
        image: "/static/sizable-card.webp",
      },
      {
        name: "Enkelsynk",
        text: "Sales from Shopify, Quickbutik and Sizable, straight into the books.",
        url: "https://enkelsynk.se/",
        image: "/static/enkelsynk-card.webp",
      },
      {
        name: "PollWell",
        text: "Live polls for company events, answered from the audience's phones.",
        url: "https://github.com/webjocke/pollwell",
        image: "/static/pollwell-results.webp",
      },
      {
        name: "Agent skills",
        text: "Reusable skills for coding agents, in the open Agent Skills format.",
        url: "https://github.com/webjocke/skills",
        tone: "wall",
        glyph: "skill",
      },
    ],
  },
  sizable: {
    title: "Sizable",
    text: [
      "A complete e-commerce platform, built from scratch: storefront, admin, payments and shipping in one system.",
      "Today it runs an electronics store for hobbyists. Most recently moved to its own server and PostgreSQL.",
    ],
    stats: [
      { value: "4.8/5", label: "on Trustpilot", stars: 4.8 },
      { value: "3,700+", label: "orders shipped" },
    ],
    visit: "Visit sizable.se",
    reviews: "Read the reviews",
  },
  about: {
    title: "At home in code. Happiest on the road.",
    text: [
      "Based in Nyköping, an hour south of Stockholm, and off travelling as often as possible, from Lofoten to Indonesia. More than ten years of code at the bottom, and AI as a natural part of every day.",
      "AI is the future, but it still needs someone who points it in the right direction and knows what good systems look like. Other hobbies are electronics and home automation.",
    ],
    photoAlt: "Joakim Johansson in Budapest, with the Danube and the Parliament behind him",
    toolsTitle: "The stack",
    tools: tools(["AI", "Code", "Web", "Data", "Ops", "Team"]),
  },
  contact: {
    title: "Let's build something.",
    lead: "Always open to connecting with teams that believe in AI.",
    terms: ["Employment or contract work", "Remote, also from abroad", "Hybrid in Östergötland, Sörmland or Stockholm"],
    email: "me@joakimjohansson.se",
    map: { title: "Where the office can be", sea: "Baltic Sea" },
  },
  setup: {
    title: "My setup",
    lead: "The agents, tools and conventions behind the daily work. Have a look, and borrow whatever fits your own setup.",
    updated: "Updated December 2026",
    groups: [
      {
        title: "Agents",
        items: [
          { name: "T3 Code", text: "Many agent threads side by side, each in its own worktree." },
          { name: "MCP", text: "Gives the agents access to issue trackers, design and docs.", logo: "mcp" },
          { name: "Claude Code", text: "The main agent for most tasks, in the terminal and inside T3 Code.", logo: "claude" },
          { name: "Codex", text: "A second agent for parallel work and second opinions.", logo: "codex" },
        ],
      },
      {
        title: "Context & guardrails",
        items: [
          { name: "AGENTS.md", text: "Conventions, how to test and what an agent must never do, in every repository.", logo: "doc" },
          { name: "Agent skills", text: "Reusable know-how for code style, deploys and publishing. Some are open source.", logo: "skill" },
          { name: "Hooks", text: "Every file an agent edits is formatted automatically.", logo: "hook" },
        ],
      },
      {
        title: "Hardware & hosting",
        items: [
          { name: "Mac", text: "macOS for all development.", logo: "apple" },
          { name: "Mac mini M4", text: "The production server at home: Docker and Linux VMs through Lima, with Caddy in front.", logo: "macmini" },
          { name: "On-premise hosting", text: "Services on own servers, at home or at the customer's site.", logo: "server" },
          { name: "Azure", text: "Cloud services and hosting in Azure.", logo: "azure" },
        ],
      },
      {
        title: "Runtime & tooling",
        items: [
          { name: "Effect", text: "TypeScript with typed errors, dependencies and concurrency.", logo: "effect" },
          { name: "Bun", text: "Runtime, package manager and bundler for TypeScript.", logo: "bun" },
          { name: "Docker Compose", text: "Every service runs the same way locally and in production.", logo: "docker" },
          { name: "Ansible & Vault", text: "Infrastructure as code, with encrypted secrets.", logo: "ansible" },
          { name: "Git & GitHub CLI", text: "Branches, worktrees and pull requests.", logo: "github" },
        ],
      },
    ],
  },
  footer: { source: "Source code" },
}

const sv: Copy = {
  nav: { story: "Resan", work: "Projekt", about: "Om mig", setup: "Setup", contact: "Kontakt" },
  hero: {
    lines: ["En utvecklare.", "Flera agenter.", "Ett ansvar."],
    lead: "Fullstack-utvecklare i Nyköping med över tio års erfarenhet. Bygger riktigt bra mjukvara, snabbare, med AI.",
    primary: "Se projekten",
    secondary: "Hör av dig",
  },
  threads: [
    { title: "Lagersynk", next: "Kör om förra veckans ordrar. Stämmer saldot?" },
    { title: "Granska PR #211", next: "Det där är bara ett plåster. Varför blir cachen gammal?" },
    { title: "Uppgradera Bun", next: "Glöm inte att pinna samma version i CI och Docker." },
    { title: "Kontaktkarta", next: "Lazy-loada den och kolla hur den ser ut på 320\u00a0px." },
    { title: "Betal-API", next: "Idempotensen först. En retry får aldrig dra dubbelt." },
    { title: "Release", next: "Allt grönt. Släpp den och håll ett öga på loggarna." },
  ],
  story: {
    statement:
      "Det började med ett eget bolag och en e-handelsplattform byggd från grunden. Idag handlar allt om en sak: riktigt bra mjukvara, byggd snabbare.",
    chapters: [
      { when: "2016", title: "Linköpings universitet", text: "Två år av programmeringsstudier." },
      {
        when: "2018",
        title: "Sizable AB",
        text: "En komplett e-handelsplattform, byggd från grunden: butik, admin, betalningar och frakt. Den driver en elektronikbutik än idag.",
      },
      {
        when: "2023",
        title: "LearningWell East AB",
        text: "Systemutvecklare i ett agilt team: C#/.NET, TypeScript, React, Node.js och PostgreSQL, on-premise.",
      },
      { when: "Idag", title: "AI i varje steg", text: "Flera agenter parallellt, varje dag. Mer tid till det som spelar roll: rätt lösning, tidigare." },
    ],
  },
  projects: {
    title: "Projekt",
    lead: "Live, i drift och öppna att titta på.",
    hint: "Svep",
    cards: [
      {
        name: "Sizable",
        text: "En komplett e-handelsplattform, byggd från grunden.",
        url: "https://sizable.se/",
        image: "/static/sizable-card.webp",
      },
      {
        name: "Enkelsynk",
        text: "Försäljning från Shopify, Quickbutik och Sizable, direkt in i bokföringen.",
        url: "https://enkelsynk.se/",
        image: "/static/enkelsynk-card.webp",
      },
      {
        name: "PollWell",
        text: "Liveomröstningar för företagsevent, där publiken svarar från mobilen.",
        url: "https://github.com/webjocke/pollwell",
        image: "/static/pollwell-results.webp",
      },
      {
        name: "Agent skills",
        text: "Återanvändbara skills för kodagenter, i det öppna Agent Skills-formatet.",
        url: "https://github.com/webjocke/skills",
        tone: "wall",
        glyph: "skill",
      },
    ],
  },
  sizable: {
    title: "Sizable",
    text: [
      "En komplett e-handelsplattform, byggd från grunden: butik, admin, betalningar och frakt i ett och samma system.",
      "Idag driver den en elektronikbutik för hobbyister. Senast flyttad till en egen server och PostgreSQL.",
    ],
    stats: [
      { value: "4,8/5", label: "på Trustpilot", stars: 4.8 },
      { value: "3 700+", label: "skickade ordrar" },
    ],
    visit: "Besök sizable.se",
    reviews: "Läs omdömena",
  },
  about: {
    title: "Hemma i koden. Gärna på resande fot.",
    text: [
      "Bor i Nyköping, en timme söder om Stockholm, men reser så ofta det går, från Lofoten till Indonesien. Över tio år av kod i grunden, och AI som en självklar del av vardagen.",
      "AI är framtiden, men den behöver fortfarande någon som pekar den i rätt riktning och vet hur bra system ser ut. Övriga hobbys är elektronik och hemautomation.",
    ],
    photoAlt: "Joakim Johansson i Budapest, med Donau och parlamentet i bakgrunden",
    toolsTitle: "Stacken",
    tools: tools(["AI", "Kod", "Webb", "Data", "Drift", "Team"]),
  },
  contact: {
    title: "Ska vi bygga något?",
    lead: "Alltid öppen för att knyta kontakt med team som tror på AI.",
    terms: ["Anställning eller konsultuppdrag", "Remote, även från utlandet", "Hybrid i Östergötland, Sörmland eller Stockholm"],
    email: "me@joakimjohansson.se",
    map: { title: "Här kan kontoret ligga", sea: "Östersjön" },
  },
  setup: {
    title: "Min setup",
    lead: "Agenterna, verktygen och konventionerna bakom vardagen. Kika gärna, och låna det som passar din egen setup.",
    updated: "Uppdaterad december 2026",
    groups: [
      {
        title: "Agenter",
        items: [
          { name: "T3 Code", text: "Många agenttrådar sida vid sida, var och en i sin egen worktree." },
          { name: "MCP", text: "Ger agenterna tillgång till ärenden, design och dokumentation.", logo: "mcp" },
          { name: "Claude Code", text: "Huvudagenten för de flesta uppgifter, i terminalen och i T3 Code.", logo: "claude" },
          { name: "Codex", text: "En andra agent för parallellt arbete och second opinions.", logo: "codex" },
        ],
      },
      {
        title: "Kontext & skyddsräcken",
        items: [
          { name: "AGENTS.md", text: "Konventioner, hur man testar och vad en agent aldrig får göra, i varje repo.", logo: "doc" },
          { name: "Agent skills", text: "Återanvändbar kunskap om kodstil, deploy och publicering. En del är öppen källkod.", logo: "skill" },
          { name: "Hooks", text: "Varje fil en agent ändrar formateras automatiskt.", logo: "hook" },
        ],
      },
      {
        title: "Hårdvara & hosting",
        items: [
          { name: "Mac", text: "macOS för all utveckling.", logo: "apple" },
          { name: "Mac mini M4", text: "Produktionsservern hemma: Docker och Linux-VM:ar via Lima, med Caddy framför.", logo: "macmini" },
          { name: "On-premise hosting", text: "Tjänster på egna servrar, hemma eller på plats hos kunden.", logo: "server" },
          { name: "Azure", text: "Molntjänster och drift i Azure.", logo: "azure" },
        ],
      },
      {
        title: "Runtime & verktyg",
        items: [
          { name: "Effect", text: "TypeScript med typade fel, beroenden och samtidighet.", logo: "effect" },
          { name: "Bun", text: "Runtime, pakethanterare och bundler för TypeScript.", logo: "bun" },
          { name: "Docker Compose", text: "Varje tjänst körs likadant lokalt som i produktion.", logo: "docker" },
          { name: "Ansible & Vault", text: "Infrastruktur som kod, med krypterade hemligheter.", logo: "ansible" },
          { name: "Git & GitHub CLI", text: "Grenar, worktrees och pull requests.", logo: "github" },
        ],
      },
    ],
  },
  footer: { source: "Källkod" },
}

export const copy: Record<Lang, Copy> = { en, sv }
