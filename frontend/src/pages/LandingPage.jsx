import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Check,
  ChevronDown,
  Clipboard,
  Code2,
  Lightbulb,
  Menu,
  MessageCircle,
  Moon,
  Rocket,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  X,
} from "lucide-react";
import mascot from "../resource/StartupLink-Mascot.webp";
import "./LandingPage.css";

const githubUrl = "https://github.com/tanmaygundre1-lgtm/startups_helping_aggent-tool";
const demoUrl = "https://startups-helping-aggent-tool-enmu.vercel.app/app";
const portfolioUrl = "https://tanmay-gundre.netlify.app/";

const navLinks = [
  ["Problem", "problem"],
  ["How it works", "how-it-works"],
  ["Features", "features"],
  ["Tech", "tech"],
  ["Setup", "setup"],
  ["Learnings", "learnings"],
];

const steps = [
  {
    title: "Start with your campus account",
    text: "Sign in with Google using Firebase Authentication, then choose whether you're here to build an idea or join a team.",
    icon: ShieldCheck,
  },
  {
    title: "Put your idea into words",
    text: "Founders add a first, unpolished description. It doesn't need to be a pitch deck — just the problem they want to solve.",
    icon: Lightbulb,
  },
  {
    title: "Shape it into a clear concept",
    text: "AI turns the raw idea into a problem, solution, target audience and value proposition that the founder can refine.",
    icon: Sparkles,
  },
  {
    title: "Work out who and what you need",
    text: "AI suggests roles, skills, tech stack, team size and experience level, then checks risks and feasibility. The founder reviews and approves the analysis.",
    icon: BrainCircuit,
  },
  {
    title: "Find a match — and see why",
    text: "Candidates are ranked with an explainable score: skills 40%, experience 15%, role fit 15%, domain interest 15% and availability 15%.",
    icon: Users,
  },
  {
    title: "Invite people and form a team",
    text: "Send invitations one at a time or in bulk. When candidates accept, the platform brings the team together.",
    icon: Check,
  },
  {
    title: "Build together, in one place",
    text: "The team chats in real time and tracks work in a spreadsheet-style board. Tasks move TODO → IN_PROGRESS → IN_REVIEW → COMPLETED; the founder approves completion.",
    icon: MessageCircle,
  },
];

const features = [
  ["AI idea enhancement", "Turn a rough thought into a concept people can understand.", Sparkles],
  ["Role & skill analysis", "See the roles, skills and team size an idea calls for.", BrainCircuit],
  ["Explainable matching", "Know why each candidate fits, not just a mystery score.", Users],
  ["Bulk invitations", "Reach the right people without sending invites one by one.", ArrowUpRight],
  ["Team formation", "Bring accepted candidates into a shared team space.", Check],
  ["Real-time chat", "Keep team conversations close to the work.", MessageCircle],
  ["Task grid & evidence", "Manage work in a familiar grid and show completion evidence.", Clipboard],
  ["Role-based access", "Give founders and candidates the right experience.", ShieldCheck],
];

const techGroups = [
  ["Frontend", "React 19", "Vite", "React Router 7", "Axios", "AG Grid", "Socket.IO client", "lucide-react"],
  ["Backend", "Node.js", "Express 5", "Socket.IO", "Zod"],
  ["Data & auth", "MongoDB", "Mongoose", "Firebase Auth", "Firebase Admin"],
  ["AI", "Vercel AI SDK", "Gemini", "OpenAI", "Anthropic", "Structured JSON + Zod"],
  ["Quality & delivery", "Node test runner", "Vitest", "React Testing Library", "Vercel", "Persistent Node server"],
];

const learnings = [
  ["Full-stack architecture", "I learned how routes, middleware, controllers and services fit together — and how the frontend and backend stay aligned through a REST contract.", Code2],
  ["Authentication that holds up", "Firebase handles sign-in on the client; the backend verifies the token before trusting a request.", ShieldCheck],
  ["AI with guardrails", "Structured JSON, Zod validation and safely wrapped user text make AI outputs more useful. Provider choice stays configurable.", BrainCircuit],
  ["Matching without a black box", "A deterministic score is easier to explain, review and improve than an unexplained AI ranking.", Users],
  ["Real-time trade-offs", "Socket.IO made chat feel immediate. I also learned why WebSockets need a persistent server, plus careful CORS setup.", MessageCircle],
  ["Protecting data integrity", "Transactions, unique indexes, version checks and valid status transitions matter when a team is forming and work is changing.", ShieldCheck],
  ["Quality before speed", "Tests catch regressions, and writing a PRD before coding makes the problem and intended behavior much clearer.", Clipboard],
  ["My biggest challenge", "Add your biggest challenge here, what you tried, and how you solved it.", Lightbulb],
];

