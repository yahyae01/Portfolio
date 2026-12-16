// Builds the case study pages. Run: node tools/build-cases.cjs  then: node tools/seo.cjs
const fs = require('fs');
const OUT = require('path').join(__dirname, '..') + '/';

const PROJECTS = [
  { slug: 'oathur', name: 'Oathur', tag: 'Personal · SaaS', img: 'assets/oathur/hero.webp' },
  { slug: 'ogotit', name: 'Ogotit', tag: 'Personal · Lost & found', img: 'assets/ogotit/home.webp' },
  { slug: 'octosuite', name: 'Octosuite', tag: 'io-market · 2025', img: 'assets/octosuite/routing.webp' },
  { slug: 'onlinecheckwriter', name: 'OnlineCheckWriter', tag: 'Zil Money · Web', img: 'assets/ocw-web/cover.webp' },
  { slug: 'ocw-app', name: 'OCW Mobile App', tag: 'Zil Money · iOS & Android', img: 'assets/ocw-app/cover.webp' },
  { slug: 'zilbank-app', name: 'Zilbank App', tag: 'Zil Money · Mobile', img: 'assets/zilbank-app/cover.webp' },
  { slug: 'zilbank-web', name: 'Zilbank.com', tag: 'Zil Money · Web', img: 'assets/zilbank-web/cover.webp' },
  { slug: 'banker-data', name: 'Banker Data', tag: 'Dashboard · Data', img: 'assets/banker-data/cover.webp' },
  { slug: 'revoluce', name: 'Revoluce', tag: 'Branding · Logo', img: 'assets/revoluce/cover.webp' },
];

const head = (title, desc, og) => `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} — Case study · Yahya E</title>
  <meta name="description" content="${desc}" />
  
  <link rel="icon" href="assets/logo.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,100..900;1,300..600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="styles.css?v=5" />
</head>
<body>
  <div class="cursor" aria-hidden="true"><span class="cursor__label">View</span></div>
  <div class="cursor-dot" aria-hidden="true"></div>
  <div class="grid-overlay" aria-hidden="true">${'<span></span>'.repeat(12)}</div>

  <header class="nav" data-spec="Nav · sticky · blur(14px)">
    <a href="index.html" class="brand" aria-label="Yahya E, home">
      <svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true"><rect x="1" y="1" width="38" height="38" rx="11" fill="currentColor"/><path d="M11 11l7 10v8M25 11l-7 10" stroke="var(--paper)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="29.5" cy="27.5" r="3" fill="var(--accent)"/></svg>
      <span class="brand__name">Yahya E</span>
    </a>
    <nav class="nav__links" aria-label="Primary">
      <a href="index.html#work" class="is-active">Work</a>
      <a href="index.html#about">About</a>
      <a href="index.html#experience">Experience</a>
      <a href="index.html#contact">Contact</a>
    </nav>
    <div class="nav__tools">
      <button class="chip" id="inspectBtn" aria-pressed="false" title="Toggle inspect mode (I)"><span class="chip__dot"></span>Inspect</button>
      <button class="icon-btn" id="themeBtn" aria-label="Toggle dark mode" title="Toggle theme (T)"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9A7 7 0 0 1 12 3z" fill="currentColor"/></svg></button>
      <button class="icon-btn" id="cmdBtn" aria-label="Open quick menu" title="Quick menu (Ctrl K)"><kbd>⌘K</kbd></button>
    </div>
  </header>
`;

const more = (slug) => {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const others = [1, 2, 3, 4].map((k) => PROJECTS[(i + 1 + k) % PROJECTS.length]);
  return `
      <a class="next" href="${next.slug}.html" data-cursor="Next">
        <span class="eyebrow mono">Next case study</span>
        <b>${next.name} <i>→</i></b>
      </a>
      <div class="more">
        <span class="eyebrow mono">More projects</span>
        <div class="more__grid">
          ${others.map((p) => `<a href="${p.slug}.html"><img src="${p.img}" alt="" loading="lazy" />${p.name}<span>${p.tag}</span></a>`).join('\n          ')}
        </div>
      </div>`;
};

const foot = `
  <footer class="footer">
    <span class="mono">© <span id="year"></span> Yahya E — Designed in Figma, built by hand with HTML/CSS/JS.</span>
    <span class="mono footer__hint">Press <kbd>I</kbd> to inspect · <kbd>T</kbd> theme · <kbd>Ctrl K</kbd> menu</span>
  </footer>
  <div class="cmd" id="cmd" role="dialog" aria-modal="true" aria-label="Quick menu" hidden>
    <div class="cmd__panel"><input class="cmd__input" id="cmdInput" placeholder="Jump to…" autocomplete="off" /><ul class="cmd__list" id="cmdList"></ul></div>
  </div>
  <div class="toast mono" id="toast" role="status" aria-live="polite"></div>
  <script src="script.js?v=4"></script>
</body>
</html>
`;

