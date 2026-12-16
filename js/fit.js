// JD fit check. Runs fully in the browser: a small sentence-embedding model (all-MiniLM-L6-v2,
// ~23 MB, downloaded once and cached by the browser) plus a keyword check. The pasted JD never leaves the page.
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
const MODEL = 'Xenova/all-MiniLM-L6-v2';

// [label shown, ...lowercase patterns]. Matched against the JD, then against the portfolio text.
const TERMS = [
  ['Product management', 'product manag', 'product owner'],
  ['Growth', 'growth'],
  ['A/B testing', 'a/b test', 'ab test', 'split test', 'experimentation', 'experiments'],
  ['CRO', 'cro', 'conversion rate', 'conversion optimi'],
  ['Funnel optimisation', 'funnel'],
  ['SEO', 'seo', 'organic traffic', 'search engine'],
  ['Lead generation', 'lead gen', 'leads'],
  ['Retention', 'retention', 'churn'],
  ['Monetisation', 'monetiz', 'monetis', 'pricing'],
  ['User research', 'user research', 'customer research', 'user interview'],
  ['Roadmapping', 'roadmap'],
  ['PRDs', 'prd', 'product requirement'],
  ['BRDs', 'brd', 'business requirement'],
  ['User stories', 'user stor'],
  ['Agile/Scrum', 'agile', 'scrum', 'sprint'],
  ['Backlog management', 'backlog'],
  ['Release management', 'release'],
  ['Stakeholder management', 'stakeholder'],
  ['Cross-functional leadership', 'cross-functional', 'cross functional'],
  ['Vendor management', 'vendor'],
  ['Wireframing', 'wirefram', 'prototyp'],
  ['Figma', 'figma'],
  ['Analytics', 'analytics', 'data-driven', 'data driven'],
  ['GA4', 'ga4', 'google analytics'],
  ['GTM', 'gtm', 'tag manager'],
  ['BigQuery', 'bigquery'],
  ['SQL', 'sql'],
  ['Python', 'python', 'pandas'],
  ['Looker Studio', 'looker'],
  ['Tableau', 'tableau'],
  ['Power BI', 'power bi'],
  ['Mixpanel', 'mixpanel'],
  ['Amplitude', 'amplitude'],
  ['Dashboards', 'dashboard'],
  ['KPIs and metrics', 'kpi', 'metrics', 'okr'],
  ['AI/LLM products', 'llm', 'generative ai', 'genai', 'gen ai', 'large language model', 'ai product', 'artificial intelligence'],
  ['Machine learning', 'machine learning', ' ml '],
  ['Prompt engineering', 'prompt'],
  ['Chatbots and voice bots', 'chatbot', 'voice bot', 'voicebot', 'conversational'],
  ['Automation', 'automat'],
  ['WhatsApp', 'whatsapp'],
  ['CRM', 'crm', 'salesforce', 'hubspot', 'zoho'],
  ['Payments', 'payment', 'razorpay', 'paytm', 'stripe'],
  ['Mobile apps', 'mobile app', 'android', 'ios app'],
  ['Firebase', 'firebase'],
  ['CMS', 'cms', 'content management'],
  ['Content', 'content'],
  ['UGC', 'ugc', 'user-generated', 'user generated', 'reviews'],
  ['Referral loops', 'referral'],
  ['Gamification', 'gamif'],
  ['EdTech', 'edtech', 'education', 'learning platform'],
  ['B2B / SaaS', 'b2b', 'saas'],
  ['Fintech', 'fintech'],
  ['E-commerce', 'e-commerce', 'ecommerce', 'marketplace'],
  ['APIs and integrations', 'api', 'integration'],
  ['Jira', 'jira'],
  ['Go-to-market', 'go-to-market', 'gtm strategy', 'launch'],
  ['Team leadership', 'mentor', 'people manag', 'lead a team', 'managing a team'],
];

const $ = (s) => document.querySelector(s);
const form = $('#fit-form'), jdBox = $('#jd'), statusEl = $('#fit-status'), out = $('#fit-result'), btn = $('#fit-btn');
let extractorPromise;

function loadModel() {
  extractorPromise ??= import(LIB).then(({ pipeline }) => pipeline('feature-extraction', MODEL, { dtype: 'q8' }));
  return extractorPromise;
}

const clean = (t) => t.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();

function profileChunks() {
  const sel = '#about p, .fact, .pf-case, .tl-item li, #projects .card, .skill-group, .entry';
  return [...document.querySelectorAll(sel)]
    .map((el) => clean(el.innerText.replace(/Read case study →/g, '')))
    .filter((t) => t.split(' ').length >= 3);
}

function jdChunks(jd) {
  return jd.split(/\n+|(?<=[.;!?])\s+|\s+[•·▪◦●-]\s+/)
    .map((t) => clean(t).replace(/^([-–•·*]|\d+[.)])\s*/, '')).filter((t) => t.split(' ').length >= 4).slice(0, 60);
}

