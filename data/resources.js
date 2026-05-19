// Knowledge Bank — resource data.
// Edit this file to add, remove, or reorganize entries. The site renders from
// here at load time. Keep the structure flat and predictable so diffs are clean.
// [CI smoke test marker — to be removed]

window.KB = {
  categories: [
    { id: "inspiration", label: "Inspiration & Ideas",     filterLabel: "Inspiration" },
    { id: "project",     label: "Project & Notes",         filterLabel: "Project & Notes" },
    { id: "tools",       label: "Tools",                   filterLabel: "Tools" },
    { id: "toread",      label: "To Read & Sort Later",    filterLabel: "To Read" },
    { id: "howtobuild",  label: "How to Build",            filterLabel: "How to Build" },
    { id: "positioning", label: "Positioning your Position", filterLabel: "Positioning" }
  ],

  resources: [
    // Inspiration & Ideas
    { category: "inspiration", tag: "Showcase",     title: "Awwwards — Sites of the Year",            url: "https://www.awwwards.com/websites/sites_of_the_year/", description: "Top-tier web design showcase. Strong reference for editorial layouts, typography, and high-craft interactions." },
    { category: "inspiration", tag: "Reference",    title: "getdesign.md",                            url: "https://getdesign.md/", description: "Curated design systems and patterns reference." },
    { category: "inspiration", tag: "Motion",       title: "motionsites.ai",                          url: "https://motionsites.ai/", description: "Motion-forward site examples. Useful for restraint-driven animation references." },
    { category: "inspiration", tag: "Writeup",      title: "30-Agent Marketing System",               url: "https://www.reddit.com/r/ClaudeAI/comments/1se31kh/i_accidentally_built_a_30agent_marketing_system/", description: "Multi-agent orchestration writeup from r/ClaudeAI. Conceptual reference for agentic workflows." },
    { category: "inspiration", tag: "UX goal",      title: "Linear — UX bar",                         url: "https://x.com/linear/status/2052055365781467644", description: "The product craft to aim for: fast, keyboard-first, restrained motion, obsessive interaction detail." },
    { category: "inspiration", tag: "Portfolio",    title: "Elisha Jeon",                             url: "https://elishajeon.com/", description: "Product designer (ex-Microsoft, Teague). Playful, motion-rich Framer site with case studies that read like editorial features." },
    { category: "inspiration", tag: "Portfolio",    title: "Charmin Kumar Vemula",                    url: "https://vemula.me/", description: "Product designer at STAX.AI. Card-grid portfolio with a polished, restrained personality." },
    { category: "inspiration", tag: "Portfolio",    title: "Shruti Sonali — Non Linear Creative",     url: "https://www.portfoliobyshruti.com/", description: "Multidisciplinary designer. Notable: entire portfolio built with Claude Code, no Figma handoff. A precedent for our own workflow." },
    { category: "inspiration", tag: "Product page", title: "Opal Tadpole",                            url: "https://opalcamera.com/opal-tadpole", description: "Apple-style scrollytelling for a hardware product. Oversized type, technical specs presented as design objects." },
    { category: "inspiration", tag: "Gallery",      title: "Bestfolios — Tobias Ahlin",               url: "https://www.bestfolios.com/portfolio/tobiasahlin", description: "Curated gallery entry for Tobias Ahlin (ex-GitHub, Mojang). Strong reference for typography and animation craft." },
    { category: "inspiration", tag: "Gallery",      title: "Bestfolios — Elisha Jeon",                url: "https://www.bestfolios.com/portfolio/elishajeon", description: "Gallery listing for Elisha Jeon. Direct site also linked above." },

    // Project & Notes
    { category: "project", tag: "Repository", title: "GitHub — Orion",              url: "https://github.com/yoopapa28/Orion", description: "Primary code repository." },
    { category: "project", tag: "Design",     title: "Claude — Orion Design Project", url: "https://claude.ai/design/p/019dc207-1725-7d1f-92a1-db17a5467897", description: "Design conversations and iterations." },
    { category: "project", tag: "Prototype",  title: "v0 — Sunday Chat",            url: "https://v0.app/chat/sunday-cTsGj9rPJ5i", description: "UI prototyping thread." },
    { category: "project", tag: "Spec",       title: "Notion — Sunday Dashboard",   url: "https://www.notion.so/Sunday-Dashboard-35068c9897178050a41afc348ef99623", description: "Product spec, KPI definitions, working notes." },

    // Tools
    { category: "tools", tag: "Build",     title: "Conductor", url: "https://www.conductor.build/", description: "Build orchestration and workflow tool." },
    { category: "tools", tag: "Design",    title: "Relume",    url: "https://www.relume.io/", description: "AI site builder. Generates sitemaps, wireframes, and style guides. 1k+ components export to Figma, Webflow, React, and Claude Design." },
    { category: "tools", tag: "Analytics", title: "PostHog",   url: "https://www.posthog.com/", description: "Product analytics, session replay, feature flags, A/B testing, LLM observability. Generous free tier — strong candidate for Orion's stack." },

    // To Read & Sort Later
    { category: "toread", tag: "Essay",       title: "Products are out, brains are in",                       url: "https://mrmarket.bearblog.dev/products-are-out-brains-are-in-new/?utm_source=tldrfounders", description: "Mr. Market on how, as software commoditizes, buyers will pay for the judgement of the team behind the product. Implications for founder content and positioning." },
    { category: "toread", tag: "Market take", title: "Clouded Judgement — The Real App Store Opportunity",   url: "https://cloudedjudgement.substack.com/p/clouded-judgement-51426-the-real?utm_source=tldrfounders", description: "Jamin Ball on Anthropic Skills as the B2B \"app store\" moment. \"We have a skill for that\" becoming the new \"we have an integration.\"" },
    { category: "toread", tag: "News",        title: "Intercom (now Fin) — Agent managing another agent",    url: "https://venturebeat.com/technology/intercom-now-called-fin-launches-an-ai-agent-whose-only-job-is-managing-another-ai-agent?utm_source=tldrfounders", description: "Intercom's rebrand to Fin and launch of an AI agent whose only job is supervising another AI agent. Signal on emerging agent-management product patterns." },
    { category: "toread", tag: "Product",     title: "Get to the Core of the Thing",                         url: "https://shreyasdoshi.substack.com/p/get-to-the-core-of-the-thing?utm_source=tldrfounders", description: "Shreyas Doshi on rejecting comfortable abstract framings (\"wide vs. deep\") and forcing yourself to the hard specifics of what will actually resonate." },
    { category: "toread", tag: "Essay",       title: "Most Rules Are Habits",                                url: "https://www.execsandthecity.com/p/most-rules-are-habits", description: "Jacob Warwick on the difference between rules and habits-other-people-stopped-questioning. Career lens, but the principle generalizes." },
    { category: "toread", tag: "Essay",       title: "What Nick Richtsmeier Made Me Say",                    url: "https://www.execsandthecity.com/p/what-nick-richtsmeier-made-me-say", description: "\"The room that claps for you isn't the room that pays you.\" Distribution and audience-channel mismatch." },
    { category: "toread", tag: "Essay",       title: "Recruiters Are Not Your Friend",                       url: "https://www.execsandthecity.com/p/recruiters-are-not-your-friend-stop", description: "Negotiating with the P&L owner rather than the gatekeeper. Frame applies beyond hiring — anywhere you're talking to the wrong department." },

    // How to Build
    { category: "howtobuild", tag: "Direct relevance",          title: "Building AI Agents in Accounting",      url: "https://www.onlycfo.io/p/building-ai-agents-in-accounting?utm_source=tldrfounders", description: "OnlyCFO's 6-step playbook: skill file + config file (separated for reuse) + MCP connectors to ERP and Drive + Slack as trigger/UI + human reviewer. 2 hours → 5 minutes on a real reconciliation. Highly relevant for Orion." },
    { category: "howtobuild", tag: "Framework",                 title: "Not All AI Agents Are Created Equal",    url: "https://www.lennysnewsletter.com/p/not-all-ai-agents-are-created-equal", description: "A framework for categorizing agent initiatives: (1) Deterministic automation, (2) Reasoning + acting, (3) Multi-agent networks. Most teams should start at Category 1. Direct application to scoping the MVP." },
    { category: "howtobuild", tag: "Video · Lenny x Jenny Wen", title: "The Design Process Is Dead",             url: "https://www.youtube.com/watch?v=eh8bcBIAAFo", description: "Jenny Wen (Anthropic design lead, ex-Figma) on how design work is changing in the AI era. What still matters: craft, judgment, and shipping. Useful for shaping how the Orion design + build loop should actually work." },
    { category: "howtobuild", tag: "Playbook",                  title: "You're Just a Text File",                url: "https://ruben.substack.com/p/youre-just-a-text-file", description: "Ruben Hassid's concrete recipe for compressing yourself into an AI voice-profile: 100-question interview prompt + a voice-compiler prompt that emits an XML-structured about_me.md. Directly applicable to Orion's tone-of-voice work." },

    // Positioning your Position
    { category: "positioning", tag: "Comp architecture", title: "Your Compensation Structure Is Talent Repellent", url: "https://www.execsandthecity.com/p/your-compensation-structure-is-talent", description: "Six structural mistakes in exec comp design and the SIGNAL framework as a fix. Argument: pay for the outcome, not the seat. Frame transfers to product pricing and account structure." },
    { category: "positioning", tag: "Career narrative",  title: "Jenny Wen — Portfolio",                            url: "https://jennywen.ca/", description: "Design lead for Claude & Cowork at Anthropic, formerly Director of Design at Figma. Site reads as a chronological work log — a masterclass in how a senior IC/leader narrates their own trajectory." }
  ]
};