// ---------- building blocks ----------
const hero = ({ eyebrow, name, lede, meta, actions = '' }) => `
      <a class="back" href="index.html#work">← All work</a>
      <section class="case__hero">
        <span class="eyebrow mono reveal">${eyebrow}</span>
        <h1 class="reveal${name.length > 9 ? " long" : ""}" data-spec="H1 · Inter Tight 800 · fluid">${name}<span>.</span></h1>
        <p class="case__lede reveal">${lede}</p>
        <dl class="case__meta reveal">
          ${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('\n          ')}
        </dl>
        ${actions ? `<div class="case__actions reveal">${actions}</div>` : ''}
      </section>`;
const cover = (src, url, alt) => `
      <figure class="frame cover reveal" data-spec="Cover">
        <div class="frame__bar"><i></i><i></i><i></i><span class="frame__url">${url}</span></div>
        <img src="${src}" alt="${alt}" />
      </figure>`;
let n = 0;
const block = (label, title, body) => `
      <section class="block">
        <div class="block__label reveal"><span class="eyebrow mono">${String(++n).padStart(2, '0')}</span><b>${label}</b></div>
        <div class="block__body">
          <h2 class="reveal">${title}</h2>
          ${body}
        </div>
      </section>`;
const p = (t) => `<p class="reveal">${t}</p>`;
const quote = (t) => `<p class="quote reveal">${t}</p>`;
const cards = (items, cls = '') => `<div class="cards ${cls}">${items.map(([k, h, t]) => `<article class="reveal"><span class="mono">${k}</span><h4>${h}</h4><p>${t}</p></article>`).join('')}</div>`;
const decisions = (items) => `<ol class="decisions">${items.map(([h, t]) => `<li class="reveal"><div><h4>${h}</h4><p>${t}</p></div></li>`).join('')}</ol>`;
const flow = (items) => `<div class="flow reveal">${items.map((s) => `<span>${s}</span>`).join('<i>→</i>')}</div>`;
const stats = (items) => `<div class="statrow reveal">${items.map(([b, s, sm]) => `<div><b>${b}</b><span>${s}</span>${sm ? `<small>${sm}</small>` : ''}</div>`).join('')}</div>`;
const stack = (items) => `<div class="stackline reveal">${items.map((s) => `<span>${s}</span>`).join('')}</div>`;
const shot = (src, url, title, cap, alt) => `
        <figure class="shot reveal">
          <div class="frame"><div class="frame__bar"><i></i><i></i><i></i><span class="frame__url">${url}</span></div><img src="${src}" alt="${alt || title}" loading="lazy" /></div>
          <figcaption><b>${title}</b><span>${cap}</span></figcaption>
        </figure>`;
const shots = (...s) => `<div class="shots">${s.join('')}</div>`;
const gal = (items, wide) => `<div class="gal ${wide ? 'gal--wide' : ''}">${items.map(([src, cap]) => `<figure class="reveal"><img src="${src}" alt="${cap}" loading="lazy" /><figcaption>${cap}</figcaption></figure>`).join('')}</div>`;
const embed = (src, label) => `<div class="embed reveal" data-src="${src}" data-spec="Live Figma prototype"><button class="embed__load" type="button"><b>▶ Open interactive prototype</b><span>${label} · loads from Figma</span></button></div>`;
const compare = (before, after, bl = 'Before', al = 'After') => `
          <div class="compare reveal" data-spec="Before / after · drag">
            <img src="${after}" alt="${al} design" />
            <img class="compare__before" src="${before}" alt="${bl} design" />
            <span class="compare__tag compare__tag--b">${bl}</span><span class="compare__tag compare__tag--a">${al}</span>
            <span class="compare__line"></span><span class="compare__knob">⇆</span>
            <input type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after" />
          </div>`;
const btn = (href, t, ghost) => `<a class="btn ${ghost ? 'btn--ghost' : 'btn--brand'}" href="${href}" target="_blank" rel="noopener" data-magnetic>${t}</a>`;

const page = (slug, cls, title, desc, og, body) => {
  fs.writeFileSync(OUT + slug + '.html', head(title, desc, og) + `
  <main class="case ${cls}">
    <div class="case__wrap">${body}
${more(slug)}
    </div>
  </main>
` + foot);
  console.log('wrote', slug + '.html');
};

const FIG = {
  ocw: 'https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fwww.figma.com%2Fproto%2FI01Uf9GDQhgb5behHpDFgq%2Focw%3Fpage-id%3D0%253A1%26node-id%3D111-228%26starting-point-node-id%3D111%253A228%26scaling%3Dscale-down-width%26mode%3Ddesign%26t%3DYUTrTJ2RkiSBykfu-1',
  zilweb: 'https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fwww.figma.com%2Fproto%2FUfgSP0B1OLNqwVt52FXZU2%2FZilbank-website%3Fpage-id%3D0%253A1%26node-id%3D132-973%26starting-point-node-id%3D132%253A973%26scaling%3Dscale-down-width%26mode%3Ddesign%26t%3DjLlEN7kOTvmPhdyN-1',
  banker: 'https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fwww.figma.com%2Fproto%2FkbXLnd4hGi9oJiiFiSMchY%2FBanker-data-final%3Fpage-id%3D0%253A1%26type%3Ddesign%26node-id%3D1-264%26viewport%3D776%252C-178%252C0.26%26t%3D3UrXide2h6nDI8rE-1%26scaling%3Dscale-down-width%26starting-point-node-id%3D1%253A264%26mode%3Ddesign',
};