function keywordCheck(jd, profile) {
  // Word start must be a boundary (so 'cro' doesn't hit 'microservices'); word end may run on ('monetiz' → 'monetization').
  const has = (text, pats) => pats.some((p) => new RegExp('(^|[^a-z])' + p.trim().replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).test(text));
  const j = jd.toLowerCase().replace(/\s+/g, ' '), p = profile.toLowerCase().replace(/\s+/g, ' ');
  const matched = [], missing = [];
  for (const [label, ...pats] of TERMS) if (has(j, pats)) (has(p, pats) ? matched : missing).push(label);
  return { matched, missing };
}

const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); // vectors are normalised, so dot = cosine

// ponytail: linear map of MiniLM cosine (≈0.25 unrelated field, ≈0.6 same role)  to 0–100; tune the
// two anchors if scores feel too harsh or too generous on real JDs.
const toPct = (s) => Math.max(0, Math.min(1, (s - 0.2) / (0.65 - 0.2))) * 100;

function esc(t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

function render({ score, verdict, matched, missing, evidence }) {
  out.innerHTML = `
    <div class="fit-score">
      <span class="tile__num">${score}%</span>
      <span><strong>${verdict}</strong><br><span class="muted">How closely this portfolio matches the job description</span></span>
    </div>
    ${matched.length ? `<div class="fit-block"><h3 class="pf-label">Skills in the JD that I have</h3><ul class="chips" role="list">${matched.map((m) => `<li class="pf-chip">${esc(m)}</li>`).join('')}</ul></div>` : ''}
    ${missing.length ? `<div class="fit-block"><h3 class="pf-label">In the JD, not on this site</h3><ul class="chips" role="list">${missing.map((m) => `<li class="pf-chip fit-chip--missing">${esc(m)}</li>`).join('')}</ul></div>` : ''}
    <div class="fit-block"><h3 class="pf-label">Where the JD lines up with my work</h3>
      <ul class="fit-evidence">${evidence.map((e) => `<li><span class="fit-req">“${esc(e.req)}”</span><span class="muted">${esc(e.ev)}</span></li>`).join('')}</ul></div>
    <p class="caption">A rough automated estimate, not a judgement. <a href="mailto:prabalgupta213@gmail.com">Email me</a> to talk about the role.</p>`;
  out.hidden = false;
}

jdBox?.addEventListener('focus', () => { loadModel().catch(() => {}); }, { once: true });

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const jd = jdBox.value.trim();
  const reqs = jdChunks(jd);
  if (reqs.length < 2) { statusEl.textContent = 'Please paste a fuller job description (a few lines at least).'; return; }
  btn.disabled = true; out.hidden = true;
  statusEl.textContent = 'Loading the model (about 23 MB, first time only)…';
  try {
    const extractor = await loadModel();
    statusEl.textContent = 'Comparing…';
    const prof = profileChunks();
    const embed = async (texts) => (await extractor(texts, { pooling: 'mean', normalize: true })).tolist();
    const [rv, pv] = [await embed(reqs), await embed(prof)];
    const best = rv.map((v, i) => {
      let k = 0, s = -1;
      pv.forEach((w, j) => { const c = dot(v, w); if (c > s) { s = c; k = j; } });
      return { req: reqs[i], ev: prof[k], s };
    });
    // Average the top two-thirds of requirements: JDs carry boilerplate (benefits, "about us") that shouldn't drag the score down.
    const sims = best.map((b) => b.s).sort((a, b) => b - a);
    const top = sims.slice(0, Math.max(2, Math.ceil(sims.length * 0.66)));
    const semantic = toPct(top.reduce((a, b) => a + b, 0) / top.length);
    const kw = keywordCheck(jd, prof.join(' ') + ' ' + document.querySelector('main').innerText);
    const kwTotal = kw.matched.length + kw.missing.length;
    // Few recognised terms means the JD is outside my field: a 2-of-2 keyword hit shouldn't count as 100%.
    const kwPct = kwTotal >= 4 ? (100 * kw.matched.length) / kwTotal : semantic * kwTotal / 4;
    const score = Math.round(0.6 * semantic + 0.4 * kwPct);
    const verdict = score >= 75 ? 'Strong match' : score >= 55 ? 'Good match' : score >= 35 ? 'Partial match' : 'Low match';
    const evidence = best.sort((a, b) => b.s - a.s).slice(0, 4).map((b) => ({ req: b.req.slice(0, 160), ev: b.ev.slice(0, 220) }));
    render({ score, verdict, matched: kw.matched, missing: kw.missing, evidence });
    statusEl.textContent = '';
    out.focus();
  } catch (err) {
    console.warn(err);
    statusEl.textContent = 'The model could not load in this browser. Please try again, or email me the JD.';
  } finally {
    btn.disabled = false;
  }
});