const screenshots = [
  ["01", "Sign in & choose a role", "Welcome to StartupLink"],
  ["02", "Analyse an idea", "From rough notes to clear direction"],
  ["03", "Explore ranked matches", "Skills that fit, with reasons"],
  ["04", "Plan work in a task grid", "A shared view of what's next"],
  ["05", "Talk it through", "Team chat, right where work happens"],
];

const setupBlocks = [
  {
    label: "Get the project",
    code: `git clone ${githubUrl}\ncd startups_helping_aggent-tool`,
  },
  {
    label: "Install dependencies & create backend/.env",
    code: "npm run setup",
  },
  {
    label: "Configure backend/.env",
    code: "MONGODB_URI=your_mongodb_uri\nFIREBASE_PROJECT_ID=your_project_id\nFIREBASE_CLIENT_EMAIL=your_service_account_email\nFIREBASE_PRIVATE_KEY=your_private_key\nAI_PROVIDER=google\nAI_MODEL=your_model\nGOOGLE_GENERATIVE_AI_API_KEY=your_api_key",
  },
  {
    label: "Run both apps",
    code: "npm run dev",
  },
];

function CopyBlock({ label, code }) {
  const [copyMessage, setCopyMessage] = useState("");

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopyMessage(`${label} copied`);
    } catch {
      setCopyMessage("Copy failed. Select the code and copy it manually.");
    }
  }

  return (
    <div className="setup-block">
      <div className="setup-block-heading">
        <span>{label}</span>
        <button className="copy-button" type="button" onClick={copyCode} aria-label={`Copy ${label}`}>
          <Clipboard size={15} aria-hidden="true" />
          <span>Copy</span>
        </button>
      </div>
      <pre><code>{code}</code></pre>
      <span className="sr-only" aria-live="polite">{copyMessage}</span>
    </div>
  );
}

function LandingPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const revealItems = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`landing-page${darkMode ? " theme-dark" : ""}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <nav className="site-nav page-width" aria-label="Main navigation">
          <a className="wordmark" href="#top" aria-label="StartupLink home">
            <span className="wordmark-icon"><Rocket size={18} aria-hidden="true" /></span>
            Startup<span>Link</span>
          </a>
          <div id="mobile-navigation" className={`nav-links${menuOpen ? " nav-links-open" : ""}`}>
            {navLinks.map(([label, id]) => (
              <a href={`#${id}`} key={id} onClick={() => setMenuOpen(false)}>{label}</a>
            ))}
            <a className="nav-mobile-cta" href={demoUrl} target="_blank" rel="noreferrer">Open the app <ArrowRight size={15} /></a>
          </div>
          <div className="nav-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setDarkMode((current) => !current)}
              aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}
              aria-pressed={darkMode}
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <a className="button button-small button-dark nav-desktop-cta"             href={demoUrl}
            target="_blank"
            rel="noreferrer">
              Open the app <ArrowUpRight size={15} />
            </a>
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setMenuOpen((current) => !current)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-controls="mobile-navigation"
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </nav>
      </header>

      <main id="main">
        <section className="hero page-width" id="top">
          <div className="hero-copy">
            <p className="eyebrow"><span className="status-dot" /> Built for student founders</p>
            <h1>Turn your startup idea <span>into a team.</span></h1>
            <p className="hero-description">
              Find the people your idea needs. StartupLink helps college founders shape an idea, match with skilled teammates and get to work — all in one place.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href={demoUrl} target="_blank" rel="noreferrer">Find your team <ArrowRight size={17} /></a>
              <a className="button button-outline" href="#how-it-works">See how it works <ArrowDown size={16} /></a>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true"><span>F</span><span>D</span><span>M</span></div>
              <p><strong>One campus. Different strengths.</strong><br />A better way to build together.</p>
            </div>
          </div>
          <div className="hero-art">
            <div className="art-glow" />
            <img
              className="mascot-image"
              src={mascot}
              alt="StartupLink's mascot celebrates an AI-analyzed idea, a matched team and organized tasks."
              width="1280"
              height="1280"
              fetchPriority="high"
            />
            <div className="floating-note note-match"><span className="note-icon"><Check size={15} /></span><span><b>Team match found</b><small>React · UI/UX · Marketing</small></span></div>
            <div className="floating-note note-progress"><span className="progress-ring">3</span><span><b>Idea to action</b><small>Next up: invite your team</small></span></div>
          </div>
          <a className="hero-scroll" href="#problem"><span>Scroll to explore</span><ChevronDown size={15} /></a>
        </section>

        <section className="section problem-section" id="problem">
          <div className="page-width">
            <div className="section-heading" data-reveal>
              <p className="eyebrow">The problem</p>
              <h2>Good ideas shouldn't get stuck at <span>“I need a team.”</span></h2>
              <p>Finding collaborators shouldn't depend on who happens to be in your group chat.</p>
            </div>
            <div className="problem-grid">
              {[
                ["Scattered searches", "Founders hunt across LinkedIn, Discord and WhatsApp instead of finding a focused pool of campus talent."],
                ["Unclear roles", "It can be hard to know which skills an idea needs before you start recruiting."],
                ["Hidden talent", "Developers, designers and business students miss projects they could help bring to life."],
                ["Network over fit", "Team formation often depends on personal connections instead of skills, interests and availability."],
              ].map(([title, text], index) => (
                <article className="problem-card" data-reveal key={title}>
                  <span className="card-index">0{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
            <div className="problem-answer" data-reveal>
              <span className="answer-icon"><Sparkles size={20} /></span>
              <p><strong>StartupLink connects an idea to the right people</strong> with AI-assisted role discovery and explainable skill matching.</p>
              <ArrowRight className="answer-arrow" size={20} />
            </div>
          </div>
        </section>

        <section className="section roles-section">
          <div className="page-width">
            <div className="section-heading" data-reveal>
              <p className="eyebrow">Made for both sides</p>
              <h2>Bring an idea. Or bring your skills.</h2>
            </div>
            <div className="roles-grid">
              <article className="role-card role-founder" data-reveal>
                <span className="role-icon"><Lightbulb size={22} /></span>
                <p className="role-label">For founders</p>
                <h3>You have the idea.<br />Find your people.</h3>
                <p>Get a clearer view of what you're building and who can help.</p>
                <ul>
                  <li><Check size={16} /> AI-enhanced startup concept</li>
                  <li><Check size={16} /> Suggested roles and skills</li>
                  <li><Check size={16} /> Ranked candidates with match reasons</li>
                  <li><Check size={16} /> Invitations, chat and shared tasks</li>
                </ul>
              </article>
              <article className="role-card role-candidate" data-reveal>
                <span className="role-icon"><Code2 size={22} /></span>
                <p className="role-label">For candidates</p>
                <h3>Your skills matter.<br />Put them to work.</h3>
                <p>Discover student startups that fit what you can do and want to learn.</p>
                <ul>
                  <li><Check size={16} /> Find projects beyond your friend group</li>
                  <li><Check size={16} /> See how your skills match a role</li>
                  <li><Check size={16} /> Share your interests and availability</li>
                  <li><Check size={16} /> Collaborate in a real project team</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="section steps-section" id="how-it-works">
          <div className="page-width">
            <div className="section-heading section-heading-centered" data-reveal>
              <p className="eyebrow">From idea to action</p>
              <h2>Seven steps to a team that can build.</h2>
              <p>AI helps with the hard-to-start parts. People make the decisions.</p>
            </div>
            <ol className="steps-list">
              {steps.map(({ title, text, icon: Icon }, index) => (
                <li className="step-item" data-reveal key={title}>
                  <span className="step-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="step-icon"><Icon size={19} aria-hidden="true" /></span>
                  <div className="step-copy"><h3>{title}</h3><p>{text}</p></div>
                  {index < steps.length - 1 && <span className="step-connector" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section feature-section" id="features">
          <div className="page-width">
            <div className="section-heading" data-reveal>
              <p className="eyebrow">The toolkit</p>
              <h2>Everything your early team needs to get moving.</h2>
              <p>From the first idea draft to the first completed task.</p>
            </div>
            <div className="feature-grid">
              {features.map(([title, text, Icon]) => (
                <article className="feature-card" data-reveal key={title}>
                  <span className="feature-icon"><Icon size={19} aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <ArrowUpRight className="feature-arrow" size={16} aria-hidden="true" />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section tech-section" id="tech">
          <div className="page-width">
            <div className="section-heading" data-reveal>
              <p className="eyebrow">Under the hood</p>
              <h2>Built with a stack I can explain.</h2>
              <p>Modern tools, chosen to support real collaboration — not just look good on a slide.</p>
            </div>
            <div className="tech-groups">
              {techGroups.map(([group, ...tools]) => (
                <div className="tech-row" data-reveal key={group}>
                  <h3>{group}</h3>
                  <div className="tech-badges">{tools.map((tool) => <span className="tech-badge" key={tool}>{tool}</span>)}</div>
                </div>
              ))}
            </div>
            <p className="tech-note"><span className="status-dot" /> AI providers are swappable through environment variables; structured outputs are checked with Zod.</p>
          </div>
        </section>

        <section className="section architecture-section">
          <div className="page-width architecture-layout">
            <div className="architecture-copy" data-reveal>
              <p className="eyebrow">How the pieces connect</p>
              <h2>Simple to follow.<br /><span>Ready to grow.</span></h2>
              <p>The React client talks to the Express API. Firebase verifies identity, MongoDB stores the source data, and the API connects to AI providers. Socket.IO keeps team chat live.</p>
              <div className="architecture-footnote"><span><Check size={15} /></span><strong>AG Grid is the UI, MongoDB is the source of truth.</strong></div>
            </div>
            <div className="architecture-diagram" role="img" aria-label="Architecture: React Vite client connects to Express API, which connects to MongoDB, AI providers and Socket.IO team chat. Firebase Authentication verifies the user.">
              <div className="arch-client arch-box"><span className="arch-mark"><Code2 size={19} /></span><span><b>React + Vite</b><small>React Router · AG Grid</small></span></div>
              <span className="arch-arrow arch-client-arrow" aria-hidden="true">→</span>
              <div className="arch-api arch-box"><span className="arch-mark"><Rocket size={19} /></span><span><b>Express API</b><small>REST · validation · auth</small></span></div>
              <div className="arch-connections" aria-hidden="true"><i /><i /><i /></div>
              <div className="arch-services">
                <div className="arch-box"><span className="arch-mark"><Clipboard size={18} /></span><span><b>MongoDB</b><small>Persistent data</small></span></div>
                <div className="arch-box"><span className="arch-mark"><BrainCircuit size={18} /></span><span><b>AI providers</b><small>Gemini · OpenAI · Anthropic</small></span></div>
                <div className="arch-box"><span className="arch-mark"><MessageCircle size={18} /></span><span><b>Socket.IO</b><small>Real-time team chat</small></span></div>
              </div>
              <div className="arch-auth"><ShieldCheck size={17} /><span><b>Firebase Auth</b><small>Identity & token verification</small></span><span className="auth-dash" aria-hidden="true" /></div>
            </div>
          </div>
        </section>

        <section className="section setup-section" id="setup">
          <div className="page-width setup-layout">
            <div className="setup-intro" data-reveal>
              <p className="eyebrow">Try it yourself</p>
              <h2>Up and running in a few steps.</h2>
              <p>You'll need Node.js 18+, MongoDB and a Firebase project. Add your own credentials locally — never commit them.</p>
              <a className="text-link" href={githubUrl} target="_blank" rel="noreferrer">Browse the source <ArrowUpRight size={16} /></a>
            </div>
            <div className="setup-terminal" data-reveal>
              <div className="terminal-top"><div className="terminal-dots"><i /><i /><i /></div><span>STARTUPLINK / QUICK START</span><span className="terminal-lang">SHELL</span></div>
              <div className="setup-blocks">{setupBlocks.map((block) => <CopyBlock key={block.label} {...block} />)}</div>
              <p className="terminal-note"><ShieldCheck size={14} /> Keep Firebase credentials and API keys in <code>backend/.env</code>.</p>
            </div>
          </div>
        </section>

        <section className="section learnings-section" id="learnings">
          <div className="page-width">
            <div className="learnings-heading" data-reveal>
              <div><p className="eyebrow">The builder's notes</p><h2>What I learned building this.</h2></div>
              <p>This project taught me as much about decisions and trade-offs as it did about writing code.</p>
            </div>
            <div className="learnings-grid">
              {learnings.map(([title, text, Icon], index) => (
                <article className="learning-card" data-reveal key={title}>
                  <div className="learning-top"><span className="learning-number">0{index + 1}</span><Icon size={18} aria-hidden="true" /></div>
                  <h3>{title}</h3><p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section gallery-section">
          <div className="page-width">
            <div className="gallery-heading" data-reveal>
              <div><p className="eyebrow">A look inside</p><h2>From the first hello to team progress.</h2></div>
              <a className="button button-outline" href={demoUrl} target="_blank" rel="noreferrer">Open live demo <ArrowUpRight size={16} /></a>
            </div>
            <div className="screenshot-grid">
              {screenshots.map(([number, title, caption]) => (
                <article className="screenshot-card" data-reveal key={number}>
                  <div className={`screenshot-frame screenshot-frame-${number}`}>
                    <div className="mock-window">
                      <div className="mock-topbar"><span /><span /><span /><i>StartupLink</i></div>
                      <div className="mock-content">
                        <div className="mock-sidebar"><b /><i /><i /><i /><i /></div>
                        <div className="mock-screen">
                          <span className="mock-heading">{caption}</span>
                          {number === "01" && <div className="mock-login"><span className="mock-logo"><Rocket size={17} /></span><b>Ideas become teams.</b><i>Continue with Google</i></div>}
                          {number === "02" && <><div className="mock-line wide" /><div className="mock-line" /><div className="mock-analysis"><Sparkles size={13} /> Clear concept ready</div><div className="mock-line wide" /></>}
                          {number === "03" && <div className="mock-person"><span>AK</span><i><b>Frontend developer</b><small>92% match · React, Node.js</small></i><strong>92%</strong></div>}
                          {number === "04" && <div className="mock-table">{["Research", "Design screens", "Build prototype"].map((item, index) => <div key={item}><span>{item}</span><i className={`mock-state state-${index}`}>{["TODO", "IN PROGRESS", "IN REVIEW"][index]}</i></div>)}</div>}
                          {number === "05" && <div className="mock-chat"><i>Hey, I reviewed the flow!</i><b>Nice — I'll update the task board.</b><i>Perfect, let's sync tomorrow.</i></div>}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="screenshot-caption"><span>{number}</span><div><h3>{title}</h3><p>{caption}</p></div></div>
                </article>
              ))}
            </div>
            <p className="gallery-note">Product preview illustrations — the real experience lives in the app.</p>
          </div>
        </section>

        <section className="roadmap-section">
          <div className="page-width roadmap-inner" data-reveal>
            <div><p className="eyebrow">What's next</p><h2>More ways to keep momentum.</h2><p>The next stretch is about reducing busywork and making collaboration easier to scale.</p></div>
            <div className="roadmap-list">
              {["Google Sheets sync", "Email notifications", "AI-generated tasks", "Kanban view", "Redis adapter for multi-instance chat"].map((item, index) => (
                <span key={item}><i>0{index + 1}</i>{item}<ArrowRight size={15} /></span>
              ))}
            </div>
          </div>
        </section>

        <section className="closing-section">
          <div className="page-width closing-inner" data-reveal>
            <span className="closing-spark"><Sparkles size={23} /></span>
            <p className="eyebrow">Your idea has a next step</p>
            <h2>Find the people to build it with.</h2>
            <p>One idea, the right skills, a team ready to start.</p>
            <div className="closing-actions">
              <a className="button button-primary" href={githubUrl} target="_blank" rel="noreferrer"><Code2 size={17} /> View on GitHub <ArrowUpRight size={15} /></a>
              <a className="button button-light" href={demoUrl} target="_blank" rel="noreferrer">Live Demo <ArrowUpRight size={15} /></a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-width footer-inner">
          <a className="wordmark" href="#top"><span className="wordmark-icon"><Rocket size={17} /></span>Startup<span>Link</span></a>
          <p>Built by <strong><a className="portfolio-link" href={portfolioUrl} target="_blank" rel="noreferrer">Tanmay Gundre</a></strong> · MCA · KKWIEER, Nashik</p>
          <span className="footer-note">Made to help good ideas find their people.</span>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