// =====================================================================
// 1. OnlineCheckWriter — web redesign (richest: Framer + Behance research)
n = 0;
page('onlinecheckwriter', 'case--ocw', 'OnlineCheckWriter', 'Redesign of OnlineCheckWriter, a US B2B payments platform: research, personas, journey map, information architecture and a full design system by Yahya E.', 'assets/ocw-web/cover.webp', `
${hero({
  eyebrow: 'Case study · Zil Money · 2023',
  name: 'OnlineCheckWriter',
  lede: 'A B2B payments platform used by <em>900,000+ businesses</em> — redesigned from scattered tables into one clear flow.',
  meta: [['Role', 'Sole product designer — research to handoff'], ['Company', 'Zil Money (US)'], ['Platform', 'Web app · B2B fintech'], ['Scope', 'UX research, IA, UI, design system'], ['Status', '<a href="https://live.onlinecheckwriter.com/login" target="_blank" rel="noopener">Live ↗</a>']],
  actions: btn('https://live.onlinecheckwriter.com/login', 'View live product ↗'),
})}
${cover('assets/ocw-web/cover.webp', 'onlinecheckwriter.com', 'Redesigned OnlineCheckWriter dashboard on a desktop screen')}
${block('Overview', 'Checks, ACH, wires and cards — <em>for US businesses.</em>', [
  p('OnlineCheckWriter helps businesses manage bank accounts, send and receive payments, and create and print checks digitally — with ACH, wire transfers, check mailing and bank integrations in one place.'),
  stats([['900K+', 'Business customers', 'From my research summary'], ['$70B+', 'Processed in transactions'], ['1', 'Designer — me, end to end']]),
].join('\n          '))}
${block('The challenge', 'Old, table-heavy, and <em>hard to pay with.</em>', [
  p('The old platform had clear pain points: <strong>outdated visuals</strong> with low user ratings, <strong>table-heavy layouts</strong> that made navigation hard, and <strong>payment workflows scattered</strong> across many pages. Drag the slider to see the change.'),
  compare('assets/ocw-web/old-table.webp', 'assets/ocw-web/dashboard.webp', 'Old', 'Redesign'),
  quote('Redefine the experience by blending familiar structure with a modern, calm interface.'),
].join('\n          '))}
${block('Users', 'Two people I designed for, <em>every day.</em>', `
          <div class="personas">
            <article class="persona reveal">
              <div class="persona__top"><span class="persona__avatar">M</span><div><h4>Michael</h4><span>42 · Small business owner (retail) · Texas</span></div></div>
              <p>Runs a mid-sized retail business with many vendors and employees. Needs one reliable tool to pay people, track cash flow and stop doing checks, ACH and wires by hand.</p>
              <div><span class="label">Goals</span><ul class="goals"><li>Pay vendors, staff and suppliers easily</li><li>Automate recurring payments</li><li>Keep records ready for tax</li></ul></div>
              <div><span class="label">Pain points</span><ul class="pains"><li>Juggling payment methods separately</li><li>Manual check writing causes errors</li><li>Worried about fraud</li></ul></div>
            </article>
            <article class="persona reveal">
              <div class="persona__top"><span class="persona__avatar">S</span><div><h4>Sarah Mitchell</h4><span>35 · Senior accountant · New York</span></div></div>
              <p>Handles vendors, payroll and high-volume transactions for a mid-sized company. Responsible for accurate records, reconciling payments and cutting manual errors.</p>
              <div><span class="label">Goals</span><ul class="goals"><li>Automate payroll and vendor payments</li><li>Real-time reconciliation</li><li>Less time on manual work</li></ul></div>
              <div><span class="label">Pain points</span><ul class="pains"><li>Bulk payments are complex</li><li>Bank fees on wires and checks</li><li>Reconciling with accounting tools is slow</li></ul></div>
            </article>
          </div>`)}
${block('Research', 'What the numbers <em>told me.</em>', [
  p('I combined a <strong>qualitative survey</strong> (how people found the product, which features they use, how easy setup was, what problems they hit) with <strong>product usage data</strong>. Four findings shaped the redesign:'),
  stats([['30%', 'of users dropped off in onboarding before linking a bank', '→ clearer guidance & other verification options'], ['5.2 min', 'average time to complete one payment', '→ remove friction in the payment flow'], ['70%', 'more clicks on “New check” than any other action', '→ make the main action the hero'], ['60%', 'of live-chat requests were about “Bank verification failed”', '→ better error messages & help in context']]),
].join('\n          '))}
${block('Process', 'Deep dive, listen, <em>then iterate.</em>', [
  flow(['Deep dive into every feature', 'Insights from customer support', 'Align with the CEO', 'Design & iterate', 'Refine with feedback']),
  p('Customer support showed me the real problems people kept asking about. The CEO — also one of the platform’s heaviest users — helped align the redesign with where the product was going. Then I designed, tested and refined in loops.'),
].join('\n          '))}
${block('Information architecture', 'A map of <em>everything,</em> before any pixels.', [
  p('The product had grown feature by feature. I mapped it into clear groups — bank accounts, wallet, payment module, cloud bank and cards — with a sidebar for everyday tools like payees, bills, invoices and payroll by credit card.'),
  `<img class="big-img reveal" src="assets/ocw-web/ia.webp" alt="Information architecture diagram of OnlineCheckWriter" loading="lazy" data-spec="IA · from Behance research" />`,
].join('\n          '))}
${block('Journey map', 'Where people felt <em>cautious — and why.</em>', `
          <div class="table-scroll reveal"><table class="journey">
            <thead><tr><th>Stage</th><th>What they do</th><th>Feeling</th><th>Opportunity</th></tr></thead>
            <tbody>
              <tr><td>Onboarding &amp; KYB</td><td>Business details, KYC documents, wait for approval</td><td><span class="feel">cautious</span><span class="feel">trusting</span></td><td>Faster automated approval, clearer document guidance</td></tr>
              <tr><td>Connect bank</td><td>Plaid or manual entry, micro-deposit check</td><td><span class="feel">hopeful</span><span class="feel">secure</span></td><td>More supported banks, live connection status</td></tr>
              <tr><td>Add payee</td><td>Business name, bank info, tax ID, tags</td><td><span class="feel">organized</span><span class="feel">in control</span></td><td>Bulk payee import, smarter verification</td></tr>
              <tr><td>Verify ACH</td><td>Extra checks for high-value transfers, limits, approvals</td><td><span class="feel">secure</span><span class="feel">responsible</span></td><td>Real-time approval tracking, fraud alerts</td></tr>
              <tr><td>Pay</td><td>Choose ACH, wire, check or eCheck, confirm, schedule</td><td><span class="feel">relieved</span><span class="feel">confident</span></td><td>Faster bulk payments, suggest the best method</td></tr>
              <tr><td>Track &amp; reconcile</td><td>Sync with QuickBooks / Xero, filter history, reports</td><td><span class="feel">in control</span><span class="feel">data-driven</span></td><td>Smarter reconciliation, better search</td></tr>
            </tbody>
          </table></div>`)}
${block('Design approach', 'Familiar structure, <em>modern feel.</em>', decisions([
  ['One side-view payment panel', 'Banks, cards and wallets used to live in separate tables on different pages. I brought them into a single side panel, so paying from any source happens in one place.'],
  ['Pay and Receive, side by side', 'A simple Pay / Receive switch with "Pay from → Pay as" selectors turns a long form into one readable sentence.'],
  ['Tradition meets modern', 'Kept the structured grids and familiar workflows long-time users rely on, and added clean type, minimal icons and smooth motion for new users.'],
  ['A design system for a complex product', 'Reusable components — selectors, buttons, tabs, inputs, shadows and light/dark colour themes — so every new feature looks and works the same.'],
]))}
${shots(
  shot('assets/ocw-web/payments.webp', 'Payments · side panel', 'Unified payment panel', 'Bank accounts, wallets and cards in one side view — pick a source and pay without leaving the page.'),
  shot('assets/ocw-web/old-check.webp', 'Old · New check', 'Where we started', 'The old "New check" screen — the most-used action, buried in a busy form. It became the hero of the new design.'),
)}
${block('Design system', 'Built once, <em>used everywhere.</em>', [
  p('I created and maintained the whole design system myself — custom selectors for banks, wallets, cards and payees, button families for money actions (send, receive, transfer, recharge), tabs, progress steps, shadows and two colour themes.'),
  gal([['assets/ocw-web/ds-selector.webp', 'OCW selectors — bank, wallet, card, payee'], ['assets/ocw-web/ds-components.webp', 'Buttons, links, tabs and progress'], ['assets/ocw-web/ds-colors.webp', 'Light and dark colour themes']]),
].join('\n          '))}
${block('Prototype', 'Click through <em>the real flow.</em>', embed(FIG.ocw, 'OnlineCheckWriter web'))}
${block('Marketing visuals', 'Explaining features <em>at a glance.</em>', [
  p('I also designed launch visuals for new features like paying payroll by credit card.'),
  gal([['assets/ocw-web/card-1.webp', 'Pay by credit card'], ['assets/ocw-web/card-2.webp', 'The future of payroll processing']]),
].join('\n          '))}
${block('Learnings', 'What this project <em>taught me.</em>', decisions([
  ['Onboarding is everything', 'People need clear guidance to finish verification — or they leave before they ever pay.'],
  ['Speed matters', 'Every extra step in a payment flow costs time and trust.'],
  ['Errors must be proactive', 'Better messages in the right place cut frustration and support tickets.'],
  ['Data sharpens design', 'Click and usage data showed what to make the hero.'],
  ['A design system scales a team of one', 'Owning the system kept a big, complex product consistent.'],
]))}`);

// =====================================================================
// 2. OCW Mobile App
n = 0;
page('ocw-app', 'case--ocwapp', 'OCW Mobile App', 'OnlineCheckWriter mobile app: business payments — checks, ACH, wires and virtual cards — designed for iOS and Android by Yahya E.', 'assets/ocw-app/cover.webp', `
${hero({
  eyebrow: 'Case study · Zil Money · 2023',
  name: 'OCW App',
  lede: 'Business payments <em>in your pocket</em> — checks, ACH, wires and virtual cards in one simple app.',
  meta: [['Role', 'Product designer — UX/UI end to end'], ['Company', 'Zil Money (US)'], ['Platform', 'iOS &amp; Android'], ['Scope', 'Flows, UI, prototypes, design system'], ['Status', 'Live']],
  
})}
<figure class="frame cover reveal" data-spec="Cover"><img src="assets/ocw-app/hero.webp" alt="Business payment app shown on a phone" /></figure>
${block('Overview', 'My first mobile project — <em>built from scratch.</em>', [
  p('The OnlineCheckWriter app makes business payments secure, fast and simple: checks, ACH transfers, wire transfers and virtual cards, with bank syncing and real-time tracking.'),
  p('It was my first mobile project, covering both Android and iOS.'),
].join('\n          '))}
${block('The problem', 'A powerful web app, <em>stuck on a desk.</em>', [
  p('Business owners could manage payments on the web, but they needed to approve and send them on the go. The challenge: turn a complex web payment interface into a <strong>simple, intuitive mobile experience</strong> — without losing the power.'),
  quote('Pay anyone, any way, from anywhere — in a few taps.'),
].join('\n          '))}
${block('Process', 'From stakeholders <em>to real feedback.</em>', [
  flow(['Stakeholder input', 'Customer feedback via support', 'Wireframes & prototypes', 'Iterate']),
  cards([['01', 'Stakeholders', 'Understood business rules and payment complexity with the core team.'], ['02', 'Customer support', 'Collected real pain points and feature requests from users.'], ['03', 'Prototypes', 'Low- and high-fidelity prototypes to map every payment flow.']]),
].join('\n          '))}
${block('Solution', 'Every way to pay, <em>one clean flow.</em>', [
  cards([['Pay', 'All payment types', 'Checks, ACH, wire and virtual cards with the same simple steps.'], ['Banks', 'Bank integration', 'Securely sync and switch between many bank accounts.'], ['Live', 'Real-time tracking', 'Instant notifications for every transaction.']]),
  p('Role-based permissions also let teams manage payments together, safely.'),
].join('\n          '))}
${shots(
  shot('assets/ocw-app/screens.webp', 'Key screens', 'Home, pay, add source, onboarding', 'A dashboard with quick Pay / Request actions, banks, wallets and cards — and a friendly, illustrated onboarding with personal and business verification.'),
  shot('assets/ocw-app/flows.webp', 'Payment flows', 'Payment flows', 'From choosing a source to confirming the amount — big numbers, clear buttons, one decision per screen.'),
)}
${block('Design system', 'Small details, <em>big consistency.</em>', [
  p('A compact mobile system: text and border colours, a calm indigo + green theme, button families for pages, modals and payments, and list patterns for banks, wallets and payees.'),
  gal([['assets/ocw-app/ds.webp', 'Type, inputs and components'], ['assets/ocw-app/buttons.webp', 'Buttons and list patterns with spacing specs']]),
].join('\n          '))}
${block('Results', 'Faster payments, <em>happier users.</em>', [
  stats([['30%', 'increase in user engagement'], ['50%', 'less time to process a payment'], ['👍', 'positive feedback on simplicity and security']]),
  p('The app turned a desk-bound payment tool into a mobile-first experience, giving business owners real flexibility.'),
].join('\n          '))}`);

// =====================================================================
// 3. Zilbank App
n = 0;
page('zilbank-app', 'case--zilbank', 'Zilbank App', 'Zilbank mobile app: a minimal business banking and payments app for US small businesses, designed by Yahya E.', 'assets/zilbank-app/cover.webp', `
${hero({
  eyebrow: 'Case study · Zil Money · 2023',
  name: 'Zilbank App',
  lede: 'Business banking for small businesses — <em>calm, minimal,</em> and out of the way.',
  meta: [['Role', 'Product designer — UX/UI'], ['Company', 'Zil Money (US)'], ['Platform', 'iOS &amp; Android'], ['Scope', 'Research, flows, UI, design system'], ['Status', '<a href="https://apps.apple.com/in/app/zilbank/id1576803726" target="_blank" rel="noopener">Live on App Store ↗</a>']],
  actions: btn('https://apps.apple.com/in/app/zilbank/id1576803726', 'View on App Store ↗'),
})}
<figure class="frame cover reveal" data-spec="Cover"><img src="assets/zilbank-app/cover.webp" alt="Zilbank mobile app screens" /></figure>
${block('Overview', 'Focus on work, <em>not on banking.</em>', [
  p('Zilbank is a US business platform with simple business accounts and payment tools, mainly for small businesses. The goal: a clean, distraction-free app so owners can handle money quickly and get back to work.'),
].join('\n          '))}
${block('Approach', 'An extension of the web — <em>not a new product.</em>', [
  p('Zilbank started on the web, so I designed the app as its <strong>mobile extension</strong>. Existing users should feel at home instantly. I studied competitors, gathered insights from stakeholders and used customer-support feedback to fix the most common pain points.'),
  flow(['Competitor study', 'Stakeholder insights', 'Support feedback', 'Design', 'Feedback loops']),
].join('\n          '))}
${block('Key decisions', 'Four choices that <em>shaped the app.</em>', decisions([
  ['Minimalist interface', 'A clean, structured layout for a business audience that values speed over decoration.'],
  ['Streamlined payment flow', 'Fewer steps for every transaction to remove friction.'],
  ['Consistent with the web', 'Same design principles as the web platform — no learning curve for existing users.'],
  ['Real-world feedback', 'Regular loops with business users and support teams kept the design grounded.'],
]))}
${shots(
  shot('assets/zilbank-app/screens.webp', 'Zilbank · core screens', 'Accounts, cards and payments', 'Balance first, then cards and recent payees — the things owners check most, in the order they need them.'),
  shot('assets/zilbank-app/onboarding.webp', 'Zilbank · onboarding', 'Friendly onboarding', 'Simple, illustrated steps to sign up and verify a business account.'),
)}
${block('Design system', 'A tidy kit <em>for a tidy app.</em>', gal([['assets/zilbank-app/ds.webp', 'Inputs, buttons, colours and states'], ['assets/zilbank-app/home.webp', 'Home and send money']]))}
${block('Outcome', 'A trusted app <em>for small businesses.</em>', p('Zilbank brought its web-based financial service to mobile as one seamless experience. By putting minimalism, efficiency and consistency first, the app gives small businesses a reliable, intuitive way to bank and pay — and it’s live on the App Store.'))}`);

// =====================================================================
// 4. Zilbank.com web app
n = 0;
page('zilbank-web', 'case--zilbank', 'Zilbank.com', 'Zilbank web app and landing page: a flat, functional business banking interface designed by Yahya E.', 'assets/zilbank-web/cover.webp', `
${hero({
  eyebrow: 'Case study · Zil Money · 2022',
  name: 'Zilbank.com',
  lede: 'A business banking web app where <em>clarity beats decoration.</em>',
  meta: [['Role', 'Product designer'], ['Company', 'Zil Money (US)'], ['Platform', 'Web app + landing page'], ['Scope', 'IA, UI, payment flows, landing page'], ['Status', 'Live']],
  
})}
<figure class="frame cover reveal" data-spec="Cover"><img src="assets/zilbank-web/cover.webp" alt="Zilbank web app on a desktop screen" /></figure>
${block('Objective', 'Simple, flat — <em>and on purpose.</em>', [
  p('The goal was not a flashy product. It was an interface that <strong>feels intuitive for business users</strong>, shows banking features in a clear, minimal layout, and keeps people focused on accounts, cards and payments.'),
  quote('Functionality first. Nothing on screen that slows a decision down.'),
].join('\n          '))}
${block('Design approach', 'Four rules <em>I designed by.</em>', decisions([
  ['Minimal, flat design', 'Clean lines, soft contrast, neutral colours and subtle accents to guide attention without noise.'],
  ['Function over flair', 'Key actions — ACH, wires, card management — recognisable instantly. No animation that slows people down.'],
  ['Clear information architecture', 'A grid layout separating accounts, cards and payment methods; every key task within one or two clicks.'],
  ['Confident payment flows', 'Step-by-step forms for ACH, wire and international transfers, with progress indicators and clear feedback.'],
]))}
${shots(
  shot('assets/zilbank-web/dashboard.webp', 'Zilbank · dashboard', 'Accounts dashboard', 'Accounts, cards and transactions on a clean grid — scannable at a glance.'),
  shot('assets/zilbank-web/transfer.webp', 'Zilbank · transfer', 'Step-by-step transfer', 'One clear form with labels and a big amount, so sending money never feels risky.'),
)}
${block('Onboarding &amp; system', 'Getting in, <em>and staying consistent.</em>', gal([['assets/zilbank-web/signup.webp', 'Sign-up flow'], ['assets/zilbank-web/ds.webp', 'Inputs, dropdowns, tags and buttons']]))}
${block('Landing page', 'Click through <em>the landing page.</em>', embed(FIG.zilweb, 'Zilbank website'))}
${block('Zil Money sales page', 'Selling the bigger story: <em>money made easy.</em>', [
  p('For the parent brand, Zil Money, I designed a long-form sales page — big promises up top, proof in numbers, then every way to send and receive money explained simply.'),
  gal([['assets/zilbank-web/pitch-1.webp', 'Hero, stats and banking partners'], ['assets/zilbank-web/pitch-2.webp', 'Account and credit features, pay from → pay as']]),
].join('\n          '))}
${block('Outcome', 'Fast, focused — <em>and ready for mobile.</em>', p('The web app delivered a clean, functional experience for managing accounts, payments and operations without distraction — and laid the foundation for the mobile app, keeping both platforms consistent.'))}`);

// =====================================================================
// 5. Banker Data
n = 0;
page('banker-data', 'case--banker', 'Banker Data', 'Banker Data: a dashboard that connects business bank accounts and turns banking data into insights, designed by Yahya E.', 'assets/banker-data/cover.webp', `
${hero({
  eyebrow: 'Case study · Product design · 2023',
  name: 'Banker Data',
  lede: 'All your business bank accounts in one place — turned into <em>insights you can act on.</em>',
  meta: [['Role', 'Product designer'], ['Type', 'Web dashboard · Fintech'], ['Platform', 'Desktop web'], ['Scope', 'Product, UX/UI, data viz, prototype'], ['Tools', 'Figma']],
  
})}
<figure class="frame cover reveal" data-spec="Cover"><img src="assets/banker-data/cover.webp" alt="Banker Data dashboard in dark mode" /></figure>
${block('The problem', 'Money in many banks — <em>and no clear picture.</em>', [
  p('Businesses struggle to see their banking data in real time when it’s spread across many accounts and banks. That makes it hard to track cash flow, spot trends and make good decisions.'),
].join('\n          '))}
${block('Solution', 'One platform, <em>full picture.</em>', cards([
  ['01', 'Unified dashboard', 'Real-time data from every connected bank account.'],
  ['02', 'Insights &amp; analytics', 'Cash flow, income vs expenses and upcoming payments, visualised.'],
  ['03', 'Smart tips', 'AI suggestions to improve cash flow and cut unnecessary costs.'],
  ['04', 'Custom alerts', 'Notifications for unusual transactions or low balances.'],
  ['05', 'Bank-grade security', 'End-to-end encryption to protect every byte of data.'],
  ['06', 'Custom widgets', 'Users choose the numbers that matter most to them.'],
]))}
${shots(
  shot('assets/banker-data/dashboard.webp', 'Banker Data · dashboard', 'Light dashboard', 'Balances on top, cash-flow charts in the middle, transactions below — a clear reading order from summary to detail.'),
  shot('assets/banker-data/connect.webp', 'Banker Data · connect bank', 'Connect your banks', 'Pick a bank, sign in securely, done. The first step had to feel effortless — and safe.'),
)}
${block('Design approach', 'Simple, clear — <em>interactive.</em>', decisions([
  ['Clean, minimal dashboards', 'Interactive charts with lots of air, so numbers are easy to read.'],
  ['Effortless exploration', 'Intuitive navigation to move from overview to any transaction.'],
  ['Light and dark themes', 'A calm light mode for daily work and a rich dark mode for focus.'],
]))}
${block('System', 'Reports and components.', gal([['assets/banker-data/report.webp', 'Finance report'], ['assets/banker-data/ds.webp', 'Buttons, icons, type and transaction states']]))}
${block('Prototype', 'Try the <em>dashboard.</em>', embed(FIG.banker, 'Banker Data'))}`);

// =====================================================================
// 6. Revoluce
n = 0;
page('revoluce', 'case--revoluce', 'Revoluce', 'Revoluce: logo and brand identity for a structural drawing team, designed by Yahya E.', 'assets/revoluce/cover.webp', `
${hero({
  eyebrow: 'Case study · Branding · 2024',
  name: 'Revoluce',
  lede: 'A logo for a structural drawing team — <em>precise, clean, technical.</em>',
  meta: [['Role', 'Brand designer'], ['Client', 'Revoluce'], ['Type', 'Logo &amp; identity'], ['Deliverables', 'Logo, stationery, signage'], ['Tools', 'Illustrator, Photoshop']],
})}
<figure class="frame cover reveal" data-spec="Cover"><img src="assets/revoluce/cover.webp" alt="Revoluce logo on a red billboard" /></figure>
${block('Overview', 'A team that draws <em>structures.</em>', p('Revoluce is a structural drawing team that creates precise structural plans. They needed a logo that reflects their work: clean, modern and technical.'))}
${block('Design approach', 'Precision you can <em>see.</em>', decisions([
  ['A thin typeface', 'Light, even strokes echo technical drawings and fine measured lines.'],
  ['Clean lines, minimal style', 'Nothing decorative — just like a good structural plan.'],
  ['A hidden mark', 'The "v" becomes an envelope-like symbol in a solid block — one bold detail inside a quiet wordmark.'],
  ['A simple palette', 'Signal red, black and white for a professional, confident look.'],
]))}
${block('Applications', 'The identity <em>in the world.</em>', gal([['assets/revoluce/card.webp', 'Business cards'], ['assets/revoluce/letter.webp', 'Letterhead'], ['assets/revoluce/book.webp', 'Brand book cover']]))}`);

// =====================================================================
// 7. Octosuite — routing dashboard (real screen from Yahya)
n = 0;
page('octosuite', 'case--octo', 'Octosuite', 'Octosuite: invoice automation for European B2B. Invoices come in through SFTP, email and API, and go out through eBill, email, ePost or print, based on each document’s priority. Designed solo by Yahya E at io-market AG.', 'assets/octosuite/routing.webp', `
${hero({
  eyebrow: 'Case study · io-market AG · 2025 · Latest',
  name: 'Octosuite',
  lede: 'Invoice automation for European B2B — every document finds <em>the right channel.</em>',
  meta: [['Role', 'Lead designer — end-to-end UX/UI, solo'], ['Company', 'io-market AG'], ['Platform', 'Web · Enterprise B2B'], ['Channels', 'eBill · Email · ePost · Print'], ['Workflow', 'AI-assisted ideation &amp; prototyping']],
})}
${cover('assets/octosuite/routing.webp', 'octosuite / routing overview', 'Octosuite routing overview: invoices come in from SFTP, email and API, are processed in the middle, and go out to eBill network, digital email and physical print')}
${block('The product', 'One hub for <em>every invoice.</em>', [
  p('Octosuite automates how companies send invoices and documents. Files come in from many sources, get checked and processed, and then go out through the best channel for each customer.'),
  p('The channel depends on the <strong>priority of the document</strong> and what the receiver can accept: <strong>eBill</strong> first, then <strong>digital email</strong>, <strong>ePost</strong> or <strong>physical print</strong>. If one channel fails, the document falls back to the next one — so nothing gets lost.'),
  flow(['SFTP · Email · API', 'Intake &amp; validation', 'Priority routing', 'eBill · Email · ePost · Print']),
].join('\n          '))}
${block('The challenge', 'Thousands of documents, <em>one clear picture.</em>', [
  p('Finance and operations teams need to know, at a glance: how many documents came in, how many are still processing, how many were sent, and where something went wrong.'),
  p('Before, this was spread across logs and separate tools. The hard part was showing the full journey of a document — from source to channel — in a single screen that a non-technical person can read.'),
].join('\n          '))}
${block('Key screen', 'The routing <em>overview.</em>', [
  p('I designed the overview as a <strong>left-to-right flow</strong>, the same way a document actually moves. Inputs on the left, processing in the middle, output channels on the right. Lines connect them, so the path is easy to follow.'),
  cards([
    ['In', 'Input sources', 'SFTP upload, email gateway and API. Each card shows incoming files, the split by format (PDF, XML, JSON) and how many were effective vs. errors.'],
    ['Mid', 'Processing', 'Three numbers that matter: intake volume, in progress, and effective count — with the error rate shown next to each, and a clear "Ready to route" status.'],
    ['Out', 'Output channels', 'eBill network, digital email and physical print. Each shows total, effective, errors and <strong>fallback</strong> — documents that were re-sent through another channel.'],
  ]),
].join('\n          '))}
${block('Design decisions', 'Small details that <em>help people act.</em>', decisions([
  ['Effective vs. errors, side by side', 'Every card splits the good result from the problems. A user sees right away where to look, without opening a report.'],
  ['Fallback is its own number', 'A fallback is not an error — the document still arrived. Showing it in orange, apart from red errors, keeps the team calm and the data honest.'],
  ['Colour only for meaning', 'The dark UI stays quiet. Colour is used only for status: green for done, yellow for in progress, red for errors, orange for fallback.'],
  ['Numbers in the European format', 'Built for European teams, so numbers use the local format (1.123) people already read every day.'],
]))}
${block('How I worked', 'AI as my <em>design partner.</em>', [
  p('I delivered the full design and prototype using an <strong>AI-driven workflow</strong>: AI-assisted ideation to explore many directions quickly, then rapid prototyping to test flows early — leaving more time for the decisions that need human judgment.'),
  p('At io-market I also introduced this AI-driven design and development process to the wider team, using tools like <strong>Google AI Studio, Bolt.new and Lovable</strong> for faster front-end design and code generation.'),
  stack(['End-to-end UX/UI', 'Solo lead designer', 'Data visualisation', 'AI-assisted ideation', 'Rapid prototyping', 'Google AI Studio', 'Bolt.new', 'Lovable', 'Figma']),
].join('\n          '))}
${block('Outcome', 'From idea to <em>working prototype.</em>', p('The full design and prototype were delivered by one designer, using an AI-driven workflow — proof that a small team can move fast on complex enterprise products without losing quality.'))}`);
