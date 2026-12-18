/**
 * @title Reporting Suite Stokke
 * @description Stokke paid search reporting suite: Overview, Strategic, Campaign Deep Dive
 * and Ask the data. Reads the Stokke-only explore stokke_pacing_looker_dtable (DTB-121). Copied from the
 * Paid Search Story mashup; branding is centralised in the BRAND block near the top.
 * @created 2026-11-02T00:00:00-03:00
 *
 * @looker-dashboard-id   68
 * @looker-instance       https://looker.deptagency.com
 * @published-at          2026-11-03T18:11:24Z
 * @published-by          Daiana Guazzetti
 * @toolkit-version       1.1.2
 */
import { DataApp, html, nothing } from '/runtime/data-app.js';

export const elementName = 'reporting-suite-stokke-app';

// The explore the queries run against, and the view that prefixes every field name.
// They differ here: stokke_pacing_looker_dtable sets view_name, so the fields keep the view's name.
// Do not collapse these back into one constant.
const EXPLORE = 'stokke_pacing_looker_dtable';
const V = 'stokke_pacing_looker_dtable';
const f = n => `${V}.${n}`;
// Budget & goals (Overview): Christy's budget sheet, loaded by Matillion and modelled in the stokke_budget_pacing explore,
// whose view has the same name. Account-level rows only in this version; segment rows (any Dimension filled) are ignored.
const BS_EXPLORE = 'stokke_budget_pacing';
const bsf = n => `${BS_EXPLORE}.${n}`;
const BS_FIELDS = ['budget_name', 'period_type', 'start_date', 'end_date', 'period_days', 'budget_amount', 'currency', 'notes'];
const BS_GOAL_METRIC = 'conversions'; // goal_metric compared case-insensitively; other goal metrics are ignored for now
const BS_INFO = 'From the Stokke budget sheet, prorated by day for the period.';
const GRAN = 'AdGroup'; // the grain that carries spend, clicks, impressions, conversions and impression share together
const DEFAULT_CLIENT = 'Stokke';

// ---------- Branding (the only place to change the look)
// Every colour, typeface and mark the app paints comes from here, so Stokke's
// official assets can be dropped in without touching any component.
// The colours below copy the Yelp Paid Media AI App theme (client request, 2026-11-13);
// the Stokke logo and name are kept. `logo` is the supplied Stokke SVG
// (assets/checkr-logo.svg), embedded as a data: URI because the extension cannot
// load external images. Null would draw a plain rounded square instead.
const BRAND = {
  productName: 'Pacing Dashboard',
  clientName: 'Stokke',
  logo: html`<span style="font-weight:700;font-size:18px;line-height:26px;white-space:nowrap;display:block;flex:none">Stokke</span>`,
  // White mark for the dark theme (assets/checkr-logo-white.svg), embedded the same way.
  logoDark: html`<span style="font-weight:700;font-size:18px;line-height:26px;white-space:nowrap;display:block;flex:none">Stokke</span>`,
  // Theme: the Yelp Paid Media AI App (dashboard wpJt0bXGOxgjRgFfEK5LbJ), copied token for token from its source
  // (apps/yelp-reference/app.js, renderStyles): system font stack, #2D2E2F ink, #EBEBEB lines (accent: DEPT orange, Group 3),
  // #F7F7F7 soft fills, 16px cards with a faint double shadow, fully rounded tabs, pills, segments and chips.
  font: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  // UI chrome. Each key becomes a CSS custom property of the same name.
  // Yelp names, for reference: ink = --ink, ink2/mut = --sub, faint = --faint, line = --line, bg/soft = --soft,
  // red / red-ink / red-bg = --red / --red-ink / --red-bg, good / bad / amber = --good / --bad / --warn.
  // Older keys (ind, teal, sky, navy-tint…) are kept and mapped onto the Yelp values so every rule follows.
  // Group 3 (John 3-6): the accent is a muted DEPT orange, for UI only (selected states, current-period lines, links);
  // status has its own colours (good green, bad true red, neutral grey) and orange never means "bad".
  // accent = #E0582B for lines, bars, borders and dots (3.75:1 on white, enough for graphics); accent-ink / accent-fill =
  // #BF451C, the same orange darker, for orange text and filled pills with white text (5.1:1, WCAG AA).
  // good = #177A41, a hair darker than #1A7F45 so it keeps 4.5:1 on its #E6F4EA chip. bad = crimson #C8102E on #FCE8EB
  // (5.0:1; 5.9:1 on white), cooler than the orange so it never reads as the accent.
  ui: {
    ink: '#2D2E2F', ink2: '#6E7072', mut: '#6E7072', faint: '#9AA0A6',
    line: '#EBEBEB', rule: '#EBEBEB', 'line-hov': '#CFCFCF',
    glass: '#FFFFFF', card: '#FFFFFF', bg: '#F7F7F7', soft: '#F7F7F7', 'seg-on': '#FFFFFF',
    ind: '#E0582B', vio: '#E0582B', teal: '#E0582B', sky: '#9AA0A6',
    good: '#177A41', bad: '#C8102E', amber: '#8A5A00', on: '#2D2E2F',
    accent: '#E0582B', 'accent-ink': '#BF451C', 'accent-fill': '#BF451C', 'accent-on': '#FFFFFF', 'accent-bar': '#F2A487',
    red: '#E0582B', 'red-ink': '#BF451C', 'red-bg': '#FCEEE8', 'red-line': '#F2A487', 'red-heat': '#F9DCD0',
    'good-bg': '#E6F4EA', 'bad-bg': '#FCE8EB', 'neu-bg': '#F1F1F1', neu: '#5F6368', 'warn-bg': '#FFF4D6', 'peach-bg': '#FFF1E8', 'peach-ink': '#B54708',
    'fresh': '#1A7F45', 'stale': '#C98A00',
    'navy-tint': '#FCEEE8', 'warm-tint': '#FFF4D6', 'rose-tint': '#FCE8EB',
    'stone-tint': '#F1F1F1', 'green-tint': '#E6F4EA', 'warm-line': '#FFF4D6',
    chip: '#F7F7F7', track: '#F7F7F7', tip: '#FFFFFF',
    'err-bg': '#FBDADA', 'err-ink': '#A11B1B',
    'blob-1': '#2f66e0', 'blob-2': '#5b4fe0', 'blob-3': '#1fa38f', 'blob-4': '#2a5bd7',
    hov: '#F7F7F7', hov2: '#EBEBEB', ov: 'rgba(45,46,47,.45)', shd: 'rgba(0,0,0,.12)',
    radius: '16px',
    shadow: '0 1px 2px rgba(0,0,0,.04), 0 4px 16px rgba(0,0,0,.04)', 'shadow-pop': '0 12px 32px rgba(0,0,0,.12)',
    'shadow-tab': '0 1px 3px rgba(0,0,0,.1)', 'shadow-seg': '0 1px 2px rgba(0,0,0,.1)',
    'bar-bg': 'rgba(255,255,255,.92)',
    // Page: the old red version's intensity in DEPT orange (two radial washes and a vertical fade to #FFF1EA).
    // Grey text sitting directly on the page uses page-mut (#5F6266), which keeps 5.2:1 or more where the washes are
    // strongest; grey text inside cards keeps mut.
    'page-bg': 'radial-gradient(1200px 520px at 100% 0%, rgba(224,88,43,.08), transparent 70%), radial-gradient(900px 600px at 0% 100%, rgba(242,164,135,.10), transparent 70%), linear-gradient(180deg, #FFFFFF 0%, #FFF8F4 45%, #FFF1EA 100%)',
    'page-mut': '#5F6266',
    // Lines over bars (combo charts): the comparison line near-black, a second metric over orange bars dark grey.
    'l-cmp-ink': '#1F1F1F', 'l-alt': '#3C4043',
    'q-ink': '#B5401A', // the section questions ("Are we on track?"), darker for the page gradient
    // Selected pills: light orange tint, dark orange text (4.5:1), 1px orange border.
    'pill-on-bg': '#FCEEE8', 'pill-on-ink': '#BF451C', 'pill-on-line': '#E0582B',
  },
  // Dark theme: Yelp has none, so this is the same theme turned down. Same accent fill, hero gradient and radii;
  // near-black warm page with the same two red washes, lighter text tints for red / good / bad / warn.
  // Same keys as `ui`; it is applied under [data-theme="dark"] and everything that reads a token follows.
  uiDark: {
    ink: '#F1F1F2', ink2: '#B4B7BA', mut: '#B4B7BA', faint: '#8C9196',
    line: '#3A3B3E', rule: '#3A3B3E', 'line-hov': '#56585C',
    glass: '#232426', card: '#232426', bg: '#2C2D30', soft: '#2C2D30', 'seg-on': '#45474B',
    // Night: same meanings. Orange lines and text #F3875C (6.2:1 on the card); filled pills keep #BF451C with white text;
    // good #4CC38A, bad crimson #FF6B81 on crimson 18% (4.7:1 on the pill track, 5.3:1 on cards), neutral #C3C6C9.
    ind: '#F3875C', vio: '#F3875C', teal: '#F3875C', sky: '#7D8287',
    good: '#4CC38A', bad: '#FF6B81', amber: '#F5C451', on: '#F1F1F2',
    accent: '#F3875C', 'accent-ink': '#F3875C', 'accent-fill': '#BF451C', 'accent-on': '#FFFFFF', 'accent-bar': '#C9663F',
    red: '#F3875C', 'red-ink': '#F3875C', 'red-bg': 'rgba(224,88,43,.18)', 'red-line': 'rgba(224,88,43,.55)', 'red-heat': 'rgba(224,88,43,.26)',
    'good-bg': 'rgba(76,195,138,.16)', 'bad-bg': 'rgba(200,16,46,.18)', 'neu-bg': 'rgba(255,255,255,.08)', neu: '#C3C6C9', 'warn-bg': 'rgba(245,196,81,.14)', 'peach-bg': 'rgba(255,146,84,.15)', 'peach-ink': '#FFB27A',
    'fresh': '#4CC38A', 'stale': '#F5C451',
    'navy-tint': 'rgba(224,88,43,.18)', 'warm-tint': 'rgba(245,196,81,.14)', 'rose-tint': 'rgba(200,16,46,.18)',
    'stone-tint': 'rgba(255,255,255,.08)', 'green-tint': 'rgba(76,195,138,.16)', 'warm-line': 'rgba(245,196,81,.14)',
    chip: '#2C2D30', track: '#2C2D30', tip: '#232426',
    'err-bg': 'rgba(255,138,128,.15)', 'err-ink': '#FF8A80',
    'blob-1': '#23DEFF', 'blob-2': '#6EAAFA', 'blob-3': '#23DEFF', 'blob-4': '#6EAAFA',
    hov: '#2C2D30', hov2: '#3A3B3E', ov: 'rgba(0,0,0,.62)', shd: 'rgba(0,0,0,.45)',
    radius: '16px',
    shadow: '0 1px 2px rgba(0,0,0,.30), 0 4px 16px rgba(0,0,0,.25)', 'shadow-pop': '0 12px 32px rgba(0,0,0,.50)',
    'shadow-tab': '0 1px 3px rgba(0,0,0,.50)', 'shadow-seg': '0 1px 2px rgba(0,0,0,.50)',
    'bar-bg': 'rgba(35,36,38,.94)',
    'page-bg': 'radial-gradient(1200px 520px at 100% 0%, rgba(224,88,43,.12), transparent 70%), radial-gradient(900px 600px at 0% 100%, rgba(242,164,135,.10), transparent 70%), linear-gradient(180deg, #161718 0%, #1A1716 45%, #1E1613 100%)',
    'page-mut': '#B4B7BA',
    'q-ink': '#F3875C',
    'l-cmp-ink': '#D0D0D0', 'l-alt': '#E8EAED',
    'pill-on-bg': 'rgba(224,88,43,.18)', 'pill-on-ink': '#F3875C', 'pill-on-line': '#E0582B',
  },
  // Chart colour. Used from JavaScript, because the charts are generated SVG.
  // Group 3: lines and sparklines in the DEPT orange accent; bar fills (`bar`) in the lighter orange #F2A487;
  // the comparison in #9AA0A6 grey, targets in ink.
  // `series` is the publisher and media-channel palette (see SERIES_BY_NAME): the Yelp ink, #3B5BDB and #FF7A59 plus
  // violet, teal and gold in the same weight; never the accent red or the good / bad colours. Last slot = "Other".
  charts: {
    light: {
      palette: ['#2D2E2F', '#3B5BDB', '#FF7A59', '#7048E8', '#0C8599', '#E8A317', '#9AA0A6'],
      series: ['#2D2E2F', '#3B5BDB', '#FF7A59', '#7048E8', '#0C8599', '#E8A317', '#9AA0A6', '#C2255C', '#2B8A3E'],
      coverage: ['#F2A487', '#EBEBEB', '#CFCFCF'],
      primary: '#E0582B', bar: '#F2A487', muted: '#6E7072', track: '#EBEBEB',
      compare: '#9AA0A6', target: '#2D2E2F',
      gridFill: '#FCEEE8', stroke: '#FFFFFF',
      onDark: '#ffffff', onLight: '#2D2E2F',
    },
    dark: {
      palette: ['#E9EAEB', '#748FFC', '#FF9F80', '#9775FA', '#3BC9DB', '#FCC419', '#7D8287'],
      series: ['#E9EAEB', '#748FFC', '#FF9F80', '#9775FA', '#3BC9DB', '#FCC419', '#7D8287', '#F06595', '#69DB7C'],
      coverage: ['#8A4127', '#3A3B3E', '#56585C'],
      primary: '#F3875C', bar: '#C9663F', muted: '#B4B7BA', track: '#3A3B3E',
      compare: '#7D8287', target: '#F1F1F2',
      gridFill: '#3A2A24', stroke: '#232426',
      onDark: '#ffffff', onLight: '#1A1B1C',
    },
  },
};
// Chart colours are CSS variables (set per theme in styles()), so light and dark switch without re-drawing the SVG.
const CH = BRAND.charts.light;
const C = {
  primary: 'var(--c-primary)', muted: 'var(--c-muted)', track: 'var(--c-track)', compare: 'var(--c-compare)', target: 'var(--c-target)',
  gridFill: 'var(--c-grid)', stroke: 'var(--c-stroke)', onDark: 'var(--c-ond)', onLight: 'var(--c-onl)', bar: 'var(--c-bar)',
  palette: CH.palette.map((_, i) => `var(--c-pal${i})`), series: CH.series.map((_, i) => `var(--c-ser${i})`), coverage: CH.coverage.map((_, i) => `var(--c-cov${i})`),
};
// Text colour that keeps WCAG AA contrast on a hex series colour: white on the deep ones, dark ink on the light ones.
const lumInk = (h, t) => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); const L = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; return 1.05 / (L + 0.05) >= (L + 0.05) / 0.0637 ? t.onDark : t.onLight; };
const tokensOf = o => Object.entries(o).map(([k, v]) => `--${k}: ${v};`).join(' ');
const brandTokens = (theme = 'light') => tokensOf(theme === 'dark' ? BRAND.uiDark : BRAND.ui);
const chartTokens = theme => {
  const t = BRAND.charts[theme];
  return tokensOf({ ...Object.fromEntries(Object.entries({ primary: t.primary, muted: t.muted, track: t.track, compare: t.compare, target: t.target, grid: t.gridFill, stroke: t.stroke, ond: t.onDark, onl: t.onLight, bar: t.bar }).map(([k, v]) => ['c-' + k, v])),
    ...Object.fromEntries(t.palette.flatMap((h, i) => [[`c-pal${i}`, h], [`c-ppon${i}`, lumInk(h, t)]])),
    ...Object.fromEntries(t.series.flatMap((h, i) => [[`c-ser${i}`, h], [`c-spon${i}`, lumInk(h, t)]])),
    ...Object.fromEntries(t.coverage.map((h, i) => [`c-cov${i}`, h])) });
};


const ICON_MOON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

// ---------- Loading state: the loader of Reporting Suite · Creative (LookML project cc_creative_mockup,
// apps/creative-pulse/src/loader.js), replicated for this Lit app. While the app starts: the boot screen. While a data tab has
// no data yet: a status card (DEPT mark, rotating line) and shimmering skeletons inside <main>. Never on Ask the data.
const DEPT_MARK = '<svg viewBox="0 0 709 698" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="currentColor"><path d="M708.104 301.689V396.239H508.632L670.67 514.027L616.154 591.123L453.161 472.558L516.164 666.725L427.173 697.943L375.616 539.088C371.581 526.386 369.624 512.862 369.624 499.113C369.624 440.862 404.936 378.276 468.628 353.948V343.995C404.936 319.666 369.624 257.066 369.624 198.829C369.624 185.081 371.596 171.557 375.616 158.854L427.173 0L516.164 31.218L453.161 225.385L616.154 106.819L670.67 183.915L508.632 301.704H708.104V301.689Z"/><path d="M0.239014 301.689V396.224H199.711L37.674 514.027L92.189 591.123L255.183 472.558L192.179 666.71L281.17 697.943L332.727 539.088C336.762 526.386 338.72 512.862 338.72 499.113C338.72 440.862 303.407 378.276 239.716 353.948V343.995C303.407 319.666 338.72 257.066 338.72 198.829C338.72 185.081 336.747 171.557 332.727 158.854L281.17 0L192.179 31.218L255.183 225.385L92.189 106.819L37.674 183.915L199.711 301.704H0.239014V301.689Z"/></svg>';
const LD_LINES = [
  'Counting impressions across every platform…',
  'Checking spend against targets…',
  'Projecting where each period will land…',
  'Lining up conversions by publisher…',
  'Asking the ad platforms nicely…',
  'Almost there, thanks for your patience…',
];
// Data tabs, and the data keys each one reads (the same loaders ensureTab runs for it). Chart Builder and Ask are not here.
const LD_KEYS = {
  track: ['sday'],
  problem: ['pkpi', 'seg', 'sbd'],
  why: ['dctx', 'dtrend', 'dag', 'dkw', 'dst', 'dint', 'dmt', 'dcov', 'dcovs', 'ddev', 'xplr'],
};
// Skeletons laid out like each tab's tiles: k = a row of KPI cards, s<n> = n of 12 columns, t = tall (chart or table).
const LD_LAYOUT = {
  track: ['s5 t', 's7 t', 's5 t', 's7 t'],
  problem: ['k', 's12 t', 's12 t'],
  why: ['k', 's12 t', 's6 t', 's6 t'],
};

// Loading state CSS (values from cc_creative_mockup: creative-pulse/src/loader.js BOOT_CSS and styles.css .loading / .card.sk),
// with this app's tokens instead of fixed colours, so light and dark mode both follow.
const loaderCss = T => `
      ${T} .ss-boot { position: relative; z-index: 1; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 24px; text-align: center; color: var(--ink); }
      ${T} .ss-boot h2 { margin: 6px 0 0; font: 900 clamp(22px, 3vw, 34px)/1.05 "Arial Black", Inter, Arial, sans-serif; letter-spacing: -.02em; text-transform: uppercase; color: var(--ink); }
      ${T} .ss-boot h2 span { color: var(--accent); }
      ${T} .ss-boot p { margin: 0; font-size: 14px; color: var(--mut); min-height: 20px; transition: opacity .35s; }
      ${T} .ss-boot small { color: var(--faint); font-size: 12px; }
      ${T} .ss-boot-dots { display: flex; gap: 6px; margin-top: 4px; }
      ${T} .ss-boot-dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); opacity: .25; animation: ss-lddot 1.2s infinite; }
      ${T} .ss-boot-dots i:nth-child(2) { animation-delay: .2s; } ${T} .ss-boot-dots i:nth-child(3) { animation-delay: .4s; }
      ${T} .ss-ld { display: flex; align-items: center; gap: 14px; padding: 14px 18px; margin-bottom: 16px; background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); color: var(--ink); }
      ${T} .ss-ld-mark, ${T} .ss-boot-mark { flex: none; display: block; color: var(--accent); animation: ss-ldspin 2.8s cubic-bezier(.6, .05, .3, 1) infinite; }
      ${T} .ss-ld-mark { width: 34px; height: 34px; } ${T} .ss-boot-mark { width: 64px; height: 64px; }
      ${T} .ss-ld-mark svg, ${T} .ss-boot-mark svg { width: 100%; height: 100%; display: block; }
      ${T} .ss-ld b { font-size: 15px; color: var(--ink); }
      ${T} .ss-ld p { margin: 2px 0 0; font-size: 13px; color: var(--mut); transition: opacity .3s; }
      ${T} .ss-ldgrid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px; }
      ${T} .ss-ldk { grid-column: span 12; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
      ${T} .ss-ldsk { grid-column: span 12; height: 132px; border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow);
        background: linear-gradient(90deg, var(--card), var(--soft), var(--card)); background-size: 200% 100%; animation: ss-ldsk 1.2s infinite linear; }
      ${T} .ss-ldk > .ss-ldsk { grid-column: auto; }
      ${T} .ss-ldsk.t { height: 300px; }
      ${T} .ss-ldsk.s5 { grid-column: span 5; } ${T} .ss-ldsk.s6 { grid-column: span 6; } ${T} .ss-ldsk.s7 { grid-column: span 7; }
      @keyframes ss-ldspin { 0% { transform: rotate(0) scale(1); } 50% { transform: rotate(180deg) scale(.88); } 100% { transform: rotate(360deg) scale(1); } }
      @keyframes ss-ldsk { to { background-position: -200% 0; } }
      @keyframes ss-lddot { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }
      @media (max-width: 1100px) { ${T} .ss-ldsk.s5, ${T} .ss-ldsk.s6, ${T} .ss-ldsk.s7 { grid-column: span 12; } ${T} .ss-ldk { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 720px) { ${T} .ss-ldk { grid-template-columns: minmax(0, 1fr); } }
      @media (prefers-reduced-motion: reduce) { ${T} .ss-ld-mark, ${T} .ss-boot-mark, ${T} .ss-ldsk, ${T} .ss-boot-dots i { animation: none; } }`;
const ICON_SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

const DAY = 86400000;
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const parse = s => Date.parse(`${s}T00:00:00Z`);
// Looker date range; the end date is exclusive.
const range = (a, bInclusive) => `${iso(a)} to ${iso(bInclusive + DAY)}`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const lab = ms => `${MONTHS[new Date(ms).getUTCMonth()]} ${new Date(ms).getUTCDate()}`;
const labY = ms => `${lab(ms)}, ${new Date(ms).getUTCFullYear()}`;
const rgText = g => (g[0] === g[1] ? labY(g[0]) : `${lab(g[0])}${new Date(g[0]).getUTCFullYear() !== new Date(g[1]).getUTCFullYear() ? `, ${new Date(g[0]).getUTCFullYear()}` : ''} to ${labY(g[1])}`);

// ---------- number formatting (every number on screen goes through one of these)
const nz = v => v == null || !Number.isFinite(v);
const num = v => (v == null || v === '' ? null : Number(v));
const grp = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
// One format everywhere (John 7 and 28), the same in cards, cells, tables, tooltips and chart labels:
// - money and counts from 1,000: K / M / B with 3 to 4 significant digits ($271.6M, $6.42M, 42.21B, 912K, $42.0K);
// - counts under 1,000: whole numbers; money under 1,000: 2 decimals ($0.40, $6.43);
// - percentages: 1 decimal, 2 under 10% (108.8%, 1.59%).
// `small` formats a value under 1,000; when it rounds up to 1,000 the value moves to the K unit, and so on up.
const compact = (v, pre, small) => {
  if (nz(v)) return '—';
  const s = v < 0 ? '−' : '';
  const a = Math.abs(v);
  if (a < 1000) { const t = small(a); if (Number(t) < 1000) return `${s}${pre}${t}`; }
  const U = [[1e3, 'K', false], [1e6, 'M', true], [1e9, 'B', true]];
  for (let i = 0; i < U.length; i += 1) {
    const [u, l, big] = U[i];
    const dig = y => (big ? (y < 100 ? 2 : 1) : (y < 10 ? 2 : y < 100 ? 1 : 0));
    let t = (a / u).toFixed(dig(a / u));
    if (dig(Number(t)) < dig(a / u)) t = Number(t).toFixed(dig(Number(t))); // 99.999 rounds to 100: 100K, not 100.0K
    if (Number(t) < 1000 || i === U.length - 1) return `${s}${pre}${t}${l}`;
  }
  return '—';
};
const money = v => compact(v, '$', a => a.toFixed(2));
const count = v => compact(v, '', a => String(Math.round(a)));
const usdC = money;
const numC = count;
const usd2 = money;
// Percent digits: 1 decimal, 2 under 10%.
const pctDigits = p => (Math.abs(p) < 10 ? 2 : 1);
const pctNum = p => { let t = p.toFixed(pctDigits(p)); if (pctDigits(Number(t)) < pctDigits(p)) t = Number(t).toFixed(pctDigits(Number(t))); return t; };
const pct = v => (nz(v) ? '—' : `${pctNum(100 * v)}%`);
// Rates (CTR, conversion rate) and their changes in pts: as pct, but a non-zero value under 0.01 (which 2 decimals would show
// as 0.00, or as one rounded digit) gets 3 decimals, 4 under 0.001, so 0.0031% reads 0.003%, not 0.00%. Under 0.00005: <0.0001.
// Values of 0.01 and up keep the usual format (0.04%, 1.25%).
const rateNum = p => {
  const a = Math.abs(p);
  if (a === 0 || a >= 0.01) return pctNum(p);
  const t = a < 0.00005 ? '<0.0001' : a.toFixed(a >= 0.001 ? 3 : 4).replace(/(\.\d\d\d*?)0+$/, '$1');
  return p < 0 ? `-${t}` : t;
};
const rateF = v => (nz(v) ? '—' : `${rateNum(100 * v)}%`);
// Percent axis ticks: as few digits as the tick needs (0%, 25%, 12.5%).
const pctAxis = v => (nz(v) ? '—' : `${+(100 * v).toFixed(1)}%`);
const x2 = v => (nz(v) ? '—' : `${v.toFixed(2)}x`);
// Axis tick labels: the formatted value without trailing zeros ("1.00K" → "1K", "$1.50M" → "$1.5M", "$0.50" → "$0.5").
const tick = s => String(s).replace(/(\.\d*?)0+(?=\D*$)/, '$1').replace(/\.(?=\D*$)/, '');
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Commas and carets inside a value would be read as filter syntax (e.g. "SH Residential Holdings, LLC").
const lookerValue = v => String(v).replace(/([\^,])/g, '^$1');
// The Campaign filter holds several campaigns (an array); an old single value still reads as one.
const campList = v => (Array.isArray(v) ? v : v ? [v] : []);
// The longest campaign option list loaded at once; a list this long is flagged as truncated.
const CAMP_LIMIT = 5000;
// Keyword search of the Keyword performance tile: row limit while searching, the case-insensitive filter expression,
// and the %term% fallback filter (Looker wildcards % and _ in the term escaped, on top of lookerValue).
const KW_SEARCH_LIMIT = 5000;
const kwExpr = t => `contains(lower(\${${f('keyword')}}), lower("${String(t).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"))`;
const kwLike = t => `%${lookerValue(t).replace(/([%_])/g, '^$1')}%`;
const div = (a, b) => (b > 0 ? a / b : null);

const warn100 = v => (!nz(v) && v > 1.0001 ? ' ⚠' : '');
// Revenue, ROAS and value per conversion, per client (John 17 and 18). Stokke: hidden everywhere (cards, cells, tables,
// pop-ups, metric lists, texts). When true, ROAS and value per conversion count only the publishers that report revenue.
const SHOW_REVENUE = false;
// Low volume (John 19): CPA and conversion rate of a row, cell or card with fewer than LOW_VOL conversions of the selected
// type are shown in neutral grey with a "Low volume" tag, and never coloured good or bad.
const LOW_VOL = 10;
const LOW_VOL_TIP = 'Fewer than 10 conversions, too few to compare reliably.';
const lowVol = (k, conv) => (k === 'cpa' || k === 'cvr') && !nz(conv) && conv > 0 && conv < LOW_VOL;
// No conversions at all: CPA and conversion rate have nothing to show, so they read "—" (no tag), never $0 or 0.00%.
const noConv = (k, conv) => (k === 'cpa' || k === 'cvr') && !nz(conv) && conv <= 0;
// The value of a metric as shown in tables and cards: null (a dash) for CPA and conversion rate without conversions.
const cvz = (k, v, conv) => (noConv(k, conv) ? null : v);
// Impression share, lost IS and click share exist only for Paid Search: no Paid Search delivery reads n/a.
const shareF = v => (nz(v) ? 'n/a' : pct(v, 1) + warn100(v));

// ===== CONVERSIONS (shared block: identical in the Pacing and Campaign Deep Dive apps; Fede, 2026-12-18) =====
// No grouping. The Conversion selector lists every conversion type in the client's data: the distinct conversion_type
// of the explore, except the metric rows in CONV_EXCLUDE, and only the types with conversions (zero-volume types are
// hidden). Both apps build the list from the same all-time query (publisher, conversion_type, total_conversions_measure),
// so they show the same types, sorted by name.
// A selection is a list of type names; several are added together, overlapping types too (e.g. Lead and All Lead).
// It is sent through conversion_key_filter as every "Publisher / Conversion_Type" pair of the selected types, each one
// an exact value (convEsc): the same rows as conversion_type_filter = those types, and the agents' rule ("filter
// conversion_key_filter by the exact pairs of the app context") still holds. An empty selection never falls back to
// every conversion. The default (convDefault, computed once at boot; the user's choice is kept when the period changes):
// the client's default types (CLIENT_DEFAULT_CONV) that are in the list; if none of them is, the type with the most
// conversions in the period the app opens on.
const CLIENT_DEFAULT_CONV = ["Stokke.com - GTM - Purchase", "DEPT_US Purchase_PL_Unique"]; // conversion type names; [] = no client default
const CONV_EXCLUDE = ['Static Metrics', 'Keyword Metrics', 'Search Term Metrics'];
const convTypeOk = t => t != null && t !== '' && !CONV_EXCLUDE.includes(t);
const convKey = (pub, type) => `${pub} / ${type}`; // matches the LookML dimension conversion_key
// One exact value in a Looker string filter: ^ , % _ " and a leading - are escaped. Looker trims filter values, so a
// value with leading or trailing whitespace is sent as a pattern, with % in place of that whitespace.
const convEsc = v => {
  const s = String(v);
  const t = s.trim();
  const e = t.replace(/([\^,%_"])/g, '^$1').replace(/^-/, '^-');
  return t === s ? e : `${s !== s.trimStart() ? '%' : ''}${e}${s !== s.trimEnd() ? '%' : ''}`;
};
const convFilter = keys => (keys.length ? keys.map(convEsc).join(',') : convEsc('(no conversion type selected)'));
// Rows of publisher, conversion_type, total_conversions_measure (fields fp, ft, fm) -> the listed types, sorted by name:
// [{ v: type name, pubs, keys: its exact "Publisher / Conversion_Type" pairs, vol: all-time conversions }], vol > 0 only.
const convCatalog = (rows, fp, ft, fm) => {
  const by = new Map();
  rows.forEach(r => {
    const type = r[ft];
    const pub = r[fp];
    if (!pub || !convTypeOk(type)) return;
    if (!by.has(type)) by.set(type, { v: type, pubs: new Set(), keys: new Set(), vol: 0 });
    const x = by.get(type);
    x.pubs.add(pub);
    x.keys.add(convKey(pub, type));
    x.vol += Number(r[fm]) || 0;
  });
  return [...by.values()].filter(x => x.vol > 0)
    .map(x => ({ v: x.v, pubs: [...x.pubs].sort(), keys: [...x.keys].sort(), vol: x.vol }))
    .sort((a, b) => a.v.localeCompare(b.v, undefined, { sensitivity: 'base' }) || (a.v < b.v ? -1 : 1));
};
// Conversions per type in a period (Map type -> volume), from rows of the same three fields.
const convVolByType = (rows, ft, fm) => {
  const m = new Map();
  rows.forEach(r => { const t = r[ft]; if (convTypeOk(t)) m.set(t, (m.get(t) || 0) + (Number(r[fm]) || 0)); });
  return m;
};
// The default selection: the client's default types that are listed (in list order). Otherwise the listed type with the
// most conversions in vol (ties: the first by name); when no listed type has conversions in the period, the type with the
// most conversions overall. No types: none.
const convDefault = (types, vol) => {
  const cd = types.filter(t => CLIENT_DEFAULT_CONV.includes(t.v)).map(t => t.v);
  if (cd.length) return cd;
  let best = null;
  types.forEach(t => { const v = vol.get(t.v) || 0; if (v > 0 && (!best || v > best.n)) best = { v: t.v, n: v }; });
  if (!best) types.forEach(t => { if (!best || t.vol > best.n) best = { v: t.v, n: t.vol }; });
  return best ? [best.v] : [];
};
// A selection checked against the listed types, in list order: unknown values (old groups such as "@leads", or a type no
// longer in the data) are dropped, and nothing left gives def. Before the types have loaded, the selection is kept as is.
const convSelOf = (c, types, def) => {
  const l = Array.isArray(c) ? c : c ? [c] : [];
  if (!types.length) return l.length ? [...l] : [...def];
  const out = types.map(t => t.v).filter(v => l.includes(v));
  return out.length ? out : [...def];
};
// The exact pairs of a selection (each pair once).
const convPairs = (sel, types) => [...new Set(types.filter(t => sel.includes(t.v)).flatMap(t => t.keys))].sort();
// The selection in words: the type's name when exactly one is selected, "Conversions" otherwise.
const convWord = sel => (sel.length === 1 ? sel[0] : 'Conversions');
const convVolTxt = v => (v >= 1e4 ? `${Math.round(v / 1e3)}K` : Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v).toLocaleString('en-US') : v.toFixed(1));
const CONV_OVERLAP = 'If you select conversions that overlap (e.g. Lead and All Lead), they are added together.';
// The default rule in words, for the definitions and tooltips.
const CONV_DEFAULT_TXT = CLIENT_DEFAULT_CONV.length
  ? `The default is ${CLIENT_DEFAULT_CONV.join(' + ')}; if it has no data, the type with the most conversions in the period the dashboard opens on.`
  : 'The default is the type with the most conversions in the period the dashboard opens on.';
// Answer links: the listed types that a query's exact pairs belong to. null when a pair belongs to no listed type;
// exact = false when the types hold more pairs than the query (the query kept only some publishers of a type).
const convTypesOfKeys = (keys, types) => {
  const ks = [...new Set(keys)];
  const hit = types.filter(t => t.keys.some(k => ks.includes(k)));
  const covered = new Set(hit.flatMap(t => t.keys));
  return ks.every(k => covered.has(k)) ? { types: hit.map(t => t.v), exact: covered.size === ks.length } : null;
};
// ===== end CONVERSIONS =====
// ===== MEDIA CHANNELS (shared block, both apps; 2026-12-18): channel -> publishers, read from the client's data =====
// Texts and the Chart Builder's channel options are built from the media_channel / publisher pairs in the data, so a
// channel such as Retail Media (Amazon Ads) appears only for the clients that have it.
const MC_ORDER = ['Paid Search', 'Paid Social', 'Programmatic', 'Retail Media'];
const mcSort = (a, b) => { const i = MC_ORDER.indexOf(a), j = MC_ORDER.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || a.localeCompare(b); };
// rows (media_channel, publisher) -> { channel: [publishers, sorted] }
const mcPubsOf = (rows, fm, fp) => {
  const m = {};
  rows.forEach(r => { const mc = r[fm], pb = r[fp]; if (!mc || !pb) return; m[mc] = m[mc] || []; if (!m[mc].includes(pb)) m[mc].push(pb); });
  Object.values(m).forEach(l => l.sort());
  return m;
};
const mcList = m => Object.keys(m || {}).sort(mcSort);
// "Paid Search (Google Ads, Microsoft Ads), Paid Social (Facebook Ads), …"
const mcDesc = m => mcList(m).map(k => `${k} (${m[k].join(', ')})`).join(', ');
// ===== end MEDIA CHANNELS =====
// Status badges for these volumes stay neutral: more or less of them is neither good nor bad on its own.
const NEUTRAL_STATUS = ['spend', 'clicks', 'imps'];
// Publishers, for texts, come from the data (pubsText). Impression share, lost IS and click share exist only for Paid
// Search (Google Ads, Microsoft Ads).
const PAID_SEARCH = 'Paid Search';

// ---------- governed metric catalogue
// Every metric is read from the model’s own measure. [plain field, field when a Selected Conversion is set].
// Exception: value per conversion has no filtered variant, so it is revenue / conversions of the filtered measures.
const GOV = {
  spend: ['total_cost'], imps: ['total_impressions'], clicks: ['total_clicks'],
  conv: ['total_conversions_measure', 'total_conversions_filtered'], rev: ['total_revenue', 'total_revenue_filtered'],
  ctr: ['ctr'], cpc: ['cpc'], cvr: ['conversion_rate', 'conversion_rate_filtered'], cpa: ['cpa', 'cpa_filtered'],
  roas: ['roas', 'roas_filtered'], aov: ['value_per_conversion', null],
  is: ['coverage_impression_share'], rl: ['coverage_lost_is_rank'], bl: ['coverage_lost_is_budget'],
  cs: ['click_share'],
};
const METRIC_KEYS = Object.keys(GOV);
const SUMS = ['spend', 'imps', 'clicks', 'conv', 'rev'];
const METRICS = {
  spend: { l: 'Spend', f: usdC, kind: 'sum', pol: 'n' },
  imps: { l: 'Impressions', f: numC, kind: 'sum', pol: 'up' },
  clicks: { l: 'Clicks', f: numC, kind: 'sum', pol: 'up' },
  conv: { l: 'Conversions', f: numC, kind: 'sum', pol: 'up' },
  rev: { l: 'Revenue', f: v => (nz(v) ? 'n/a' : usdC(v)), kind: 'sum', pol: 'up', value: true },
  ctr: { l: 'CTR', f: rateF, kind: 'rate', pol: 'up' },
  cpc: { l: 'CPC', f: usd2, kind: 'ratio', pol: 'down' },
  cvr: { l: 'Conv. rate', f: rateF, kind: 'rate', pol: 'up' },
  cpa: { l: 'CPA', f: usd2, kind: 'ratio', pol: 'down' },
  // ROAS without revenue tracked (Paid Social, Programmatic) reads n/a, not 0.00x.
  roas: { l: 'ROAS', f: v => (nz(v) ? 'n/a' : x2(v)), kind: 'ratio', pol: 'up', value: true },
  // Like ROAS: no revenue tracked reads n/a, not $0.00.
  aov: { l: 'Value / conv.', f: v => (nz(v) ? 'n/a' : usd2(v)), kind: 'ratio', pol: 'up', value: true },
  is: { l: 'Search impr. share', f: shareF, kind: 'share', pol: 'up' },
  rl: { l: 'Lost IS (rank)', f: shareF, kind: 'share', pol: 'down' },
  bl: { l: 'Lost IS (budget)', f: shareF, kind: 'share', pol: 'down' },
  cs: { l: 'Click share', f: shareF, kind: 'share', pol: 'up' },
  // Only in the Metric Set of Strategic: summed from the campaign rows, so they are not in GOV.
  vtc: { l: 'View-through conv.', f: numC, kind: 'sum', pol: 'up' },
  cpm: { l: 'CPM', f: usd2, kind: 'ratio', pol: 'down' },
};
const axisFmt = k => (METRICS[k].kind === 'share' || METRICS[k].kind === 'rate' ? pctAxis : METRICS[k].f);
// Counts are whole numbers, also on chart axes (their ticks are kept on integers).
const COUNT_KEYS = ['imps', 'clicks', 'conv', 'vtc'];
const MONEY_KEYS = ['spend', 'rev', 'cpc', 'cpa', 'aov', 'cpm'];
const isCount = k => COUNT_KEYS.includes(k);
// Full precision for hover titles ($41,995.07, 12,345, 1.5934%).
const exactOf = (k, v) => {
  if (nz(v) || !METRICS[k]) return '';
  if (MONEY_KEYS.includes(k)) return `${v < 0 ? '−' : ''}$${grp(Math.abs(v), 2)}`;
  if (isCount(k)) return grp(Math.round(v));
  const kd = METRICS[k].kind;
  if (kd === 'share' || kd === 'rate') return `${(100 * v).toFixed(4)}%`;
  return `${v.toFixed(4)}x`;
};
// Hide revenue metrics (and lists of them) when the client shows no revenue.
const showMetric = k => SHOW_REVENUE || !(METRICS[k] && METRICS[k].value);
const visibleKeys = keys => keys.filter(showMetric);

// ---------- change status (direction-neutral labels, deterministic thresholds)
const MAT = { rel: 0.10, relMin: 0.02, pts: 5, ptsMin: 1, minClicks: 500 };
function changeStatus(key, cur, prev, volume) {
  if (nz(cur) || nz(prev)) return null;
  const kind = METRICS[key].kind;
  // Shares move in points. Rates (CTR, conversion rate) follow their % change with the thresholds of Conversions and
  // CPA: a small rate (0.003%) can fall by a quarter while its points change rounds to 0, and must not read Stable.
  if (kind === 'share') {
    const d = 100 * (cur - prev);
    if (Math.abs(d) >= MAT.pts) return d > 0 ? 'Material increase' : 'Material decline';
    return Math.abs(d) >= MAT.ptsMin ? (d > 0 ? 'Increased' : 'Decreased') : 'Stable';
  }
  if (!prev) return null;
  const r = cur / prev - 1;
  if (Math.abs(r) >= MAT.rel && (volume == null || volume >= MAT.minClicks)) return r > 0 ? 'Material increase' : 'Material decline';
  return Math.abs(r) >= MAT.relMin ? (r > 0 ? 'Increased' : 'Decreased') : 'Stable';
}
function delta(key, cur, prev) {
  if (nz(cur) || nz(prev)) return { abs: null, pct: null, t: '—', c: '' };
  const { kind, pol } = METRICS[key];
  const abs = cur - prev;
  const pc = prev ? cur / prev - 1 : null;
  const pts = kind === 'share' || kind === 'rate';
  const num = pts ? (kind === 'rate' ? rateNum(Math.abs(100 * abs)) : Math.abs(100 * abs).toFixed(1)) : pc == null ? null : pctNum(Math.abs(100 * pc));
  const zero = num != null && Number(num) === 0; // a change that rounds to zero: "0%", no arrow, grey
  const shown = num == null ? '—' : zero ? (pts ? '0 pts' : '0%') : pts ? `${abs >= 0 ? '▲' : '▼'} ${num} pts` : `${pc >= 0 ? '▲' : '▼'} ${num}%`;
  // A rate is tiny by its % change, like Conversions and CPA, so its colour agrees with its status badge.
  const tiny = zero || (kind === 'share' ? Math.abs(abs) < 0.0005 : Math.abs(pc || 0) < 0.0005);
  // Spend, impressions and clicks have no good or bad direction (NEUTRAL_STATUS): their changes stay grey.
  const c = pol === 'n' || NEUTRAL_STATUS.includes(key) || tiny ? '' : (abs > 0) === (pol === 'up') ? 'good' : 'bad';
  return { abs, pct: pc, t: shown, c };
}
const absTxt = (k, v) => {
  if (nz(v)) return '—';
  const kd = METRICS[k].kind;
  if (kd === 'share' || kd === 'rate') { const t = kd === 'rate' ? rateNum(Math.abs(100 * v)) : Math.abs(100 * v).toFixed(1); return Number(t) === 0 ? '0 pts' : `${v >= 0 ? '+' : '−'}${t} pts`; }
  const t = METRICS[k].f(Math.abs(v));
  return /^[^1-9]*$/.test(t) ? METRICS[k].f(0) : `${v >= 0 ? '+' : '−'}${t}`; // rounds to zero: no sign
};
const pctTxt = v => { if (nz(v)) return '—'; const t = pctNum(Math.abs(100 * v)); return Number(t) === 0 ? '0%' : `${v >= 0 ? '+' : '−'}${t}%`; };

// ---------- date buckets (labels match Looker's date_week / date_month / date_quarter output)
const GRAIN_FIELD = { Day: f('date_date'), Week: f('date_week'), Month: f('date_month'), Quarter: f('date_quarter') };
function bucketRange(label, grain) {
  if (grain === 'Day') return [parse(label), parse(label)];
  if (grain === 'Week') return [parse(label), parse(label) + 6 * DAY];
  const [y, m] = label.split('-').map(Number);
  return [Date.UTC(y, m - 1, 1), Date.UTC(y, m - 1 + (grain === 'Quarter' ? 3 : 1), 1) - DAY];
}
function bucketLabels(a, b, grain) {
  const out = [];
  if (grain === 'Day') { for (let t = a; t <= b; t += DAY) out.push(iso(t)); return out; }
  if (grain === 'Week') { for (let t = a - ((new Date(a).getUTCDay() + 6) % 7) * DAY; t <= b; t += 7 * DAY) out.push(iso(t)); return out; }
  let y = new Date(a).getUTCFullYear();
  let m = new Date(a).getUTCMonth();
  if (grain === 'Quarter') m -= m % 3;
  const step = grain === 'Quarter' ? 3 : 1;
  while (Date.UTC(y, m, 1) <= b) { out.push(`${y}-${String(m + 1).padStart(2, '0')}`); m += step; if (m > 11) { m -= 12; y += 1; } }
  return out;
}
function bucketTitle(label, grain) {
  if (grain === 'Week') return `Week of ${lab(parse(label))}`;
  if (grain === 'Day') return labY(parse(label));
  const [y, m] = label.split('-').map(Number);
  return grain === 'Quarter' ? `Q${Math.floor((m - 1) / 3) + 1} ${y}` : `${MONTHS[m - 1]} ${y}`;
}
const bucketShort = (label, grain) => {
  if (grain === 'Day') return lab(parse(label));
  if (grain === 'Week') return `Wk ${lab(parse(label))}`;
  const [y, m] = label.split('-').map(Number);
  return grain === 'Quarter' ? `Q${Math.floor((m - 1) / 3) + 1} ’${String(y).slice(2)}` : `${MONTHS[m - 1]} ’${String(y).slice(2)}`;
};

const PAIRS = { spend: ['cpc', 'cpa', 'roas'], imps: ['ctr', 'is'], clicks: ['ctr', 'cpc', 'cvr'], conv: ['cvr', 'cpa'], rev: ['roas'] };
const PORT_DIMS = { campaign: 'Campaign', account: 'Account', channel: 'Campaign type', device: 'Device', publisher: 'Publisher', media_channel: 'Media Channel' };
const DIM_FIELD = { campaign: f('campaign'), account: f('account'), channel: f('channel'), device: f('device_group'), publisher: f('publisher'), media_channel: f('media_channel') };
const PORT_METRICS = ['spend', 'clicks', 'conv', 'rev', 'cpa', 'roas', 'ctr', 'cpc', 'cvr', 'is'];
const ADDITIVE = ['spend', 'clicks', 'conv', 'rev', 'imps'];
// Drill dimensions: field + the fact grain that carries it.
const DRILLS = {
  day: { l: 'day', field: f('date_date'), gran: GRAN },
  week: { l: 'week', field: f('date_week'), gran: GRAN },
  campaign: { l: 'campaign', field: f('campaign'), gran: GRAN },
  adgroup: { l: 'ad group', field: f('ad_group'), gran: GRAN },
  keyword: { l: 'keyword', field: f('keyword'), gran: 'Keyword' },
  term: { l: 'search term', field: f('search_term'), gran: 'Search Term' },
  media_channel: { l: 'media channel', field: f('media_channel'), gran: GRAN },
  publisher: { l: 'publisher', field: f('publisher'), gran: GRAN },
  device: { l: 'device', field: f('device_group'), gran: GRAN },
};
const PALETTE = C.palette;
// Multi-series charts (several lines or slices that stand for named things): the Yelp ink, blue and coral, then
// violet, teal and gold. No accent red and no good / bad green or red; the last slot (grey) is "Other".
const SERIES = C.series;
// Each publisher and media channel keeps one colour in every chart. A publisher shares the colour of its channel
// (Google Ads = Paid Search, Facebook Ads = Paid Social, DV360 = Programmatic); they never meet in one chart.
const SERIES_BY_NAME = { 'Google Ads': 0, 'Paid Search': 0, 'Facebook Ads': 1, Meta: 1, 'Paid Social': 1, DV360: 2, Programmatic: 2, LinkedIn: 3, 'Microsoft Ads': 4, Reddit: 5, Other: 6, 'Amazon Ads': 7, 'Retail Media': 7, 'Amazon DSP': 8 };
// Names without a fixed colour cycle through the first six colours (not grey, not the Amazon colours).
const SERIES_CYCLE = 6;
// A filter "narrows" the data when its list starts with an Any / All option and something else is picked:
// that pill is tinted in the accent, as Yelp does for an active filter.
// Label of the selected option: the select's title, so a name that still has to be cut is readable on hover.
const optLabel = (value, opts) => ((opts || []).find(o => o.v === value) || {}).l || '';
const narrows = (value, opts) => !!(opts && opts.length && opts[0].v === '' && value != null && value !== '');
const seriesColor = (name, i) => SERIES[name in SERIES_BY_NAME ? SERIES_BY_NAME[name] : i % SERIES_CYCLE];
// Text colour that keeps WCAG AA contrast on a series colour (precomputed per theme as --c-ppon* / --c-spon*).
const inkOn = c => { let i = PALETTE.indexOf(c); if (i >= 0) return `var(--c-ppon${i})`; i = SERIES.indexOf(c); return i >= 0 ? `var(--c-spon${i})` : C.onLight; };

// ---------- Story pieces (tab 1 and Ask the data), ported from the Search Performance Story
// Conversational Analytics agent "Reporting Suite Stokke – Cross-channel" (knows media_channel and conversion_key_filter).
const AGENT_ID = '0260dfae13e44065808d880c4148de14';
// Ask the data tab: hidden for everyone while the decision with the client is pending. Set to true to show it again;
// the chat code is unchanged.
const SHOW_ASK = true;
// ===== Answer scope (Ask the data links): the agent's MAIN query, read back as this app's state =====
// Shared block, identical in the Pacing and Campaign Deep Dive apps; each app's answerScope() maps the result onto its own
// filter bar. Nothing here is client-specific: fields are matched by their base name, conversions through the app's own
// groups and the client's real "Publisher / Conversion_Type" pairs.
const AS_DAY = 86400000;
const AS_GRAIN = { date_date: 'Day', week_start_date: 'Week', date_week: 'Week', date_month: 'Month', date_quarter: 'Quarter' };
const AS_GRAIN_WORD = { Day: 'Daily', Week: 'Weekly', Month: 'Monthly', Quarter: 'Quarterly' };
const AS_CONV_F = ['total_conversions_filtered', 'cpa_filtered', 'conversion_rate_filtered', 'total_revenue_filtered', 'roas_filtered'];
const AS_CONV_ALL = ['total_conversions_measure', 'cpa', 'conversion_rate', 'roas'];
const asBase = n => String(n || '').toLowerCase().split('.').pop();
// "2026-12-01", "2026-12" or "2026-12-01 00:00:00" -> UTC day (ms); null otherwise.
const asDay = v => {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(String(v == null ? '' : (v.value ?? v)));
  return m ? Date.UTC(+m[1], +m[2] - 1, m[3] ? +m[3] : 1) : null;
};
// A Looker string filter -> its exact values (comma separated, ^ escapes); null when it uses a wildcard (%), a negation
// (leading -) or NULL / EMPTY: those cannot be shown as a picker selection.
const asList = v => {
  const out = [];
  let cur = '';
  let esc = false;
  for (const ch of String(v == null ? '' : v)) {
    if (esc) { cur += ch; esc = false; continue; }
    if (ch === '^') { esc = true; continue; }
    if (ch === '%') return null;
    if (ch === '-' && !cur.trim()) return null;
    if (ch === ',') { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  const vals = out.map(x => x.trim()).filter(Boolean);
  return !vals.length || vals.some(x => /^(NULL|EMPTY)$/i.test(x)) ? null : vals;
};
const asFilters = fl => {
  const o = {};
  if (Array.isArray(fl)) fl.forEach(x => { if (x && x.field) o[x.field] = x.value; });
  else if (fl && typeof fl === 'object') Object.assign(o, fl);
  return o;
};
const asFilter = (q, base) => { const k = Object.keys(q.filters).find(x => asBase(x) === base); return k == null ? undefined : q.filters[k]; };
// Every Looker query of a chat response, each with its result (rows, display names) when the response carries one.
const asQueries = msgs => {
  const qs = [];
  msgs.forEach(m => {
    const d = (m && m.data) || {};
    const q = (d.query && d.query.looker) || d.generatedLookerQuery || d.lookerQuery;
    if (q && Array.isArray(q.fields)) {
      qs.push({ name: (d.query && d.query.name) || q.name || '', fields: q.fields.map(x => (typeof x === 'string' ? x : x && x.name)).filter(Boolean),
        filters: asFilters(q.filters), sorts: Array.isArray(q.sorts) ? q.sorts : [], result: null });
    }
    const r = d.result;
    if (r && Array.isArray(r.data)) {
      const t = [...qs].reverse().find(x => !x.result && (!r.name || !x.name || x.name === r.name));
      if (t) t.result = { rows: r.data, names: Object.fromEntries(((r.schema && r.schema.fields) || []).map(fl => [fl.name, fl.displayName || fl.name])) };
    }
  });
  return qs;
};
// The data fields a Vega-Lite chart draws (encodings of the spec and of its layers).
const asChartFields = spec => {
  const out = new Set();
  const walk = o => {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (!o || typeof o !== 'object') return;
    Object.entries(o).forEach(([k, v]) => {
      if (k === 'data' || k === 'datasets') return;
      if (k === 'encoding' && v && typeof v === 'object') Object.values(v).forEach(c => (Array.isArray(c) ? c : [c]).forEach(x => { if (x && typeof x.field === 'string') out.add(x.field); }));
      else walk(v);
    });
  };
  walk(spec);
  return [...out];
};
// The main query: the one the chart is drawn from; else the first with a date dimension; else the first. A query with no
// date filter does not count when another query with the same fields has one (the agent re-ran it with the period).
const asMain = (all, charts) => {
  const sig = x => [...x.fields].sort().join('|');
  const qs = all.filter(x => asFilter(x, 'date_date') != null || !all.some(y => y !== x && sig(y) === sig(x) && asFilter(y, 'date_date') != null));
  const cf = (charts || []).flatMap(asChartFields);
  if (cf.length) {
    const q = qs.find(x => x.result && cf.every(n => Object.values(x.result.names).includes(n) || n in x.result.names));
    if (q) return q;
  }
  return qs.find(x => x.fields.some(n => AS_GRAIN[asBase(n)])) || qs[0] || null;
};
// A Looker date filter -> inclusive [start, end] UTC days. `today` is the day Looker evaluates relative filters on.
// "A to B" excludes B. Unknown forms -> null.
const asWindow = (v, today) => {
  const s = String(v == null ? '' : v).trim().toLowerCase();
  const mon = t => t - ((new Date(t).getUTCDay() + 6) % 7) * AS_DAY;
  const ym = (t, k, mul) => { const d = new Date(t); const m0 = mul === 3 ? Math.floor(d.getUTCMonth() / 3) * 3 : d.getUTCMonth(); return Date.UTC(d.getUTCFullYear(), m0 + k * mul, 1); };
  const start = (u, t, k) => (u === 'day' ? t + k * AS_DAY : u === 'week' ? mon(t) + 7 * k * AS_DAY : u === 'month' ? ym(t, k, 1)
    : u === 'quarter' ? ym(t, k, 3) : Date.UTC(new Date(t).getUTCFullYear() + k, 0, 1));
  let m;
  if ((m = /^(\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})$/.exec(s))) return [asDay(m[1]), asDay(m[2]) - AS_DAY];
  if ((m = /^(\d{4}-\d{2}-\d{2})$/.exec(s))) return [asDay(m[1]), asDay(m[1])];
  if ((m = /^(\d+) (day|week|month|quarter|year)s? ago for (\d+) (day|week|month|quarter|year)s?$/.exec(s)) && m[2] === m[4]) {
    return [start(m[2], today, -m[1]), start(m[2], today, -m[1] + +m[3]) - AS_DAY];
  }
  if ((m = /^(?:last )?(\d+) (day|week|month|quarter|year)s?$/.exec(s))) return [start(m[2], today, -(m[1] - 1)), today];
  if ((m = /^(this|last|previous) (day|week|month|quarter|year)$/.exec(s))) {
    return m[1] === 'this' ? [start(m[2], today, 0), today] : [start(m[2], today, -1), start(m[2], today, 0) - AS_DAY];
  }
  if (s === 'today') return [today, today];
  if (s === 'yesterday') return [today - AS_DAY, today - AS_DAY];
  return null;
};
// The window the result rows cover (date dimension min and max, plus the length of the last bucket).
const asRowsWindow = (q, dim, grain) => {
  if (!dim || !q.result || !q.result.rows.length) return null;
  const ds = q.result.rows.map(r => asDay(r[dim])).filter(x => x != null);
  if (!ds.length) return null;
  const a = Math.min(...ds);
  const b = Math.max(...ds);
  const d = new Date(b);
  const e = grain === 'Week' ? b + 6 * AS_DAY : grain === 'Month' ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)
    : grain === 'Quarter' ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 3, 0) : b;
  return [a, e];
};
// The query's window: its date filter, unless the rows it returned fall outside it (then the rows win: they are what the
// agent saw). Null when the query has neither.
const asQueryWindow = (q, today) => {
  const dim = q.fields.find(n => AS_GRAIN[asBase(n)]);
  const grain = dim ? AS_GRAIN[asBase(dim)] : null;
  const dv = asFilter(q, 'date_date');
  let w = dv != null ? asWindow(dv, today) : null;
  const rw = asRowsWindow(q, dim, grain);
  if (rw && (!w || rw[0] < w[0] || rw[1] > w[1])) w = rw;
  return { w, grain, dv };
};
// The conversion the main query counts: { keys } exact pairs, { all } every conversion, { none } no conversion measure,
// { bad } a filter that cannot be shown here. Names (conversion_type_filter) become the pairs that carry them.
const asConv = (q, allKeys) => {
  const ms = q.fields.map(asBase);
  const named = v => { const l = asList(v); if (!l) return null; const n = l.filter(convTypeOk); return allKeys.filter(k => n.includes(k.slice(k.indexOf(' / ') + 3))).sort(); };
  const kf = asFilter(q, 'conversion_key_filter') ?? asFilter(q, 'conversion_key');
  if (kf != null) { const l = asList(kf); return l ? { keys: [...new Set(l)].sort() } : { bad: `conversion filter "${kf}"` }; }
  const tf = asFilter(q, 'conversion_type_filter') ?? asFilter(q, 'conversion_type');
  if (tf != null) { const ks = named(tf); return ks && ks.length ? { keys: ks } : { bad: `conversion "${tf}"` }; }
  if (ms.some(n => AS_CONV_F.includes(n) || AS_CONV_ALL.includes(n))) return { all: true };
  return { none: true };
};
// The filter of a query on one field as ONE exact value: { v } / { bad } / {} when the query does not filter it.
const asOne = (q, base) => {
  const v = asFilter(q, base);
  if (v == null || v === '') return {};
  const l = asList(v);
  return l && l.length === 1 ? { v: l[0] } : { bad: String(v), list: l };
};
const asSameSet = (x, y) => x.length === y.length && [...x].sort().every((k, i) => k === [...y].sort()[i]);
// Chart titles only: axis, legend and encoding titles that show a measure's Looker label get the app's metric word
// (the selected conversion's word, and CPA). Field names and data are never changed.
const asRelabel = (spec, map) => {
  if (!spec || typeof spec !== 'object' || !map || !Object.keys(map).length) return spec;
  const fix = t => (typeof t === 'string' && map[t] ? map[t] : t);
  const chan = c => {
    if (!c || typeof c !== 'object') return c;
    const o = { ...c };
    if (typeof o.title === 'string') o.title = fix(o.title);
    else if (o.title === undefined && typeof o.field === 'string' && map[o.field]) o.title = map[o.field];
    if (o.axis && typeof o.axis === 'object' && typeof o.axis.title === 'string') o.axis = { ...o.axis, title: fix(o.axis.title) };
    if (o.legend && typeof o.legend === 'object' && typeof o.legend.title === 'string') o.legend = { ...o.legend, title: fix(o.legend.title) };
    return o;
  };
  const walk = o => {
    if (Array.isArray(o)) return o.map(walk);
    if (!o || typeof o !== 'object') return o;
    const out = {};
    Object.entries(o).forEach(([k, v]) => {
      if (k === 'data' || k === 'datasets') out[k] = v;
      else if (k === 'encoding' && v && typeof v === 'object') out[k] = Object.fromEntries(Object.entries(v).map(([ck, cv]) => [ck, Array.isArray(cv) ? cv.map(chan) : chan(cv)]));
      else out[k] = walk(v);
    });
    return out;
  };
  return walk(spec);
};
// Display names of the conversion measures in the answer's results -> the app's words.
const asChartWords = (qs, word) => {
  const map = {};
  qs.forEach(q => Object.entries((q.result && q.result.names) || {}).forEach(([n, l]) => {
    const b = asBase(n);
    const w = b === 'cpa_filtered' ? 'CPA' : b === 'total_conversions_filtered' ? word : null;
    if (w && l !== w) map[l] = w;
  }));
  return map;
};
const asToday = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
// Shown until the agent's own name is read from the API (and if that read fails).
const AGENT_NAME = "Ask the data – Stokke – Pacing";
const ASK_SUGGESTIONS = [
  "How is Stokke's spend pacing against this month's budget?",
  "How are spend and conversions doing vs the previous period?",
  "Which publishers explain the change in cost per conversion?",
  "Is Paid Search impression share dropping because of rank or budget?",
];
// Answer links (Ask the data): the link under an answer switches to the tab that shows the number, inside the app and
// with the selection the question was asked with. Its href is this dashboard's URL (no URL parameters are read).
const DASH_HREF = 'https://looker.deptagency.com/dashboards/88';
const TAB_LABELS = { track: 'Overview', problem: 'Strategic', why: 'Campaign Deep Dive', build: 'Chart Builder', ask: 'Ask the data' };
// Which tab an answer links to (never Chart Builder). 1) The fields of the agent's query: campaign-level dimensions ->
// Campaign Deep Dive; budget sheet fields -> Overview; media channel or publisher -> Strategic. 2) Otherwise the question:
// budget, pacing, goals, month to date -> Overview; campaigns, ad groups, devices (and keywords / search terms where the
// data has them) -> Campaign Deep Dive; segments, publishers, media channels -> Strategic. 3) Unclear -> Overview.
const SRC_DEEP_FIELDS = ["campaign", "account", "channel", "ad_group", "keyword", "search_term", "match_type", "match_type_label", "device", "device_group", "query_intent"];
const SRC_STRAT_FIELDS = ["media_channel", "publisher"];
const SRC_TEXT = [
  ['track', /\b(budgets?|pacing|pace|goals?|spend to date|projections?|projected|forecast|on track|month[- ]to[- ]date|mtd|this month)\b/i],
  ['why', /\b(campaigns?|ad ?groups?|keywords?|search terms?|devices?|match types?|query intent)\b/i],
  ['problem', /\b(segments?|metric sets?|publishers?|media channels?|channels?|platforms?|meta|linkedin|reddit|dv360|google ads|microsoft ads)\b/i],
];
// Main KPI choices. Every value is rebuilt from the additive daily sums, so any window can be aggregated client side.
const STORY_KPIS = {
  conv: { of: s => s.conv, volume: true }, cpa: { of: s => div(s.spend, s.conv) }, roas: { of: s => (s.rev > 0 ? div(s.rev, s.rSpend > 0 ? s.rSpend : s.spend) : null) },
  rev: { of: s => s.rev, volume: true }, clicks: { of: s => s.clicks, volume: true },
};

// ---------- Tab 2: segments, ported from the Search Performance Story
const POSITIONS = Array.from({ length: 10 }, (_, i) => ({ v: String(i + 1), l: `Position ${i + 1}` }));
// Segment by: a cross-channel dimension (Media Channel is the default), or a part of the campaign name as before.
const SEG_DIMS = { media_channel: 'Media Channel', publisher: 'Publisher' };
const SEG_BY = [...Object.entries(SEG_DIMS).map(([v, l]) => ({ v, l })), ...POSITIONS];
const DEFAULT_SEG_BY = 'media_channel';
const DELIMITERS = [{ v: '_', l: 'Underscore  _' }, { v: '-', l: 'Hyphen  -' }, { v: '|', l: 'Pipe  |' }];
// Every ratio is rebuilt from the additive sums, so segments and weeks can be aggregated client side.
const SEG_OF = {
  spend: x => x.spend, ctr: x => div(x.clicks, x.imps), cpc: x => div(x.spend, x.clicks), cvr: x => div(x.conv, x.clicks),
  // Shares divide Paid Search impressions and clicks only (sImps, sClicks), so they never mix in social or programmatic
  // delivery and cannot exceed 100%; a segment with no Paid Search delivery has elig = 0 and reads n/a.
  conv: x => x.conv, cpa: x => div(x.spend, x.conv), roas: x => (x.rev > 0 ? div(x.rev, x.rSpend > 0 ? x.rSpend : x.spend) : null), is: x => div(x.sImps, x.elig),
  imps: x => x.imps, clicks: x => x.clicks, rev: x => (x.rev > 0 ? x.rev : null), cpm: x => { const v = div(x.spend, x.imps); return v == null ? null : 1000 * v; },
  aov: x => (x.rev > 0 ? div(x.rev, x.rConv > 0 ? x.rConv : x.conv) : null), rl: x => div(x.lr, x.elig), bl: x => div(x.lb, x.elig), cs: x => div(x.sClicks, x.ac), vtc: x => x.vtc,
};
// Metric Set: the six scorecards of each segment row (same sets as the Metric Set of the Search Dashboard).
// Without revenue: Core shows conversion rate in place of ROAS, and Value (left with spend, conversions and CPA) is dropped.
const METRIC_SETS_ALL = [
  { v: 'core', l: 'Core', keys: ['spend', 'clicks', 'conv', 'cpa', 'roas', 'is'], noRev: ['spend', 'clicks', 'conv', 'cpa', 'cvr', 'is'] },
  { v: 'traffic', l: 'Traffic', keys: ['spend', 'imps', 'clicks', 'ctr', 'cpc', 'cpm'] },
  { v: 'conversion', l: 'Conversion', keys: ['clicks', 'conv', 'cvr', 'cpa', 'vtc', 'spend'] },
  { v: 'value', l: 'Value', keys: ['spend', 'rev', 'roas', 'conv', 'aov', 'cpa'], revenueOnly: true },
  { v: 'coverage', l: 'Coverage', keys: ['is', 'rl', 'bl', 'cs', 'imps', 'clicks'] },
];
const METRIC_SETS = METRIC_SETS_ALL.filter(s => SHOW_REVENUE || !s.revenueOnly)
  .map(s => ({ ...s, keys: SHOW_REVENUE ? s.keys : (s.noRev || s.keys.filter(k => !METRICS[k].value)) }));
// "Breakdown by" of the Strategic metric detail. `seg`: built from the campaign rows already loaded for the segments, so
// the rows add up to the segment's scorecard. The others are queried live on their own grain; Keyword and Search term
// read their own facts and exist for Paid Search only (Search term: Google Ads only).
const BD_DIMS = [
  { v: 'campaign', l: 'Campaign', seg: true }, { v: 'publisher', l: 'Publisher', seg: true }, { v: 'media_channel', l: 'Media Channel', seg: true },
  { v: 'ad_group', l: 'Ad group', dims: ['ad_group', 'campaign'], gran: GRAN }, { v: 'device', l: 'Device', dims: ['device_group'], gran: GRAN },
  ...POSITIONS.map(p => ({ v: `pos${p.v}`, l: p.l, seg: true, pos: p.v })),
  { v: 'keyword', l: 'Keyword', dims: ['keyword'], gran: 'Keyword', search: 'Paid Search only' },
  { v: 'term', l: 'Search term', dims: ['search_term'], gran: 'Search Term', search: 'Paid Search only, Google Ads', google: true },
];
// Breakdowns with long names: the detail draws them as horizontal bars with the full name.
const LONG_BD = ['campaign', 'ad_group', 'keyword', 'term'];
const BD_DIM = v => BD_DIMS.find(x => x.v === v) || BD_DIMS[0];
const zeroSeg = () => ({ spend: 0, imps: 0, clicks: 0, conv: 0, rev: 0, elig: 0, lr: 0, lb: 0, vtc: 0, ac: 0, sImps: 0, sClicks: 0, rSpend: 0, rConv: 0 });
const addSums = (a, b) => { Object.keys(a).forEach(k => { a[k] += b[k]; }); return a; };
// Tone of a change once polarity is applied: good / bad / flat.
const toneOf = (d, lower, thr = 0.1) => {
  if (d == null || !Number.isFinite(d)) return 'flat';
  const better = lower ? -d : d;
  return better >= thr ? 'good' : better <= -thr ? 'bad' : 'flat';
};
const chgOf = (a, b) => (nz(a) || nz(b) || !b ? null : (a - b) / Math.abs(b));
const chgTxt = d => { if (d == null || !Number.isFinite(d)) return '—'; const t = pctNum(Math.abs(100 * d)); return Number(t) === 0 ? '0%' : `${d >= 0 ? '▲' : '▼'} ${t}%`; };
// Drill dimensions of the segment panel. The table keeps each grain in its own rows, so the grain follows the dimension.
const CELL_DIMS = [
  { v: 'campaign', l: 'Campaign', field: 'campaign', gran: GRAN }, { v: 'ad_group', l: 'Ad Group / Asset Group', field: 'ad_group', gran: GRAN },
  { v: 'channel', l: 'Campaign Type', field: 'channel', gran: GRAN }, { v: 'brand', l: 'Brand / Non-Brand', field: 'brand_non_brand', gran: GRAN },
  { v: 'device', l: 'Device', field: 'device_group', gran: GRAN }, { v: 'match', l: 'Match Type', field: 'match_type_label', gran: 'Keyword' },
  { v: 'keyword', l: 'Keyword', field: 'keyword', gran: 'Keyword', note: 'Search only: Google Ads and Microsoft Ads.' },
  { v: 'term', l: 'Search Term', field: 'search_term', gran: 'Search Term', note: 'Search only: Google Ads.' },
  { v: 'media_channel', l: 'Media Channel', field: 'media_channel', gran: GRAN }, { v: 'publisher', l: 'Publisher', field: 'publisher', gran: GRAN },
];
const CELL = v => CELL_DIMS.find(x => x.v === v);
// Breakdowns whose rows are whole campaigns, so the governed impression share (Paid Search only) is meaningful.
const IS_DIMS = ['campaign', 'publisher', 'media_channel'];
// Dimensions of the explorer in tab 3, with the fact grain that carries each one.
const XP_DIMS = [CELL('media_channel'), CELL('publisher'), CELL('campaign'), CELL('ad_group'), CELL('channel'), CELL('brand'), CELL('device'),
  { v: 'account', l: 'Account', field: 'account', gran: GRAN }, { ...CELL('match'), note: 'Search only: Google Ads and Microsoft Ads.' }, CELL('keyword'), CELL('term')];
const XP_METRICS = ['spend', 'imps', 'clicks', 'ctr', 'cpc', 'conv', 'cvr', 'cpa', 'rev', 'roas', 'is'];
const XP_GRAINS = [{ v: 'Day', l: 'Day' }, { v: 'Week', l: 'Week' }, { v: 'Month', l: 'Month' }];
// The popup menu items of the Suite that open the segment panel (day and week stay on the Suite drill).
const STORY_INFO = {
  budget: 'Spend added up day by day this month, against the monthly budget spread evenly over the days. The projection assumes spend continues at the last 7 days’ daily average.',
  kpi: 'The main KPI added up day by day, against the comparison period and the target when one is set.',
  // Without a budget: no projection and no budget line, only spend against last month.
  budgetNone: 'Spend added up day by day this month, against last month’s spend on the same days.',
};
// The Overview shows the month to date once the month of the latest data has this many days of data.
const OVERVIEW_MIN_DAYS = 7;
const mStartOf = ms => { const d = new Date(ms); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1); };
const mEndOf = ms => { const d = new Date(ms); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0); };
const addM = (ms, n) => { const d = new Date(ms); const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0)).getUTCDate(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, Math.min(d.getUTCDate(), last)); };
const zeroS = () => ({ spend: 0, imps: 0, clicks: 0, conv: 0, rev: 0, rSpend: 0, rConv: 0 });
// Daily sums summed client side: the additive metrics plus the revenue-scoped spend and conversions.
const DAY_SUMS = [...SUMS, 'rSpend', 'rConv'];

// The chat endpoint answers as text/event-stream (a JSON array streamed in chunks), so through the
// Extension SDK it can arrive as a string. Accept an array, a JSON string, SSE "data:" lines or chunks.
const parseChatResponse = (resp) => {
  if (Array.isArray(resp)) return resp;
  if (resp && typeof resp === 'object') return Array.isArray(resp.messages) ? resp.messages : [resp];
  const text = String(resp || '').trim();
  if (!text) return [];
  try {
    const all = JSON.parse(text);
    return Array.isArray(all) ? all : [all];
  } catch (e) { /* not one JSON document: parse piece by piece */ }
  const body = text.split(/\r?\n/).map((l) => l.replace(/^data:\s?/, '')).join('\n')
    .replace(/^\s*\[/, '').replace(/\]\s*$/, '');
  const out = [];
  for (const chunk of body.split(/\n\s*,\s*\r?\n|\n(?=\{)/)) {
    const c = chunk.trim().replace(/^,/, '').trim();
    if (!c) continue;
    try { out.push(JSON.parse(c)); } catch (e) { /* skip partial chunk */ }
  }
  return out;
};

// Minimal Markdown → HTML for agent answers (headings, bold, italics, lists, tables, code). Input is escaped first.
const mdEscape = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mdInline = (t) => mdEscape(t)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>');
const markdown = (src) => {
  const out = []; let list = null; let table = null;
  const close = () => {
    if (list) { out.push(`</${list}>`); list = null; }
    if (table) { out.push('</table>'); table = null; }
  };
  for (const raw of String(src).split('\n')) {
    const line = raw.trimEnd();
    let m;
    if (/^\s*\|.*\|\s*$/.test(line)) {
      if (/^\s*\|[\s:|-]+\|\s*$/.test(line)) continue;
      const cells = line.trim().slice(1, -1).split('|').map((c) => mdInline(c.trim()));
      if (!table) { close(); out.push('<table>'); table = true; out.push(`<tr>${cells.map((c) => `<th>${c}</th>`).join('')}</tr>`); }
      else out.push(`<tr>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`);
      continue;
    }
    if ((m = line.match(/^(#{1,4})\s+(.*)/))) { close(); out.push(`<h4>${mdInline(m[2])}</h4>`); }
    else if ((m = line.match(/^\s*[*-]\s+(.*)/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${mdInline(m[1])}</li>`); }
    else if ((m = line.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${mdInline(m[1])}</li>`); }
    else if (!line.trim()) close();
    else { close(); out.push(`<p>${mdInline(line)}</p>`); }
  }
  close();
  return out.join('');
};
const CONV_KEYS = ['conv', 'cpa', 'rev', 'roas', 'cvr', 'aov'];
const CONV_NA = 'Not available for the selected conversion at this level of detail';
const DEEP_TILES = ['dctx', 'dtrend', 'dag', 'dkw', 'dst', 'dint', 'dmt', 'dcov', 'dcovs', 'ddev'];
// Tiles that follow the focus chip of tab 3 (a segment or one campaign).
const FOCUS_TILES = [...DEEP_TILES, 'xplr'];

const DEF = {
  spend: 'Total amount spent on ads in the period.',
  imps: 'How many times the ads were shown.',
  clicks: 'How many times people clicked the ads.',
  conv: 'Conversions of the type chosen in Conversion, counted after a click or after someone saw an ad. Higher is better.',
  rev: 'Revenue credited to the ads. Shows n/a where a platform tracks no revenue.',
  ctr: 'Share of ad views that got a click (clicks ÷ impressions). Higher is better.',
  cpc: 'Average cost of one click (spend ÷ clicks). Lower is better.',
  cvr: 'Share of clicks that became a conversion (conversions ÷ clicks). Higher is better.',
  cpa: 'Average cost of one conversion (spend ÷ conversions). Lower is better.',
  roas: 'Revenue for each dollar spent (revenue ÷ spend). Higher is better.',
  aov: 'Average revenue per conversion (revenue ÷ conversions). Higher is better.',
  is: 'How often the search ads showed, out of all the times they could have. Paid Search only. Higher is better.',
  rl: 'Share of possible search ad views missed because the ad ranked too low (bid or ad quality). Lower is better.',
  bl: 'Share of possible search ad views missed because the budget ran out. Lower is better.',
  cs: 'Share of the clicks the search ads could have won that they did win. Paid Search only. Higher is better.',
  cpm: 'Cost of 1,000 ad views (spend ÷ impressions × 1,000). Lower is better.',
  vtc: 'Conversions from people who saw an ad but did not click it. Counts every conversion type, not only the selected ones.',
};
const metricTip = k => DEF[k];
// Period shares are ratio-of-sums over eligible impressions, not an average of the weekly bars.
const IS_WEIGHT_NOTE = 'Weeks with more search volume count more in the period figure.';

// Tooltip texts that Data & definitions repeats, kept in one place so the two never drift apart.
const TIPS = {
  segBy: 'Group campaigns by media channel, publisher or a part of the campaign name. Every chart on this tab follows it.',
  delim: 'The character that separates the parts of the campaign name.',
  account: 'Show one ad account only.',
  ctype: 'Show one campaign type only, as each platform names it (for example Search, Performance Max or Paid Social).',
  camp: 'Show one or more campaigns. Type part of a name, tick the campaigns you want and press Apply.',
  xplr: 'Pick a dimension and a metric to see them over time and in a table. Click a row to filter the trend.',
  trendCmp: 'Dashboard comparison uses the Compare setting at the top. Rolling 28-day baseline compares each column with the 28 days before it.',
  dataThrough: 'The most recent day with data. The dot is green when the latest data is from yesterday or today, amber when it is 2 or more days old.',
};

const INFO = {
  range: 'The dates every tile on this tab shows. The latest date is the last full day of data.',
  compare: 'What the period is compared with. vs previous: the same number of days just before; vs last year: 52 weeks earlier, so weekdays line up; none: no comparison.',
  conv: `Which conversions count in Conversions, CPA${SHOW_REVENUE ? ', conversion rate and ROAS' : ' and conversion rate'}. The list holds every conversion type in the data that has conversions, with its conversions in the applied period (the dates at the top of the list; a period picked in the bar counts after Update); tick one or several. ${CONV_OVERLAP} Spend, clicks and impressions are never affected.`,
  trend: 'The metric over time as columns, with a second metric as a line on the right axis. Click a column to drill in.',
  coverage: 'How often the search ads showed out of all the times they could have, and why the rest were missed: the ad ranked too low or the budget ran out. The three shares add up to 100%.',
  xf: 'When on, clicking a row or bar in another tile also filters this tile. When off, this tile ignores those clicks.',
  pkpi: 'Six metrics for the period against the comparison period; Metric Set picks which six, and a click on a card shows that metric by segment. Status reads Increase, Decrease or Stable; it is coloured only when the change is 10% or more (5 points for shares): green when that is good, red when it is bad. Smaller changes, spend, impressions and clicks stay grey.',
  sdetail: 'The metric for the segment you clicked (or every segment), split by the dimension you choose, against the comparison period. Keyword and search term cover Paid Search only, so their total can differ from the scorecard.',
};

// ---------- tiny inline SVG visuals
const ptsOf = (vals, w, h, pad = 4) => {
  const ok = vals.map((v, i) => [i, v]).filter(([, v]) => !nz(v));
  if (ok.length < 2) return [];
  const lo = Math.min(...ok.map(p => p[1]));
  const hi = Math.max(...ok.map(p => p[1]));
  const sp = hi - lo || 1;
  const n = vals.length - 1 || 1;
  return ok.map(([i, v]) => [pad + (i / n) * (w - 2 * pad), h - pad - ((v - lo) / sp) * (h - 2 * pad)]);
};
const smooth = p => p.map((q, i) => (i ? `L${q[0].toFixed(1)},${q[1].toFixed(1)}` : `M${q[0].toFixed(1)},${q[1].toFixed(1)}`)).join(' ');
const gid = (() => { let n = 0; return () => `g${(n += 1)}`; })();
const rand = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function miniChart(kind, vals, key) {
  const W = 240;
  const H = 64;
  const p = ptsOf(vals, W, H);
  if (!p.length) return '<div class="ss-nospark">no daily data</div>';
  const g = gid();
  const defs = `<defs><linearGradient id="${g}v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.gridFill}"/><stop offset="1" stop-color="${C.gridFill}"/></linearGradient></defs>`;
  let body = '';
  if (kind === 'wave') {
    const R = rand(key.length * 977 + vals.length);
    const n = 300;
    for (let i = 0; i < n; i += 1) {
      const x = (i / n) * W;
      const k = Math.min(p.length - 2, Math.floor((x / W) * (p.length - 1)));
      const t = (x - p[k][0]) / ((p[k + 1][0] - p[k][0]) || 1);
      const y = p[k][1] + (p[k + 1][1] - p[k][1]) * Math.max(0, Math.min(1, t)) + (R() - 0.5) * 22 * (0.4 + R());
      const c = Math.round(138 + (63 - 138) * (x / W));
      body += `<circle cx="${x.toFixed(1)}" cy="${Math.max(2, Math.min(H - 2, y)).toFixed(1)}" r="${(0.7 + R() * 0.9).toFixed(2)}" fill="${C.primary}" opacity="${(0.7 + R() * 0.3).toFixed(2)}"/>`;
    }
  } else if (kind === 'dots') {
    const rows = 6;
    const cols = 26;
    const ok = vals.filter(v => !nz(v));
    const lo = Math.min(...ok);
    const hi = Math.max(...ok);
    for (let c = 0; c < cols; c += 1) {
      const v = vals[Math.min(vals.length - 1, Math.floor((c / cols) * vals.length))];
      const lit = nz(v) ? 0 : 1 + Math.round(((v - lo) / ((hi - lo) || 1)) * (rows - 1));
      for (let r = 0; r < rows; r += 1) {
        body += `<circle cx="${(6 + c * ((W - 12) / (cols - 1))).toFixed(1)}" cy="${(6 + r * ((H - 12) / (rows - 1))).toFixed(1)}" r="2.1" fill="${rows - r <= lit ? C.primary : C.track}" opacity="1"/>`;
      }
    }
  } else if (kind === 'area') {
    body = `<path d="${smooth(p)} L${p[p.length - 1][0].toFixed(1)},${H} L${p[0][0].toFixed(1)},${H} Z" fill="url(#${g}v)"/><path d="${smooth(p)}" fill="none" stroke="${C.primary}" stroke-width="2" stroke-linejoin="round"/>`;
  } else if (kind === 'line') {
    const last = p[p.length - 1];
    body = `<path d="${smooth(p)}" fill="none" stroke="${C.primary}" stroke-width="1.8" stroke-dasharray="1 5" stroke-linecap="round" opacity="1"/>${p.filter((_, i) => i % Math.max(1, Math.floor(p.length / 14)) === 0).map(q => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.4" fill="${C.primary}"/>`).join('')}<circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3.4" fill="${C.primary}"/>`;
  } else {
    const bars = 22;
    const ok = vals.filter(v => !nz(v));
    const lo = Math.min(...ok);
    const hi = Math.max(...ok);
    for (let i = 0; i < bars; i += 1) {
      const v = vals[Math.min(vals.length - 1, Math.floor((i / bars) * vals.length))];
      const h = nz(v) ? 4 : 10 + ((v - lo) / ((hi - lo) || 1)) * (H - 14);
      body += `<rect x="${(4 + i * ((W - 8) / bars)).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${((W - 8) / bars - 5).toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="url(#${g}v)" stroke="${C.primary}" stroke-opacity="1"/>`;
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Daily trend">${defs}${body}</svg>`;
}
const SPARK_KIND = { spend: 'wave', imps: 'dots', clicks: 'area', conv: 'bars', cpa: 'line', cpc: 'line', roas: 'area', ctr: 'line', cvr: 'line', rev: 'wave', aov: 'bars', is: 'bars', rl: 'dots', bl: 'dots', cs: 'area', cpm: 'line', vtc: 'bars' };
function sparkSvg(vals, color = C.primary, labels = null, fmt = null) {
  const p = ptsOf(vals, 96, 26, 2);
  if (!p.length) return '<span class="nc">—</span>';
  // With labels and a format, each week has a hover target (no focus stop: the cell itself is the button).
  let hits = '';
  if (labels && fmt) {
    const n = vals.length - 1 || 1;
    const w = 92 / Math.max(1, vals.length);
    vals.forEach((v, i) => { if (!nz(v)) hits += hitRect(2 + (i / n) * 92 - w / 2, 0, w, 26, tipText([labels[i], fmt(v)])); });
  }
  return `<svg width="96" height="26" viewBox="0 0 96 26" aria-hidden="true"><path d="${smooth(p)}" fill="none" stroke="${color}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>${hits}</svg>`;
}
// ---------- chart tooltips (Group 4): every chart gets invisible hover / focus targets carrying the tooltip text in
// data-tip (one line per row); the app's floating tip shows it next to the pointer (or the focused point).
// The leads change of a table row (r.m current, r.p comparison).
const leadsDelta = r => delta('conv', r.m.conv, r.p ? r.p.conv : null);
const tipText = lines => lines.filter(x => x != null && x !== '').join('\n');
// "Change: ▲ 12.3%" (or pts for rates and shares), in the app's format; nothing without both values.
const chgInfo = (key, cur, cmp) => {
  if (nz(cur) || nz(cmp)) return null;
  const d = key && METRICS[key] ? delta(key, cur, cmp) : { t: chgTxt(chgOf(cur, cmp)), c: '' };
  return d.t && d.t !== '—' ? d : null;
};
const chgLine = (key, cur, cmp) => { const d = chgInfo(key, cur, cmp); return d ? `Change: ${d.t}` : null; };
// The chip class of that change (good / bad, else flat for neutral metrics and zero), read by tipShow.
const chgAttr = (key, cur, cmp) => { const d = chgInfo(key, cur, cmp); return d ? ` data-chgc="${d.c || 'flat'}"` : ''; };
const hitRect = (x, y, w, h, tip, attrs = '') => `<rect class="ss-hit" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1, w).toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" fill="transparent" data-tip="${esc(tip)}" ${attrs}/>`;

// Axis maximum for counts: a multiple of 4, so the 4 tick steps are whole numbers.
const intMax = m => Math.max(4, Math.ceil(m / 4) * 4);
const niceMax = v => { if (!v || v <= 0) return 1; const e = 10 ** Math.floor(Math.log10(v)); const m = v / e; return (m <= 1.2 ? 1.2 : m <= 1.5 ? 1.5 : m <= 2 ? 2 : m <= 3 ? 3 : m <= 4 ? 4 : m <= 5 ? 5 : m <= 6 ? 6 : m <= 8 ? 8 : 10) * e; };

// Column + line combo (dual axis) with optional comparison columns and comparison line.
function combo(o) {
  const W = o.W || 1000;
  const H = o.H || 270;
  const x0 = 64;
  const x1 = W - 64;
  let y0 = H - 34;
  const y1 = 14;
  const L = [...o.bars, ...(o.bars2 || [])].filter(v => !nz(v));
  const R = [...(o.line || []), ...(o.line2 || [])].filter(v => !nz(v));
  const lm0 = niceMax(Math.max(1e-9, ...L));
  const rm0 = niceMax(R.length ? Math.max(...R) : 1);
  const lm = o.lint ? intMax(lm0) : lm0;
  const rm = o.rint ? intMax(rm0) : rm0;
  const n = o.labels.length;
  const step = (x1 - x0) / Math.max(1, n);
  const groups = o.bars2 ? 2 : 1;
  const bw = Math.max(2, Math.min(30, (step * 0.72) / groups));
  // Category charts show every label: flat when it fits, rotated when it does not, cut at 18 characters with the full name on hover.
  const cut = t => { const v = String(t); return v.length > 18 ? `${v.slice(0, 17)}…` : v; };
  const widest = o.allLabels ? Math.max(0, ...o.labels.map(t => cut(t).length)) : 0;
  const rot = !!o.allLabels && step < widest * 6.4 + 10;
  if (rot) y0 = H - Math.min(120, Math.ceil(widest * 4.2) + 22);
  const every = o.allLabels ? 1 : Math.ceil(n / Math.max(3, Math.floor((x1 - x0) / 78)));
  const Y = (v, m) => y0 - (v / m) * (y0 - y1);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria)}"><defs><linearGradient id="cb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.bar}"/><stop offset="1" stop-color="${C.bar}"/></linearGradient></defs><g class="gl">`;
  for (let i = 0; i <= 4; i += 1) s += `<line x1="${x0}" x2="${x1}" y1="${y0 - ((y0 - y1) * i) / 4}" y2="${y0 - ((y0 - y1) * i) / 4}"/>`;
  s += '</g><g class="ax" text-anchor="end">';
  for (let i = 0; i <= 4; i += 1) s += `<text x="${x0 - 8}" y="${y0 - ((y0 - y1) * i) / 4 + 4}">${esc(tick(o.lfmt((lm * i) / 4)))}</text>`;
  s += '</g><g class="ax">';
  if (R.length) for (let i = 0; i <= 4; i += 1) s += `<text x="${x1 + 8}" y="${y0 - ((y0 - y1) * i) / 4 + 4}">${esc(tick(o.rfmt((rm * i) / 4)))}</text>`;
  s += '</g>';
  const drawBars = (arr, off, cls) => arr.forEach((v, i) => {
    if (nz(v)) return;
    const cx = x0 + step * (i + 0.5) + off;
    const h = Math.max(0, (v / lm) * (y0 - y1));
    s += `<rect class="${cls}${cls === 'b-cur' && o.sel === i ? ' sel' : ''}" x="${(cx - bw / 2).toFixed(1)}" y="${(y0 - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(4, bw / 2)}"/>`;
  });
  if (o.bars2) { drawBars(o.bars2, -bw / 2 - 1, 'b-cmp'); drawBars(o.bars, bw / 2 + 1, 'b-cur'); } else drawBars(o.bars, 0, 'b-cur');
  const drawLine = (arr, cls) => {
    const pts = arr.map((v, i) => (nz(v) ? null : [x0 + step * (i + 0.5), Y(v, rm)])).filter(Boolean);
    if (pts.length < 2) return;
    // Same look as the Overview line charts: round points in the line's colour, radius 3.2 (2.5 past 40 points).
    // o.alt: the line is a second metric over orange bars, drawn dark grey so it stands out.
    const alt = o.alt && cls === 'l-cur' ? ' alt' : '';
    s += `<polyline class="${cls}${alt}" fill="none" points="${pts.map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ')}"/>`;
    const r = pts.length > 40 ? 2.5 : 3.2;
    pts.forEach(q => { s += `<circle class="l-pt${cls === 'l-cmp' ? ' cmp' : ''}${alt}" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${r}"/>`; });
  };
  if (o.line2) drawLine(o.line2, 'l-cmp');
  if (o.line) drawLine(o.line, 'l-cur');
  // Tooltip targets, one per column (they also carry data-i, so a click still drills): the bucket, the metric and its
  // comparison with the change, then the line metric. Values in the app's format (o.akey / o.bkey), not the axis format.
  const fa = v => (o.akey && METRICS[o.akey] ? METRICS[o.akey].f(v) : o.lfmt(v));
  const fb = v => (o.bkey && METRICS[o.bkey] ? METRICS[o.bkey].f(v) : o.rfmt(v));
  const an = o.aname || (o.akey && METRICS[o.akey] ? METRICS[o.akey].l : 'Value');
  const bn = o.bname || (o.bkey && METRICS[o.bkey] ? METRICS[o.bkey].l : 'Line');
  const cn = o.cname || 'Comparison';
  o.labels.forEach((t, i) => {
    const tip = tipText([String(t), `${an}: ${fa(o.bars[i])}`, o.bars2 ? `${an}, ${cn.toLowerCase()}: ${fa(o.bars2[i])}` : null, o.bars2 ? chgLine(o.akey, o.bars[i], o.bars2[i]) : null,
      o.line ? `${bn}: ${fb(o.line[i])}` : null, o.line2 ? `${bn}, ${cn.toLowerCase()}: ${fb(o.line2[i])}` : null]);
    const py = nz(o.bars[i]) ? (y0 + y1) / 2 : y0 - (Math.max(0, o.bars[i]) / lm) * (y0 - y1);
    s += hitRect(x0 + step * i, y1, step, y0 - y1, tip, `data-i="${i}" tabindex="0" role="button" data-py="${py.toFixed(1)}"${o.bars2 ? chgAttr(o.akey, o.bars[i], o.bars2[i]) : ''}`);
  });
  s += `<g class="ax" text-anchor="${rot ? 'end' : 'middle'}">`;
  o.labels.forEach((t, i) => {
    if (i % every !== 0) return;
    const x = (x0 + step * (i + 0.5)).toFixed(1);
    const txt = o.allLabels ? cut(t) : t;
    s += rot ? `<text transform="rotate(-40 ${x} ${y0 + 16})" x="${x}" y="${y0 + 16}"><title>${esc(t)}</title>${esc(txt)}</text>` : `<text x="${x}" y="${H - 12}"><title>${esc(t)}</title>${esc(txt)}</text>`;
  });
  return `${s}</g></svg>`;
}

// Horizontal bars for long category names (campaigns, ad groups, keywords, search terms): the name on the left, cut only
// past 40 characters (or the room left on narrow screens) with the full name on hover; current bar above the comparison.
function hbarChart(o) {
  const W = o.W || 600;
  const n = o.labels.length;
  const pair = !!o.bars2;
  const rowH = pair ? 32 : 24;
  const top = 4;
  const H = top + n * rowH + 24;
  const CH = 6.4; // average width of a 12px label character
  const lim = Math.max(8, Math.min(40, Math.floor((0.45 * W - 12) / CH)));
  const cut = t => { const v = String(t); return v.length > lim ? `${v.slice(0, lim - 1)}…` : v; };
  const lw = Math.min(0.45 * W, Math.max(40, ...o.labels.map(t => cut(t).length * CH)) + 12);
  const x0 = lw + 8;
  const x1 = W - 60;
  const L = [...o.bars, ...(o.bars2 || [])].filter(v => !nz(v));
  const lm = o.int ? intMax(niceMax(Math.max(1e-9, ...L))) : niceMax(Math.max(1e-9, ...L));
  const X = v => x0 + (Math.max(0, v) / lm) * (x1 - x0);
  const yb = top + n * rowH;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria)}"><g class="gl">`;
  for (let i = 0; i <= 4; i += 1) { const x = (x0 + ((x1 - x0) * i) / 4).toFixed(1); s += `<line x1="${x}" x2="${x}" y1="${top}" y2="${yb}"/>`; }
  s += '</g><g class="ax" text-anchor="middle">';
  for (let i = 0; i <= 4; i += 1) s += `<text x="${(x0 + ((x1 - x0) * i) / 4).toFixed(1)}" y="${yb + 16}">${esc(tick(o.fmt((lm * i) / 4)))}</text>`;
  s += '</g>';
  o.labels.forEach((t, i) => {
    const y = top + i * rowH;
    const cur = o.bars[i];
    const cmp = pair ? o.bars2[i] : null;
    const fa = v => (o.akey && METRICS[o.akey] ? METRICS[o.akey].f(v) : o.fmt(v));
    const an = o.aname || (o.akey && METRICS[o.akey] ? METRICS[o.akey].l : 'Value');
    const tip = tipText([String(t), `${an}: ${fa(cur)}`, pair ? `Comparison: ${fa(cmp)}` : null, pair ? chgLine(o.akey, cur, cmp) : null]);
    const hc = pair ? 12 : 14;
    s += `<g><text class="hbl" x="${lw}" y="${(y + rowH / 2 + 4).toFixed(1)}" text-anchor="end">${esc(cut(t))}</text>`;
    if (!nz(cur)) s += `<rect class="hb-cur" x="${x0}" y="${y + 3}" width="${Math.max(0, X(cur) - x0).toFixed(1)}" height="${hc}" rx="3"/><text class="ax" x="${(X(cur) + 5).toFixed(1)}" y="${y + 3 + hc - 2}">${esc(o.fmt(cur))}</text>`;
    if (pair && !nz(cmp)) s += `<rect class="b-cmp" x="${x0}" y="${y + 3 + hc + 2}" width="${Math.max(0, X(cmp) - x0).toFixed(1)}" height="${rowH - hc - 9}" rx="2"/>`;
    s += `${hitRect(0, y, W, rowH, tip, `tabindex="0" role="img"${pair ? chgAttr(o.akey, cur, cmp) : ''}`)}</g>`;
  });
  return `${s}</svg>`;
}

// Multi-series line chart. A series with `click` draws focusable points that carry data-s / data-i.
function lineChart(o) {
  const W = o.W || 560;
  const H = o.H || 220;
  const x0 = 54;
  const x1 = W - 14;
  const y0 = H - 30;
  const y1 = 12;
  const all = o.series.flatMap(s => s.values).filter(v => !nz(v));
  const mx = o.int ? intMax(niceMax(all.length ? Math.max(...all) : 1)) : niceMax(all.length ? Math.max(...all) : 1);
  const n = o.labels.length;
  const step = n > 1 ? (x1 - x0 - 10) / (n - 1) : 0;
  const every = Math.ceil(n / Math.max(3, Math.floor((x1 - x0) / 70)));
  const X = i => x0 + 5 + step * i;
  const Y = v => y0 - (v / mx) * (y0 - y1);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria)}"><g class="gl">`;
  for (let i = 0; i <= 4; i += 1) s += `<line x1="${x0}" x2="${x1}" y1="${y0 - ((y0 - y1) * i) / 4}" y2="${y0 - ((y0 - y1) * i) / 4}"/>`;
  s += '</g><g class="ax" text-anchor="end">';
  for (let i = 0; i <= 4; i += 1) s += `<text x="${x0 - 7}" y="${y0 - ((y0 - y1) * i) / 4 + 4}">${esc(tick(o.fmt((mx * i) / 4)))}</text>`;
  s += '</g>';
  o.series.forEach((se, si) => {
    const pts = se.values.map((v, i) => (nz(v) ? null : [X(i), Y(v), i])).filter(Boolean);
    if (pts.length < 2) return;
    s += `<polyline fill="none" stroke="${se.color}" stroke-width="${se.w || 2.4}"${se.dash ? ` stroke-dasharray="${se.dash}"` : ''} stroke-linejoin="round" stroke-linecap="round" points="${pts.map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ')}"/>`;
    if (se.dots || se.click) {
      pts.forEach(q => {
        s += `<circle ${se.click ? `class="pt" data-s="${si}" data-i="${q[2]}"` : ''} cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${pts.length > 40 ? 2.5 : 3.2}" fill="${se.color}"/>`;
      });
    }
  });
  // Tooltip targets, one per point, with a vertical guide: the date, every series at that point (the last-drawn, main
  // series first) and, with o.chg = [current name, comparison name], the change between the two. o.tipFmt: value format.
  const tf = o.tipFmt || o.fmt;
  const byName = nm => o.series.find(se => se.name === nm);
  o.labels.forEach((t, i) => {
    const rows = [...o.series].reverse().map(se => (nz(se.values[i]) ? null : `${se.name}${se.labels && se.labels[i] && se.labels[i] !== t ? ` (${se.labels[i]})` : ''}: ${tf(se.values[i])}`));
    if (!rows.some(Boolean)) return;
    const a = o.chg && byName(o.chg[0]);
    const b = o.chg && byName(o.chg[1]);
    const half = n > 1 ? step / 2 : (x1 - x0) / 2;
    const main = [...o.series].reverse().find(se => !nz(se.values[i]));
    s += hitRect(X(i) - half, y1, half * 2, y0 - y1, tipText([String(t), ...rows, a && b ? chgLine(o.chgKey, a.values[i], b.values[i]) : null]),
      `tabindex="0" role="img" data-py="${main ? Y(main.values[i]).toFixed(1) : ((y0 + y1) / 2).toFixed(1)}"${a && b ? chgAttr(o.chgKey, a.values[i], b.values[i]) : ''}`);
  });
  s += '<g class="ax" text-anchor="middle">';
  o.labels.forEach((t, i) => { if (i % every === 0) s += `<text x="${X(i).toFixed(1)}" y="${H - 10}">${esc(t)}</text>`; });
  return `${s}</g></svg>`;
}

// Segmented hexagon: the three real coverage shares, one segment each. No combined score is invented.
const HEX_SEGS = [{ k: 'is', c: C.coverage[0], name: 'Impression share' }, { k: 'rl', c: C.coverage[1], name: 'Lost to rank' }, { k: 'bl', c: C.coverage[2], name: 'Lost to budget' }];
// Each segment's angle is proportional to its share of the three values, with a floor so a very small value stays visible.
// Sizes (SVG units, the chart scales with its box): outer circumradius 98, inner (hole) 58, so the hole is about 90 wide
// across its flat sides. The centre value gets a font size that fits that width with 12 units of padding each side;
// fitHexText then measures the drawn text and shrinks it further if a font renders wider than the estimate.
const HEX = { cx: 104, cy: 105, R: 98, r: 58, pad: 12, maxFont: 30 };
const hexInnerW = () => 2 * HEX.r * Math.cos(Math.PI / 6) - 2 * HEX.pad;
function hexSvg(m) {
  const { cx, cy, R, r } = HEX;
  const MIN = 0.07;
  const raw = HEX_SEGS.map(sg => { const v = m && m[sg.k]; return typeof v === 'number' && isFinite(v) && v > 0 ? v : 0; });
  const tot = raw.reduce((a, b) => a + b, 0);
  let sh = tot > 0 ? raw.map(v => v / tot) : [1 / 3, 1 / 3, 1 / 3];
  sh = sh.map(v => Math.max(v, MIN));
  const over = sh.reduce((a, b) => a + b, 0) - 1;
  const big = sh.reduce((a, v) => a + (v > MIN ? v : 0), 0);
  if (over > 0 && big > 0) sh = sh.map(v => (v > MIN ? v * ((big - over) / big) : v));
  const at = (rad, deg) => { const a = (Math.PI / 180) * deg; return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)]; };
  // Point on the hexagon outline (circumradius rad, vertices at -90 + 60k degrees) in direction deg.
  const edge = (rad, deg) => { const rel = ((((deg + 90) % 60) + 60) % 60) - 30; return at(rad * Math.cos(Math.PI / 6) / Math.cos((Math.PI / 180) * rel), deg); };
  const path = (rad, d0, d1) => {
    const pts = [edge(rad, d0)];
    for (let k = Math.floor((d0 + 90) / 60) + 1; -90 + 60 * k < d1 - 1e-6; k += 1) pts.push(at(rad, -90 + 60 * k));
    pts.push(edge(rad, d1));
    return pts;
  };
  let s = `<svg viewBox="0 0 208 210" role="img" aria-label="${esc(`Coverage shares: ${HEX_SEGS.map(sg => `${sg.name} ${pct(m && m[sg.k], 1)}`).join(', ')}`)}">`;
  let d0 = -90;
  HEX_SEGS.forEach((sg, i) => {
    const d1 = d0 + 360 * sh[i];
    const poly = [...path(R, d0, d1), ...path(r, d0, d1).reverse()].map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
    s += `<polygon points="${poly}" fill="${sg.c}" stroke="${C.primary}" stroke-width="2" stroke-linejoin="round" tabindex="0" data-tip="${esc(`${sg.name}: ${pct(m && m[sg.k], 1)}`)}"/>`;
    d0 = d1;
  });
  const txt = pct(m && m.is, 0);
  const fs = Math.min(HEX.maxFont, hexInnerW() / (Math.max(1, String(txt).length) * 0.62));
  return `${s}<text x="${cx}" y="${(cy + fs * 0.35).toFixed(1)}" text-anchor="middle" dominant-baseline="auto" class="hx-c" style="font-size:${fs.toFixed(1)}px" data-maxw="${hexInnerW().toFixed(1)}">${esc(txt)}</text></svg>`;
}
const hexLegend = m => `<ul class="ss-hexleg">${HEX_SEGS.map(sg => `<li><i style="background:${sg.c}"></i><span>${sg.name}</span><b>${esc(pct(m && m[sg.k], 1))}</b></li>`).join('')}</ul>`;

function donutSvg(rows, total, totalLabel, fmt, colors = PALETTE) {
  const cx = 100;
  const cy = 100;
  const R = 86;
  const r = 58;
  let a0 = -Math.PI / 2;
  let s = '<svg viewBox="0 0 200 200" role="img" aria-label="Share by breakdown">';
  rows.forEach((row, i) => {
    const frac = total > 0 ? row.v / total : 0;
    if (frac <= 0) return;
    const a1 = a0 + Math.min(frac, 0.9999) * Math.PI * 2;
    const big = a1 - a0 > Math.PI ? 1 : 0;
    const p = (rad, a) => `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`;
    s += `<path class="dn" data-i="${i}" tabindex="0" role="button" data-tip="${esc(tipText([row.name, `${fmt(row.v)} · ${pct(frac)} of the total`]))}" d="M${p(R, a0)} A${R},${R} 0 ${big} 1 ${p(R, a1)} L${p(r, a1)} A${r},${r} 0 ${big} 0 ${p(r, a0)} Z" fill="${colors[i % colors.length]}" stroke="${C.stroke}" stroke-width="2.5"/>`;
    a0 = a1;
  });
  return `${s}<text x="${cx}" y="${cy}" text-anchor="middle" class="dn-v">${esc(fmt(total))}</text><text x="${cx}" y="${cy + 17}" text-anchor="middle" class="dn-l">${esc(totalLabel)}</text></svg>`;
}

// Stacked columns that add up to 100% (coverage shares by week).
function stackSvg(o) {
  const W = o.W || 560;
  const H = o.H || 240;
  const x0 = 54;
  const x1 = W - 14;
  const y0 = H - 30;
  const y1 = 12;
  const n = o.labels.length;
  const step = (x1 - x0) / Math.max(1, n);
  const bw = Math.max(4, Math.min(34, step * 0.72));
  const every = Math.ceil(n / Math.max(3, Math.floor((x1 - x0) / 70)));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria)}"><g class="gl">`;
  for (let i = 0; i <= 4; i += 1) s += `<line x1="${x0}" x2="${x1}" y1="${y0 - ((y0 - y1) * i) / 4}" y2="${y0 - ((y0 - y1) * i) / 4}"/>`;
  s += '</g><g class="ax" text-anchor="end">';
  for (let i = 0; i <= 4; i += 1) s += `<text x="${x0 - 7}" y="${y0 - ((y0 - y1) * i) / 4 + 4}">${i * 25}%</text>`;
  s += '</g>';
  o.labels.forEach((_, i) => {
    let acc = 0;
    o.series.forEach(se => {
      const v = se.values[i];
      if (nz(v) || v <= 0) return;
      const h = Math.min(1 - acc, v) * (y0 - y1);
      s += `<rect x="${(x0 + step * (i + 0.5) - bw / 2).toFixed(1)}" y="${(y0 - acc * (y0 - y1) - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${se.color}" stroke="${C.stroke}" stroke-width="1"/>`;
      acc += v;
    });
    const rows = o.series.map(se => (nz(se.values[i]) ? null : `${se.name}: ${pct(se.values[i])}`));
    if (rows.some(Boolean)) s += hitRect(x0 + step * i, y1, step, y0 - y1, tipText([o.titles ? o.titles[i] : o.labels[i], ...rows]), 'tabindex="0" role="img"');
  });
  s += '<g class="ax" text-anchor="middle">';
  o.labels.forEach((t, i) => { if (i % every === 0) s += `<text x="${(x0 + step * (i + 0.5)).toFixed(1)}" y="${H - 10}">${esc(t)}</text>`; });
  return `${s}</g></svg>`;
}

function bubbleSvg(items, W = 380, H = 260) {
  const total = items.reduce((t, i) => t + Math.max(i.v, 0), 0) || 1;
  const rs = items.map(i => Math.max(12, Math.sqrt((Math.max(i.v, 0) / total) * 0.3 * W * H / Math.PI)));
  const placed = [];
  rs.forEach((r, i) => {
    if (!i) { placed.push({ x: r + 6, y: H / 2, r }); return; }
    let best = null;
    for (let a = 0, rad = 0; rad < Math.max(W, H) && !best; a += 0.33, rad += 1.1) {
      const x = W * 0.6 + rad * Math.cos(a) * 1.3;
      const y = H / 2 + rad * Math.sin(a);
      if (x - r < 2 || x + r > W - 2 || y - r < 2 || y + r > H - 2) continue;
      if (placed.every(q => Math.hypot(q.x - x, q.y - y) >= q.r + r + 3)) best = { x, y, r };
    }
    placed.push(best || { x: W - r - 2, y: H - r - 2, r });
  });
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share by query intent">`;
  placed.forEach((q, i) => {
    const it = items[i];
    s += `<g class="bb" data-i="${i}" tabindex="0" role="button"><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${q.r.toFixed(1)}" fill="${PALETTE[i % PALETTE.length]}" stroke="${C.stroke}" stroke-width="2.5"><title>${esc(it.name)}: ${esc(it.label)}</title></circle>`;
    // Names are in the legend beside the chart; a bubble carries only its share, at 11 px or more once scaled.
    if (q.r > 38) s += `<text x="${q.x.toFixed(1)}" y="${(q.y + 5.5).toFixed(1)}" text-anchor="middle" class="bb-v" style="fill:${inkOn(PALETTE[i % PALETTE.length])}">${esc(it.share)}</text>`;
    else if (q.r > 18) s += `<text x="${q.x.toFixed(1)}" y="${(q.y + 5).toFixed(1)}" text-anchor="middle" class="bb-l" style="fill:${inkOn(PALETTE[i % PALETTE.length])}">${esc(it.share)}</text>`;
    s += '</g>';
  });
  return `${s}</svg>`;
}

// ---------- Chart Builder tab (phase 1, 2026-12-03)
// Port of the prototype "Chart Builder · Stokke · DEPT Signature" (apps/chart-builder-checkr-dept-signature/app.js,
// Looker dashboard 79) in this app's look. The tab is independent of the Pacing filters: its own data level, media channel,
// dates, time grain, dimensions, measures, filters and conversion. State: this.cb = { layout, charts: [chart] }, so saved
// views (phase 2) and a second chart (phase 3) plug in later. Every query keeps one data level (granularity), so grains
// never mix, and every ratio is a LookML measure computed by Looker from the summed totals of each row.
const CBX_NONE = '__none__';
const CBX_GRAINS = ['AdGroup', 'Keyword', 'Search Term'];
const CBX_ALL = CBX_GRAINS;
const CBX_ADGROUP = ['AdGroup'];
const CBX_KW_ST = ['Keyword', 'Search Term'];
const CBX_ST = ['Search Term'];
// Media channel values per data level (Keyword / Search Term rows are Paid Search only).
const CBX_MEDIA = { AdGroup: ['Paid Search', 'Paid Social', 'Programmatic'], Keyword: ['Paid Search'], 'Search Term': ['Paid Search'] };
// Dimensions, with the data levels at which each returns data (the prototype's curated allowlist). Labels follow this app.
const CBX_DIMS = [
  { key: 'date', l: 'Date', date: true, g: CBX_ALL, tf: { day: 'date_date', week: 'date_week', month: 'date_month' } },
  { key: 'media_channel', l: 'Media Channel', field: 'media_channel', g: CBX_ALL },
  { key: 'publisher', l: 'Publisher', field: 'publisher', g: CBX_ALL },
  { key: 'channel', l: 'Campaign type', field: 'channel', g: CBX_ALL },
  { key: 'account', l: 'Account', field: 'account', g: CBX_ALL },
  { key: 'campaign', l: 'Campaign', field: 'campaign', g: CBX_ALL },
  { key: 'ad_group', l: 'Ad Group', field: 'ad_group', g: CBX_ALL },
  { key: 'brand_non_brand', l: 'Brand / Non-Brand', field: 'brand_non_brand', g: CBX_ALL },
  { key: 'device_group', l: 'Device', field: 'device_group', g: CBX_ALL },
  { key: 'keyword', l: 'Keyword', field: 'keyword', g: CBX_KW_ST },
  { key: 'match_type_label', l: 'Match Type', field: 'match_type_label', g: CBX_KW_ST },
  { key: 'search_term', l: 'Search Term', field: 'search_term', g: CBX_ST },
  { key: 'query_intent', l: 'Query Intent', field: 'query_intent', g: CBX_ST },
];
// Measures: `pk` is the METRICS key, so labels and number formats are the app's own (rateF for CTR and conversion rate).
// Conversion measures use the _filtered LookML measures with conversion_key_filter, like every other tab. Impression share
// and lost IS are the same LookML measures Campaign Deep Dive reads (coverage_*), and CPM is 1000 × cost / impressions in
// LookML, the same formula as the app's, so the numbers match the other tabs. Revenue and ROAS follow SHOW_REVENUE.
const CBX_MEASURES = [
  { key: 'impressions', pk: 'imps', field: 'total_impressions', additive: true, g: CBX_ALL },
  { key: 'clicks', pk: 'clicks', field: 'total_clicks', additive: true, g: CBX_ALL },
  { key: 'cost', pk: 'spend', field: 'total_cost', additive: true, g: CBX_ALL },
  { key: 'ctr', pk: 'ctr', field: 'ctr', g: CBX_ALL },
  { key: 'cpc', pk: 'cpc', field: 'cpc', g: CBX_ALL },
  { key: 'cpm', pk: 'cpm', field: 'cpm', g: CBX_ALL },
  { key: 'conversions', pk: 'conv', field: 'total_conversions_filtered', conversion: true, additive: true, g: CBX_ALL },
  { key: 'revenue', pk: 'rev', field: 'total_revenue_filtered', conversion: true, additive: true, value: true, g: CBX_ALL },
  { key: 'cpa', pk: 'cpa', field: 'cpa_filtered', conversion: true, g: CBX_ALL },
  { key: 'conv_rate', pk: 'cvr', field: 'conversion_rate_filtered', conversion: true, g: CBX_ALL },
  { key: 'roas', pk: 'roas', field: 'roas_filtered', conversion: true, value: true, requires: 'total_revenue_filtered', g: CBX_ALL },
  { key: 'impr_share', pk: 'is', field: 'coverage_impression_share', coverage: true, g: CBX_ADGROUP },
  { key: 'lost_rank', pk: 'rl', field: 'coverage_lost_is_rank', coverage: true, g: CBX_ADGROUP },
  { key: 'lost_budget', pk: 'bl', field: 'coverage_lost_is_budget', coverage: true, g: CBX_ADGROUP },
].filter(m => SHOW_REVENUE || !m.value);
const cbxDim = k => CBX_DIMS.find(d => d.key === k);
const cbxMeas = k => CBX_MEASURES.find(m => m.key === k);
const cbxLabel = m => METRICS[m.pk].l;
// The conversion selection splits by Publisher / Conversion type only at the ad group level (as on Campaign Deep Dive).
const cbxMeasOk = (m, grain) => m.g.includes(grain) && !(m.conversion && grain !== 'AdGroup');
// Number formats: values as on the other tabs; axis ticks without trailing zeros; the runtime's vocabulary for <app-chart>.
const cbxFmt = m => v => (nz(v) ? 'n/a' : METRICS[m.pk].f(v));
const cbxAxis = m => { const kd = METRICS[m.pk].kind; return kd === 'rate' ? rateF : kd === 'share' ? pctAxis : v => tick(METRICS[m.pk].f(v)); };
const cbxRtFmt = m => ({ spend: 'usd', rev: 'usd', cpc: 'usd2', cpm: 'usd2', cpa: 'usd2', ctr: 'percent2', cvr: 'percent2', is: 'percent1', rl: 'percent1', bl: 'percent1', roas: 'decimal2' }[m.pk] || 'int');
// Filterable fields (dimension keys) and their operators; more than CBX_MAX_VALUES distinct values falls back to contains.
const CBX_FILTERABLE = {
  publisher: ['is', 'is_not'], channel: ['is', 'is_not'], account: ['is', 'is_not'], campaign: ['is', 'is_not', 'contains'],
  ad_group: ['is', 'is_not', 'contains'], brand_non_brand: ['is', 'is_not'], device_group: ['is', 'is_not'],
  keyword: ['is', 'is_not', 'contains'], match_type_label: ['is', 'is_not'], search_term: ['is', 'is_not', 'contains'], query_intent: ['is', 'is_not'],
};
const CBX_OPS = { is: 'is', is_not: 'is not', contains: 'contains' };
const CBX_MAX_FILTERS = 5;
const CBX_MAX_VALUES = 200;
// Scorecard Period list: how far back from the last full day of data, per time grain (complete periods).
const CBX_PERIOD_SPAN = { day: 90, week: 26, month: 12 };
const CBX_TIME_GRAINS = [{ v: 'day', l: 'Day' }, { v: 'week', l: 'Week' }, { v: 'month', l: 'Month' }];
// Chart rules (the prototype's, unchanged). Chart type is the first choice; it decides the dimension / measure slots and the
// time controls. hcType = Highcharts type; stacking 'normal' = stacked; fixedDims always in the query; dimSlots selectable
// dimensions; allowDateDim = Date offered in the lists; measures min / max (maxWithBreakdown: fewer with a breakdown);
// additiveOnly = sums only (no ratios); timeGrain 'always' | 'never' | 'whenDateDim'; topN ranked by the first measure;
// otherBucket = Pie / Donut "Other" slice from a second query; categoryLimit without Top N; maxSeries = cap on series values;
// combo = first measure columns, second a line, own axes; period = Scorecard Period replaces the dates.
const CBX_RULES = {
  line: { l: 'Line', hc: 'line', fixedDims: ['date'], dimSlots: [{ l: 'Breakdown (optional, 1 series per value)', req: false }], allowDateDim: false, measures: { min: 1, max: 3, maxWithBreakdown: 1 }, timeGrain: 'always', maxSeries: 10 },
  area: { l: 'Area', hc: 'area', fixedDims: ['date'], dimSlots: [{ l: 'Breakdown (optional, 1 series per value)', req: false }], allowDateDim: false, measures: { min: 1, max: 3, maxWithBreakdown: 1 }, timeGrain: 'always', maxSeries: 10 },
  stacked_area: { l: 'Stacked area', hc: 'area', stacking: 'normal', fixedDims: ['date'], dimSlots: [{ l: 'Stack by', req: true }], allowDateDim: false, measures: { min: 1, max: 1 }, additiveOnly: true, timeGrain: 'always', maxSeries: 10 },
  bar: { l: 'Bar', hc: 'bar', fixedDims: [], dimSlots: [{ l: 'Category', req: true }, { l: 'Group by (optional)', req: false }], allowDateDim: false, measures: { min: 1, max: 3 }, timeGrain: 'never', topN: { options: [10, 25], def: 10 }, maxSeries: 10 },
  stacked_bar: { l: 'Stacked bar', hc: 'bar', stacking: 'normal', fixedDims: [], dimSlots: [{ l: 'Category', req: true }, { l: 'Stack by', req: true }], allowDateDim: false, measures: { min: 1, max: 1 }, additiveOnly: true, timeGrain: 'never', topN: { options: [10, 25], def: 10 }, maxSeries: 10 },
  combo: { l: 'Combo', hc: 'column', combo: true, fixedDims: [], dimSlots: [{ l: 'X axis (Date or a category)', req: true }], allowDateDim: true, measures: { min: 2, max: 2, labels: ['Columns', 'Line'] }, timeGrain: 'whenDateDim', categoryLimit: 25 },
  column: { l: 'Column', hc: 'column', fixedDims: [], dimSlots: [{ l: 'Category', req: true }, { l: 'Group by (optional)', req: false }], allowDateDim: false, measures: { min: 1, max: 3 }, timeGrain: 'never', topN: { options: [10, 25], def: 10 }, maxSeries: 10 },
  stacked_column: { l: 'Stacked column', hc: 'column', stacking: 'normal', fixedDims: [], dimSlots: [{ l: 'Category', req: true }, { l: 'Stack by', req: true }], allowDateDim: false, measures: { min: 1, max: 1 }, additiveOnly: true, timeGrain: 'never', topN: { options: [10, 25], def: 10 }, maxSeries: 10 },
  scatter: { l: 'Scatter', fixedDims: [], dimSlots: [{ l: 'Category (1 point per value)', req: true }], allowDateDim: false, measures: { min: 2, max: 2, labels: ['X axis', 'Y axis'] }, timeGrain: 'never' },
  pie: { l: 'Pie', hc: 'pie', fixedDims: [], dimSlots: [{ l: 'Category (1 slice per value)', req: true }], allowDateDim: false, measures: { min: 1, max: 1 }, additiveOnly: true, timeGrain: 'never', topN: { options: [5, 10], def: 5 }, otherBucket: true },
  donut: { l: 'Donut', hc: 'pie', donut: true, fixedDims: [], dimSlots: [{ l: 'Category (1 slice per value)', req: true }], allowDateDim: false, measures: { min: 1, max: 1 }, additiveOnly: true, timeGrain: 'never', topN: { options: [5, 10], def: 5 }, otherBucket: true },
  scorecard: { l: 'Scorecard', fixedDims: [], dimSlots: [], allowDateDim: false, measures: { min: 1, max: 1 }, timeGrain: 'always', period: true },
  table: { l: 'Table', fixedDims: [], dimSlots: [{ l: 'Dimension 1', req: false }, { l: 'Dimension 2', req: false }], allowDateDim: true, measures: { min: 1, max: 5 }, timeGrain: 'whenDateDim' },
};
const CBX_DASH = ['Solid', 'ShortDash', 'ShortDot'];
// Dates as YYYY-MM-DD strings in UTC (portable into a saved view).
const cbxD = s => new Date(`${s}T00:00:00Z`);
const cbxAdd = (s, n) => iso(cbxD(s).getTime() + n * DAY);
const cbxMonday = s => cbxAdd(s, -((cbxD(s).getUTCDay() + 6) % 7));
const cbxMonthStart = s => `${s.slice(0, 7)}-01`;
const cbxMonthEnd = s => { const d = cbxD(cbxMonthStart(s)); return iso(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)); };
const cbxPrevMonth = s => { const d = cbxD(cbxMonthStart(s)); return iso(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1)); };
const cbxDay = s => labY(parse(s));
const cbxShort = s => lab(parse(s));
// Scorecard periods, newest first, back from the last full day `yest`: complete days / weeks (Mon–Sun) / months, plus the
// current unfinished week or month on top, labelled "(to date)" and capped at `yest`.
const cbxPeriodsBack = (grain, yest) => {
  const out = [];
  let complete = 0;
  const push = (from, to, label) => { const done = to <= yest; if (done) complete += 1; out.push({ key: from, from, to: done ? to : yest, complete: done, label: done ? label : `${label} (to date)` }); };
  if (grain === 'day') for (let d = yest; complete < CBX_PERIOD_SPAN.day; d = cbxAdd(d, -1)) push(d, d, cbxDay(d));
  else if (grain === 'week') for (let w = cbxMonday(yest); complete < CBX_PERIOD_SPAN.week; w = cbxAdd(w, -7)) { const to = cbxAdd(w, 6); push(w, to, `${cbxShort(w)} – ${cbxShort(to)}, ${to.slice(0, 4)}`); }
  else for (let m = cbxMonthStart(yest); complete < CBX_PERIOD_SPAN.month; m = cbxPrevMonth(m)) push(m, cbxMonthEnd(m), `${MONTHS[cbxD(m).getUTCMonth()]} ${m.slice(0, 4)}`);
  return out;
};
// First / last day of the period a date value stands for (day / week / month).
const cbxBounds = (grain, v) => {
  if (v == null || v === '') return null;
  const s = String(v);
  if (grain === 'month') { const from = `${s.slice(0, 7)}-01`; return { from, to: cbxMonthEnd(from) }; }
  if (grain === 'week') return { from: s.slice(0, 10), to: cbxAdd(s.slice(0, 10), 6) };
  return { from: s.slice(0, 10), to: s.slice(0, 10) };
};
// A date value as text: "Nov 3" (day, week) or "Nov 2026" (month); `long` adds the year to days and weeks.
const cbxDateText = (grain, v, long = false) => {
  const s = String(v ?? '');
  if (!/^\d{4}-\d{2}/.test(s)) return s;
  if (grain === 'month') return `${MONTHS[cbxD(`${s.slice(0, 7)}-01`).getUTCMonth()]} ${s.slice(0, 4)}`;
  return long ? cbxDay(s.slice(0, 10)) : cbxShort(s.slice(0, 10));
};
// Looker string filters treat , % _ " as special: escape with ^ (and a leading - which means NOT).
const cbxEsc = s => String(s).replace(/\^/g, '^^').replace(/([,%_"])/g, '^$1').replace(/^-/, '^-');
const cbxList = vals => vals.map(v => (v == null ? 'NULL' : cbxEsc(v))).join(',');
// Looker filter expression for one filter row (null when the row is incomplete).
const cbxFilterExpr = r => {
  if (r.op === 'contains') { const t = (r.text || '').trim(); return t ? `%${cbxEsc(t).replace(/^\^-/, '-')}%` : null; }
  if (!r.values.length) return null;
  if (r.op === 'is') return cbxList(r.values);
  return r.values.map(v => `-${v == null ? 'NULL' : cbxEsc(v)}`).join(',');
};
const cbxMerge = (a, b) => {
  const out = { ...a };
  Object.entries(b || {}).forEach(([k, v]) => { out[k] = v && typeof v === 'object' && !Array.isArray(v) && a?.[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? cbxMerge(a[k], v) : v; });
  return out;
};

// Chart Builder saved views (context data of the extension; shared by everyone who uses the dashboard).
const CBX_LAYOUTS = ['stacked', 'side'];
const CBX_MAX_CHARTS = 2;
const CBX_SIDE_MIN = 1100; // narrower than this, Side by side falls back to stacked
const CBX_CLEARED = 'Some settings in this view were not available and were cleared.';
const CBX_DUP = new Error('duplicate view name');
const cbxNewId = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`);
const cbxSameName = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
const cbxWhen = v => { const d = new Date(v); return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
const errText = e => String((e && e.message) || e || 'unknown error').replace(/[.\s]+$/, '');

export class ReportingSuiteStokkeApp extends DataApp {
  static properties = {
    tab: { type: String },
    applied: { type: Object },
    pending: { type: Object },
    opts: { type: Object },
    xf: { type: Array },
    xfOn: { type: Object },
    vc: { type: Object },
    d: { type: Object },
    meta: { type: Object },
    menu: { type: Object },
    modal: { type: Object },
    busy: { type: Number },
    boot: { type: String },
    so: { type: Object },
    sg: { type: Object },
    dark: { type: Boolean },
    fx: { type: Object },
    xp: { type: Object },
    chat: { type: Array },
    cpick: { type: Object },
    convpick: { type: Object },
    cb: { type: Object },
    cbd: { type: Array },
    cbxOpen: { type: Object },
    cbv: { type: Object },
    bsheet: { type: Object },
    cbxNarrow: { type: Boolean },
    chatBusy: { type: Boolean },
    draft: { type: String },
    agentName: { type: String },
  };

  // Set by the Looker extension build: { getCoreSDK, whenSdkReady, vegaEmbed, expressionInterpreter }.
  // A Data App tile can only run queries, so without these the Ask the data tab shows a note instead of the chat.
  static askHooks = null;

  constructor() {
    super();
    this.lookerModel = 'stokke_pacing';
    this.explore = EXPLORE;
    this.tab = 'track';
    try { const t = new URLSearchParams(window.location.search).get('tab'); if (['track', 'problem', 'why', 'build', ...(SHOW_ASK ? ['ask'] : [])].includes(t)) this.tab = t; } catch (e) { /* the tab stays on the first one */ }
    this.applied = null;
    this.pending = null;
    this.opts = { accounts: [], channels: [], campaigns: [], campTrunc: false, types: [], actKeys: [], pubs: [], mcPubs: {} };
    this.convDef = []; // the default conversion (shared CONVERSIONS block), set once at boot
    this.convVol = new Map(); // conversions per type in the period, for the counts in the Conversion picker
    this.xf = [];
    this.xfOn = { xplr: false }; // the explorer has its own bar filter, so cross-filters do not reach it
    this.vc = {
      dtrend: { a: 'spend', b: 'cpa', grain: 'Day', cmp: 'global' },
      dag: { m: 'spend' }, dkw: { dim: 'keyword', m: 'spend' }, dst: { dim: 'term', m: 'spend' }, dint: { m: 'spend' }, dmt: { m: 'spend' },
      ddev: { m: 'spend' }, dcov: { m: 'is' },
      all: {},
    };
    this.d = {};
    this.meta = { dataMin: 0, dataEnd: 0, first: 0 };
    this.menu = null;
    this.modal = null;
    this.busy = 0;
    this.boot = 'loading';
    this.qc = new Map();
    this.tok = 0;
    this.win = null;
    this._winTok = 0; // the refresh whose window this.win belongs to
    // Dashboard owner settings. Kept in memory while the app is open, like the Story.
    this.so = { kpi: 'conv', target: null };
    // Budget sheet rows (loadBudgetSheet): { status: 'loading' | 'ok' | 'error', rows, skipped, err }.
    this.bsheet = null;
    // Segment settings (position null follows the default of the client), the Metric Set, and the metric whose breakdown is open.
    this.dark = false; // light unless the link says ?theme=dark
    try { this.dark = new URLSearchParams(window.location.search).get('theme') === 'dark'; } catch (e) { /* stays light */ }
    // sel: the open metric detail, { k: metric, seg: segment name, or null from a Pacing snapshot card }; by: its Breakdown by.
    this.sg = { position: null, delimiter: '_', sel: null, by: 'campaign', metricSet: 'core' };
    // Data keys being reloaded: their last data stays on screen, marked as updating, until the new data arrives.
    this.pend = new Set();
    // Loading state: data keys loading for a tab that had no data (key -> ensureTab run), and the refresh in flight
    // before it calls ensureTab. Only the loader card reads them.
    this.ldPend = new Map();
    this.ldWin = 0;
    this.colW = {}; // column widths set by dragging a header edge, keyed tile:column
    // Tab 3: the focus chip (a segment or one campaign) and the dimension explorer.
    this.fx = null;
    this.xp = { dim: 'ad_group', m: 'cpa', m2: 'spend', grain: 'Day', pick: null };
    this.cpick = null; // the open Campaign picker: { q: search text, draft: campaigns ticked but not applied }
    this.convpick = null; // the open Conversion picker: { q: search text, draft: options ticked but not applied }
    // Chart Builder: { layout, charts: [chart] } once the tab opens (cbxEnsure); cbd = per-chart data; cbxOpen = open filter.
    this.cb = null;
    this.cbd = [];
    this.cbxOpen = null;
    // Saved views: avail null (not checked yet) / true / false; openId + base = the open view and its saved settings (JSON).
    this.cbv = { avail: null, views: [], loading: false, openId: null, openName: '', base: '', mode: null, name: '', replaceId: null, busy: false, err: '', info: '', list: false, menu: false, q: '' };
    this.cbxNarrow = false; // window under CBX_SIDE_MIN px: Side by side shows stacked
    this.chat = [];
    this.chatBusy = false;
    this.draft = '';
    this.conversationId = null;
    this.agentName = AGENT_NAME;
    this.agentNameRead = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this._key = e => { if (e.key === 'Escape') { this.menu = null; this.modal = null; this.cpick = null; this.convpick = null; this.cbxOpen = null; if (this.cbv.list || this.cbv.menu) this.cbxv({ list: false, menu: false }); } };
    this._click = e => {
      if (this.menu && !e.target.closest('.ss-menu')) this.menu = null;
      if (this.cpick && !e.target.closest('.ss-mcs:not(.ss-cpk)')) this.cpick = null;
      if (this.convpick && !e.target.closest('.ss-cpk')) this.convpick = null;
      if (this.cbxOpen && !e.target.closest('.ss-cbxf')) this.cbxOpen = null;
      if ((this.cbv.list || this.cbv.menu) && !e.target.closest('.ss-cbxvwrap')) this.cbxv({ list: false, menu: false });
      this.querySelectorAll('.ss-dd.open').forEach(d => { if (!d.contains(e.target)) this.ddClose(d); });
    };
    // Dropdown handlers (see dd): one set for every dropdown, the dropdown found from the event target.
    const ddOf = el => el.closest('.ss-dd');
    this._ddBtnClick = e => { const root = ddOf(e.currentTarget); if (root.classList.contains('open')) this.ddClose(root); else this.ddOpen(root); };
    this._ddDown = e => e.preventDefault(); // keep the focus on the button while the mouse picks
    this._ddListClick = e => { const li = e.target.closest('li[role="option"]'); if (li) this.ddPick(ddOf(li), +li.dataset.i); };
    this._ddMove = e => { const li = e.target.closest('li[role="option"]'); const root = li && ddOf(li); if (root && this.ddEnabled(li) && root._act !== +li.dataset.i) { const y = root.querySelector('.ss-dd-pop').scrollTop; this.ddSetAct(root, +li.dataset.i); root.querySelector('.ss-dd-pop').scrollTop = y; } };
    this._ddOut = e => { const root = e.currentTarget; if (!root.contains(e.relatedTarget)) this.ddClose(root); };
    this._ddKey = e => {
      const root = ddOf(e.currentTarget);
      const open = root.classList.contains('open');
      const items = this.ddItems(root);
      const act = root._act ?? -1;
      const k = e.key;
      if (k === 'Tab') { this.ddClose(root); return; }
      if (!open) {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(k)) { e.preventDefault(); this.ddOpen(root); return; }
      } else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); this.ddClose(root, true); return; }
      else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); this.ddSetAct(root, this.ddStep(root, act, k === 'ArrowDown' ? 1 : -1)); return; }
      else if (k === 'Home' || k === 'End') { e.preventDefault(); this.ddSetAct(root, this.ddStep(root, k === 'Home' ? -1 : items.length, k === 'Home' ? 1 : -1)); return; }
      else if (k === 'Enter' || (k === ' ' && !root._ta)) { e.preventDefault(); this.ddPick(root, act); return; }
      // Type-ahead: letters typed within 0.7 s add up; a single letter steps through the options that start with it.
      if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        clearTimeout(root._taT);
        root._ta = (root._ta || '') + k.toLowerCase();
        root._taT = setTimeout(() => { root._ta = ''; }, 700);
        if (!open) this.ddOpen(root);
        const q = root._ta;
        const start = q.length === 1 ? (root._act ?? -1) + 1 : Math.max(0, root._act ?? 0);
        const n = items.length;
        for (let s = 0; s < n; s += 1) {
          const i = (start + s) % n;
          if (this.ddEnabled(items[i]) && items[i].textContent.trim().toLowerCase().startsWith(q)) { this.ddSetAct(root, i); break; }
        }
      }
    };
    window.addEventListener('keydown', this._key);
    window.addEventListener('click', this._click);
    this._ro = new ResizeObserver(() => { cancelAnimationFrame(this._raf); this._raf = requestAnimationFrame(() => this.drawCharts()); });
    this._ro.observe(this);
    // One floating (i) tooltip for the whole app (see tipShow), shown on hover and on keyboard focus.
    // A truncated name (campaign, ad group, keyword, search term, segment) shows its full text in the same tip, on hover
    // and on keyboard focus of its row, so names that look the same once cut stay distinguishable (John 8).
    const TRUNC = 'td.name, td.ex, .ss-hname .t, .ss-dleg .n, .ss-celldrill .ss-sub';
    const cut = n => n && n.scrollWidth > n.clientWidth + 1;
    const showFull = n => { if (n.hasAttribute('title')) n.removeAttribute('title'); this.tipShow(n, n.textContent.trim()); };
    this._tipOver = e => {
      const a = e.target.closest?.('.ss-info, .ss-convinfo, .ss-lowv');
      if (a && this.contains(a)) { this._tipPt = null; this.tipShow(a); return; }
      const h = e.target.closest?.('svg [data-tip]');
      if (h && this.contains(h)) {
        // Chart targets: next to the mouse pointer, or next to the point when focused with the keyboard.
        this._tipPt = e.type === 'mouseover' ? { x: e.clientX, y: e.clientY } : this.tipPointOf(h);
        this.tipShow(h);
        return;
      }
      this._tipPt = null;
      const n = e.target.closest?.(TRUNC) || (e.type === 'focusin' && e.target.matches?.('tr.hit') ? e.target.querySelector('td.name') : null);
      if (n && this.contains(n) && cut(n)) showFull(n);
    };
    this._tipOut = e => {
      const a = this._tipAnchor;
      if (a && (e.target === a || a.contains(e.target) || e.target.contains?.(a)) && !a.contains(e.relatedTarget)) this.tipHide();
    };
    this._tipMove = () => { if (this._tipAnchor) { if (this._tipPt && this._tipPt.focus) this._tipPt = this.tipPointOf(this._tipAnchor); this.tipPlace(); } };
    // The chart tooltip follows the pointer while it moves over the same target.
    this._tipMouse = e => { if (this._tipPt && !this._tipPt.focus && this._tipAnchor && e.target === this._tipAnchor) { this._tipPt = { x: e.clientX, y: e.clientY }; this.tipPlace(); } };
    this.addEventListener('mousemove', this._tipMouse);
    this._tipEsc = e => { if (e.key === 'Escape') this.tipHide(); };
    // A click or tap on an (i) shows its tooltip and does nothing else. Inside a <label> the click used to reach the
    // select, which took the focus, and the focus change hid the tooltip at once.
    // Captured and stopped, so a tag or icon inside a clickable row, card or cell does not also open it.
    this._tipClick = e => { const a = e.target.closest?.('.ss-info, .ss-convinfo, .ss-lowv'); if (!a || !this.contains(a)) return; e.preventDefault(); e.stopPropagation(); a.focus?.(); this.tipShow(a); };
    this.addEventListener('click', this._tipClick, true);
    this.addEventListener('mouseover', this._tipOver);
    this.addEventListener('mouseout', this._tipOut);
    this.addEventListener('focusin', this._tipOver);
    this.addEventListener('focusout', this._tipOut);
    window.addEventListener('keydown', this._tipEsc);
    window.addEventListener('scroll', this._tipMove, true);
    window.addEventListener('resize', this._tipMove);
  }

  disconnectedCallback() {
    if (this._cbxMq) this._cbxMq.removeEventListener('change', this._cbxMqFn);
    window.removeEventListener('keydown', this._key);
    window.removeEventListener('click', this._click);
    this._ro?.disconnect();
    this.removeEventListener('mouseover', this._tipOver);
    this.removeEventListener('mousemove', this._tipMouse);
    this.removeEventListener('mouseout', this._tipOut);
    this.removeEventListener('focusin', this._tipOver);
    this.removeEventListener('focusout', this._tipOut);
    this.removeEventListener('click', this._tipClick, true);
    window.removeEventListener('keydown', this._tipEsc);
    window.removeEventListener('scroll', this._tipMove, true);
    window.removeEventListener('resize', this._tipMove);
    this.ldStop();
    super.disconnectedCallback();
  }

  // ---------- data access
  q(fields, filters, sorts = [], limit = '500', expr = '') {
    const key = JSON.stringify(expr ? [fields, filters, sorts, limit, expr] : [fields, filters, sorts, limit]);
    if (!this.qc.has(key)) {
      const p = this.runQuery({ explore: EXPLORE, fields, sorts, limit, filters, ...(expr ? { filter_expression: expr } : {}) }).catch(e => { this.qc.delete(key); throw e; });
      this.qc.set(key, p);
    }
    return this.qc.get(key);
  }

  // A metric query. With SHOW_REVENUE, each row also gets __rSpend and __rConv: spend and conversions of the publishers
  // that report revenue in the current window (this.revPubs), from a second query on the same dimensions, so ROAS and
  // value per conversion never divide by spend or conversions of publishers without revenue. Without it: this.q.
  async qm(fields, filters, sorts = [], limit = '500', expr = '') {
    const rows = await this.q(fields, filters, sorts, limit, expr);
    if (!SHOW_REVENUE || !this.revPubs) return rows;
    const pf = f('publisher');
    const isMeasure = x => this.metricFields.includes(x) || /\.total_|\.coverage_|\.click_share$/.test(x);
    const dims = fields.filter(x => !isMeasure(x));
    // Publishers already in the filters (a cross-filter or a breakdown) are intersected with the revenue publishers.
    const had = filters[pf] ? String(filters[pf]).split(/(?<!\^),/).map(x => x.replace(/\^(.)/g, '$1')) : null;
    const pubs = this.revPubs.filter(p => !had || had.includes(p));
    const sf = this.fieldOf('spend');
    const cf = this.fieldOf('conv');
    const sub = pubs.length ? await this.q([...dims, sf, cf], { ...filters, [pf]: pubs.map(lookerValue).join(',') }, [], '5000', expr) : [];
    const keyOf = r => JSON.stringify(dims.map(x => r[x] ?? null));
    const by = new Map(sub.map(r => [keyOf(r), r]));
    return rows.map(r => { const x = by.get(keyOf(r)); return { ...r, __rSpend: x ? num(x[sf]) || 0 : 0, __rConv: x ? num(x[cf]) || 0 : 0 }; });
  }

  // Account, Campaign type and Campaign are offered, and applied, only on Campaign Deep Dive and Ask the data.
  // A value set there must never narrow the Overview or Strategic without being seen.
  get scopeHidden() { return this.tab === 'track' || this.tab === 'problem'; }

  get hasSel() { return !!(this.applied && this.applied.conv); }

  // The conversion selection, checked against the listed types (shared CONVERSIONS block): old values such as "@leads"
  // fall back to the default.
  convSel(c = this.applied && this.applied.conv) { return convSelOf(c, this.opts.types || [], this.convDef || []); }
  // The selection in words, for sentences ("Conversions vs previous", "No conversions"): the type's name when one is selected.
  convLabel(c) { return convWord(this.convSel(c)); }
  // The closed picker: the type's name for one, "N selected" for several.
  convSummary(c) { const l = this.convSel(c); return l.length === 1 ? l[0] : `${l.length} selected`; }
  // The exact "Publisher / Conversion_Type" pairs of the selected types, each pair once.
  convKeysOf(c) { return convPairs(this.convSel(c), this.opts.types || []); }
  // Publishers, for texts: every publisher in the data.
  pubsText() { const l = this.opts.pubs || []; return l.length ? l.join(', ') : 'every publisher in the data'; }
  // Conversions per listed type in a window (total_conversions_measure ignores conversion_key_filter).
  async convVolIn(g) {
    const tf = f('conversion_type');
    const mf = f('total_conversions_measure');
    const rows = await this.q([f('publisher'), tf, mf], this.filtersFor(null, { g }), [`${mf} desc`], '2000');
    return convVolByType(rows, tf, mf);
  }
  // The counts of the Conversion picker follow the period (as Campaign Deep Dive's loadConvVol).
  async loadPickVol(tok) {
    try {
      const vol = await this.convVolIn([this.win.s, this.win.e]);
      if (tok === this.tok) { this.convVol = vol; this.requestUpdate(); }
    } catch (e) { /* the counts stay as they were */ }
  }

  fieldOf(k) {
    const g = GOV[k];
    if (this.hasSel && g.length > 1) return g[1] ? f(g[1]) : null;
    return f(g[0]);
  }

  get metricFields() { return METRIC_KEYS.map(k => this.fieldOf(k)).filter(Boolean); }

  // A result row as governed metrics. Sums default to 0; ratios stay null when the model returns null.
  rowM(r) {
    const o = {};
    METRIC_KEYS.forEach(k => {
      const fl = this.fieldOf(k);
      const v = fl ? num(r[fl]) : null;
      o[k] = SUMS.includes(k) ? v || 0 : v;
    });
    if (this.hasSel) o.aov = o.conv > 0 ? o.rev / o.conv : null;
    // Spend and conversions of the publishers that report revenue (see qm); the whole spend and conversions otherwise.
    o.rSpend = '__rSpend' in r ? r.__rSpend : o.spend;
    o.rConv = '__rConv' in r ? r.__rConv : o.conv;
    if ('__rSpend' in r) { o.roas = o.rev > 0 ? div(o.rev, o.rSpend) : null; o.aov = o.rev > 0 ? div(o.rev, o.rConv) : null; }
    if (!(o.rev > 0)) { o.roas = null; o.aov = null; } // no revenue tracked: n/a
    o.cpm = o.imps > 0 ? (1000 * o.spend) / o.imps : null; // ratio of the summed totals, as in the segment rows
    const vf = f('total_view_through_conversions');
    if (vf in r) o.vtc = num(r[vf]) || 0; // only queries that ask for it (the Pacing snapshot)
    return o;
  }

  // Scope for one tile. `xf` is only applied when the tile has cross-filter switched on.
  filtersFor(tile, { g, gran = GRAN, extra = {}, skip = [] } = {}) {
    const st = this.applied;
    const fl = { ...(this.dashboardFilters || {}) };
    if (gran) fl[f('granularity')] = gran;
    // Belt and braces: the explore already restricts to Stokke in SQL.
    if (st.client && !skip.includes('client')) fl[f('client')] = lookerValue(st.client);
    // The Overview and Strategic hide Account, Campaign type and Campaign, so a value set on another tab must not narrow them unseen.
    const hidden = this.scopeHidden;
    if (st.account && !hidden && !skip.includes('account')) fl[f('account')] = lookerValue(st.account);
    if (st.channel && !hidden && !skip.includes('channel')) fl[f('channel')] = lookerValue(st.channel);
    const picked = campList(st.campaign);
    if (picked.length && !hidden && !skip.includes('campaign')) fl[f('campaign')] = picked.map(lookerValue).join(',');
    if (this.fx && tile && FOCUS_TILES.includes(tile)) {
      const list = this.fx.type === 'segment' ? this.fx.campaigns : [this.fx.name];
      const inSel = new Set(picked);
      const camps = picked.length ? list.filter(c => inSel.has(c)) : list;
      fl[f('campaign')] = camps.length ? camps.map(lookerValue).join(',') : lookerValue('(no campaign in focus matches the Campaign filter)');
    }
    // Selected conversion goes through the conversion_type_filter filter field, which drives
    // the _filtered measures (they keep total_cost unfiltered while scoping conversions and
    // revenue). The Conversational Analytics agent reaches the same numbers the other way,
    // by filtering conversion_type to "Static Metrics,<type>". The two are equivalent and
    // verified to agree: if either side changes, change the other or the tabs and the chat
    // will quietly disagree.
    // The selected types are sent as all their exact pairs (shared CONVERSIONS block); an empty selection never falls back
    // to every conversion. Several types are added together.
    if (st.conv) fl[f('conversion_key_filter')] = convFilter(this.convKeysOf(st.conv));
    if (tile && this.xfOn[tile] !== false) this.xf.forEach(x => { fl[DIM_FIELD[x.field]] = lookerValue(x.value); });
    if (g) fl[f('date_date')] = range(g[0], g[1]);
    Object.entries(extra).forEach(([k, v]) => { fl[k] = v; });
    return fl;
  }

  async totalsM(tile, g, extra = []) {
    const rows = await this.qm([...this.metricFields, ...extra], this.filtersFor(tile, { g }), [], '1');
    return rows.length ? this.rowM(rows[0]) : null;
  }

  async bucketsM(tile, g, grain, extra = []) {
    const gf = GRAIN_FIELD[grain];
    const rows = await this.qm([gf, ...this.metricFields, ...extra], this.filtersFor(tile, { g }), [`${gf} asc`], '1000');
    return new Map(rows.map(r => [String(r[gf]), this.rowM(r)]));
  }

  dailyM(tile, g, extra = []) { return this.bucketsM(tile, g, 'Day', extra); }

  // ---------- windows
  presets(end) {
    const dow = new Date(end).getUTCDay();
    const lwEnd = dow === 0 ? end : end - dow * DAY;
    const d = new Date(end);
    return {
      l7: { label: 'Last 7 days', s: end - 6 * DAY, e: end },
      l14: { label: 'Last 14 days', s: end - 13 * DAY, e: end },
      l28: { label: 'Last 28 days', s: end - 27 * DAY, e: end },
      l30: { label: 'Last 30 days', s: end - 29 * DAY, e: end },
      l90: { label: 'Last 90 days', s: end - 89 * DAY, e: end },
      lw: { label: 'Last complete week', s: lwEnd - 6 * DAY, e: lwEnd },
      mtd: { label: 'Month to date', s: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1), e: end },
      qtd: { label: 'Quarter to date', s: Date.UTC(d.getUTCFullYear(), Math.floor(d.getUTCMonth() / 3) * 3, 1), e: end },
      ytd: { label: 'Year to date', s: Date.UTC(d.getUTCFullYear(), 0, 1), e: end },
      // The calendar month before the month of the latest data.
      lm: { label: 'Last month', s: Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1), e: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 0) },
    };
  }

  // The six pacing cards follow the period and the comparison window of the Strategic header.
  pacingWin() {
    const w = this.win;
    return { a: [w.s, w.e], b: w.cmp.g || null };
  }

  computeWindow() {
    const st = this.applied;
    const days = Math.round((st.e - st.s) / DAY) + 1;
    const first = this.meta.first || this.meta.dataMin;
    const w = { s: st.s, e: st.e, days, cmp: { g: null, ok: true, why: '' } };
    if (st.compare === 'prev') {
      const g = [st.s - days * DAY, st.s - DAY];
      w.cmp = g[0] >= first ? { g, ok: true } : { g: null, ok: false, why: `Requires ${days} days of history before the selected range` };
    } else if (st.compare === 'yoy') {
      const g = [st.s - 364 * DAY, st.e - 364 * DAY];
      w.cmp = g[0] >= first ? { g, ok: true } : { g: null, ok: false, why: 'Requires a full year of history for this selection' };
    }
    return w;
  }

  compareAvail(st) {
    const days = Math.round((st.e - st.s) / DAY) + 1;
    const first = this.meta.first || this.meta.dataMin;
    return {
      prev: st.s - days * DAY >= first ? null : `Requires ${days} days of history before the selected range`,
      yoy: st.s - 364 * DAY >= first ? null : 'Requires a full year of history for this selection',
    };
  }

  // ---------- lifecycle
  async firstUpdated() {
    try {
      const gf = { [f('granularity')]: GRAN };
      const [lo, hi] = await Promise.all([
        this.q([f('date_date')], gf, [`${f('date_date')} asc`], '1'),
        this.q([f('date_date')], gf, [`${f('date_date')} desc`], '1'),
      ]);
      const dataMin = parse(lo[0][f('date_date')]);
      // The source can hold a partial current day. Cap the latest date at the last complete day (yesterday, local
      // calendar), so every tab, KPI, pacing figure and trend excludes today's partial data.
      const now = new Date();
      const yesterday = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - DAY;
      const dataEnd = Math.min(parse(hi[0][f('date_date')]), yesterday);
      // The explore is Stokke-only (sql_always_where), so there is no client to choose.
      this.meta = { dataMin, dataEnd, first: dataMin, defaultClient: DEFAULT_CLIENT };
      this.loadBudgetSheet();
      const p = this.presets(dataEnd).l28;
      this.applied = { range: 'l28', s: p.s, e: p.e, compare: 'prev', client: DEFAULT_CLIENT, account: '', channel: '', campaign: [], conv: [] };
      this.pending = structuredClone(this.applied);
      this.boot = 'ready';
      await this.loadOptions();
      // Default conversion (Fede, 2026-12-18): the client default, else the type with the most conversions in the opening period; once at boot.
      this.convDef = convDefault(this.opts.types, await this.convVolIn([p.s, p.e]).catch(() => new Map()));
      this.applied = { ...this.applied, conv: [...this.convDef] };
      this.pending = { ...this.pending, conv: [...this.convDef] };
      await this.refresh();
    } catch (e) {
      this.boot = `error: ${e.message || e}`;
    }
  }

  async loadOptions() {
    const p = this.pending;
    const base = { [f('granularity')]: GRAN };
    const withClient = { ...base, ...(p.client ? { [f('client')]: lookerValue(p.client) } : {}) };
    const vals = (rows, fld) => rows.map(r => r[fld]).filter(v => v != null && v !== '');
    const sc = (fl, ...keys) => { const o = { ...fl }; keys.forEach(k => { if (p[k]) o[f(k)] = lookerValue(p[k]); }); return o; };
    const dist = (fld, fl) => this.q([fld], fl, [`${fld} asc`], '500');
    try {
      const [accts, chans, camps, convs, pubs, mcp] = await Promise.all([
        dist(f('account'), sc(withClient, 'channel')),
        dist(f('channel'), sc(withClient, 'account')),
        this.q([f('campaign')], sc(withClient, 'account', 'channel'), [`${f('campaign')} asc`], String(CAMP_LIMIT)),
        this.q([f('publisher'), f('conversion_type'), f('total_conversions_measure')], withClient, [`${f('total_conversions_measure')} desc`], '2000'),
        dist(f('publisher'), withClient),
        this.q([f('media_channel'), f('publisher')], withClient, [`${f('media_channel')} asc`, `${f('publisher')} asc`], '500'),
      ]);
      // Conversion types (shared CONVERSIONS block): every type with conversions, the same list as Campaign Deep Dive.
      const types = convCatalog(convs, f('publisher'), f('conversion_type'), f('total_conversions_measure'));
      this.opts = { ...this.opts, accounts: vals(accts, f('account')), channels: vals(chans, f('channel')), campaigns: vals(camps, f('campaign')), campTrunc: camps.length >= CAMP_LIMIT,
        types, actKeys: [...new Set(types.flatMap(t => t.keys))].sort(), pubs: vals(pubs, f('publisher')), mcPubs: mcPubsOf(mcp, f('media_channel'), f('publisher')) };
      // Chart Builder: the ad group level offers the media channels in the data (Retail Media only where it exists).
      const mcs = mcList(this.opts.mcPubs);
      if (mcs.length) CBX_MEDIA.AdGroup = mcs;
    } catch (e) { /* option lists stay as they were; tiles surface their own errors */ }
  }

  // scope 'all': the period, comparison or conversion changed, so every tab reloads. scope 'deep': only Account, Campaign
  // type, Campaign or the focus changed; the Overview and Strategic do not read them, so their data stays as it is.
  // Either way the tiles keep their last data on screen, marked as updating, until their new data arrives (John 32).
  async refresh(scope = 'all') {
    const tok = (this.tok += 1);
    this.xf = [];
    const keepKeys = scope === 'deep' ? ['sday', 'pkpi', 'seg', 'sbd'] : [];
    const old = this.d || {};
    const next = {};
    Object.keys(old).forEach(k => { if (k !== 'loaded' && k !== 'err' && (k !== 'sbd' || keepKeys.includes(k))) next[k] = old[k]; });
    next.loaded = scope === 'deep' ? Object.fromEntries(['track', 'problem'].filter(t => old.loaded && old.loaded[t]).map(t => [t, true])) : {};
    next.err = scope === 'deep' ? Object.fromEntries(Object.entries(old.err || {}).filter(([k]) => ['loadSday', 'loadPkpi', 'loadSeg', 'loadSbd'].includes(k))) : {};
    this.pend = new Set(Object.keys(next).filter(k => k !== 'loaded' && k !== 'err' && !keepKeys.includes(k)));
    this.d = next;
    this.ldWin = tok;
    this.busy += 1;
    try {
      const first = await this.q([f('date_date')], this.filtersFor(null), [`${f('date_date')} asc`], '1').catch(() => []);
      if (tok !== this.tok) return; // a newer refresh took over
      if (first[0]) this.meta = { ...this.meta, first: parse(first[0][f('date_date')]) };
      this.win = this.computeWindow();
      this.loadPickVol(tok);
      if (SHOW_REVENUE) {
        const rf = this.fieldOf('rev');
        const pr = await this.q([f('publisher'), rf], this.filtersFor(null, { g: [this.win.s, this.win.e] }), [], '50').catch(() => []);
        if (tok !== this.tok) return;
        this.revPubs = pr.filter(r => (num(r[rf]) || 0) > 0).map(r => r[f('publisher')]).filter(Boolean);
      }
      this._winTok = tok;
      if (this.ldWin === tok) this.ldWin = 0;
      await this.ensureTab(tok);
    } finally {
      this.busy -= 1;
      if (this.ldWin === tok) { this.ldWin = 0; this.requestUpdate(); }
    }
  }

  // Loads the tiles of the visible tab once per refresh.
  async ensureTab(tok = this.tok) {
    // Every loader reads this.win. Until the latest refresh has built it, the tiles stay in their loading state;
    // the refresh itself calls ensureTab again for whichever tab is open by then.
    if (!this.win || this._winTok !== tok) return;
    const t = this.tab;
    // Chart Builder: its own queries, independent of the Pacing filters and of this refresh.
    if (t === 'build') { this.cbxEnsure(); return; }
    if (this.d.loaded && this.d.loaded[t]) return;
    this.setD({ loaded: { ...(this.d.loaded || {}), [t]: true } });
    const fns = t === 'track' ? [this.loadSday] : t === 'problem' ? [this.loadPkpi, this.loadSeg, this.loadSbd]
      : t === 'why' ? [this.loadDctx, this.loadDtrend, this.loadDag, this.loadDkw, this.loadDst, this.loadDint, this.loadDmt, this.loadDcov, this.loadDcovs, this.loadDdev, this.loadXplr] : [];
    const lg = LD_KEYS[t] && this.ldNoData(t) ? (this._ldGen = (this._ldGen || 0) + 1) : 0;
    if (lg) LD_KEYS[t].forEach(k => this.ldPend.set(k, lg));
    this.busy += 1;
    try {
      await Promise.all(fns.map(async fn => {
        if (tok !== this.tok) return;
        const key = fn.name.charAt(4).toLowerCase() + fn.name.slice(5); // loadDctx -> dctx
        try { await fn.call(this, tok); } catch (e) { this.setD({ err: { ...(this.d.err || {}), [fn.name]: String(e.message || e).slice(0, 200) } }); }
        finally { if (tok === this.tok && this.pend.delete(key)) this.requestUpdate(); }
      }));
    } finally { this.busy -= 1; if (lg) this.ldClear(lg); }
  }

  setD(patch) { this.d = { ...this.d, ...patch }; Object.keys(patch).forEach(k => this.pend.delete(k)); }
  // The class of a tile whose data is reloading (John 32).
  upd(key) { return this.pend.has(key) ? 'ss-upd' : ''; }

  // Trend buckets come from the model’s own date_week / date_month / date_quarter. The rolling baseline needs
  // daily sums, because the model has no measure for "the 28 days before each bucket".
  loadDtrend(tok) { return this.loadTrendFor('dtrend', tok); }

  async loadTrendFor(tile, tok) {
    const w = this.win;
    const av = this.trendAvail(tile);
    const comps = this.hasSel ? ['total_cost', 'total_clicks', 'total_impressions', 'total_conversions_filtered', 'total_revenue_filtered', 'total_search_lost_is_rank', 'total_search_lost_is_budget']
      : ['total_cost', 'total_clicks', 'total_impressions', 'total_conversions_measure', 'total_revenue', 'total_search_lost_is_rank', 'total_search_lost_is_budget'];
    const [cur, prev, roll] = await Promise.all([
      this.bucketsM(tile, [w.s, w.e], av.grain),
      w.cmp.g ? this.bucketsM(tile, w.cmp.g, av.grain) : null,
      av.cmp === 'roll' ? this.qm([f('date_date'), ...comps.map(f)], this.filtersFor(tile, { g: [w.s - 28 * DAY, w.e] }), [`${f('date_date')} asc`], '1000') : null,
    ]);
    if (tok !== this.tok) return;
    // Columns: the comps above, then spend and conversions of the publishers that report revenue (when known).
    const rollMap = roll ? new Map(roll.map(r => [String(r[f('date_date')]), [...comps.map(c => num(r[f(c)]) || 0), '__rSpend' in r ? r.__rSpend : null, '__rConv' in r ? r.__rConv : null]])) : null;
    this.setD({ [tile]: { cur, prev, roll: rollMap, grain: av.grain, cmp: av.cmp } });
  }

  // ----- Pacing
  async loadPkpi(tok) {
    const { a, b } = this.pacingWin();
    // ROAS is computed only over the publishers with revenue tracked in the current window, so publishers that
    // report no revenue (Paid Social, Programmatic) do not dilute it. Same publishers for the comparison and the sparkline.
    const sf = this.fieldOf('spend');
    const rf = this.fieldOf('rev');
    const pf = f('publisher');
    const byPub = g => this.q([pf, sf, rf], this.filtersFor('pkpi', { g }), [], '50');
    // View-through conversions are only in the Conversion Metric Set; same model measure as the segment rows.
    const ex = [f('total_view_through_conversions')];
    const [cur, prev, daily, pc, pp, pd] = await Promise.all([this.totalsM('pkpi', a, ex), b ? this.totalsM('pkpi', b, ex) : null, this.dailyM('pkpi', a, ex),
      byPub(a), b ? byPub(b) : [], this.q([f('date_date'), pf, sf, rf], this.filtersFor('pkpi', { g: a }), [`${f('date_date')} asc`], '5000')]);
    if (tok !== this.tok) return;
    const pubs = pc.filter(r => (num(r[rf]) || 0) > 0).map(r => r[pf]).sort();
    const roasOf = rows => { let sp = 0; let rv = 0; rows.forEach(r => { if (pubs.includes(r[pf])) { sp += num(r[sf]) || 0; rv += num(r[rf]) || 0; } }); return rv > 0 ? div(rv, sp) : null; };
    if (cur) cur.roas = roasOf(pc);
    if (prev) prev.roas = roasOf(pp);
    const dayRows = new Map();
    pd.forEach(r => { const d = String(r[f('date_date')]); if (!dayRows.has(d)) dayRows.set(d, []); dayRows.get(d).push(r); });
    daily.forEach((m, d) => { m.roas = roasOf(dayRows.get(d) || []); });
    this.setD({ pkpi: { a, b, cur, prev, daily, roasPubs: pubs } });
  }

  // ---------- state changes
  patchPending(patch) {
    const p = { ...this.pending, ...patch };
    if ('account' in patch || 'channel' in patch) p.campaign = [];
    this.pending = p;
    if (['account', 'channel'].some(k => k in patch)) this.loadOptions();
  }

  setRange(key) {
    if (key === 'custom') { this.pending = { ...this.pending, range: 'custom' }; return; }
    const p = this.presets(this.meta.dataEnd)[key];
    this.pending = { ...this.pending, range: key, s: p.s, e: p.e };
  }

  setCustom(which, v) {
    const ms = parse(v);
    if (Number.isNaN(ms)) return;
    const c = Math.max(this.meta.dataMin, Math.min(this.meta.dataEnd, ms));
    const p = { ...this.pending, range: 'custom', [which]: c };
    if (p.s > p.e) { if (which === 's') p.e = p.s; else p.s = p.e; }
    this.pending = p;
  }

  async applyFilters() {
    const prev = this.applied;
    this.applied = structuredClone(this.pending);
    // Only Account, Campaign type or Campaign changed: reload the Campaign Deep Dive tiles, not the Overview or Strategic.
    const changed = prev ? Object.keys(this.applied).filter(k => JSON.stringify(prev[k]) !== JSON.stringify(this.applied[k])) : [];
    await this.refresh(changed.length && changed.every(k => ['account', 'channel', 'campaign'].includes(k)) ? 'deep' : 'all');
  }

  async resetFilters() {
    const p = this.presets(this.meta.dataEnd).l28;
    this.pending = { range: 'l28', s: p.s, e: p.e, compare: 'prev', client: DEFAULT_CLIENT, account: '', channel: '', campaign: [], conv: [...this.convDef] };
    await this.loadOptions();
    await this.applyFilters();
  }

  get dirty() { return JSON.stringify(this.pending) !== JSON.stringify(this.applied); }

  setTab(k) {
    this.tab = k;
    this.menu = null;
    this.cpick = null;
    this.convpick = null;
    this.cbxOpen = null;
    if (this.xf.length) this.xf = [];
    this.setD({ loaded: {} });
    this.ensureTab();
  }

  setVC(path, v) {
    const ks = path.split('.');
    const next = structuredClone(this.vc);
    let o = next;
    ks.slice(0, -1).forEach(k => { o = o[k]; });
    o[ks[ks.length - 1]] = v;
    this.vc = next;
    const reload = { 'dtrend.cmp': 'dtrend', 'dtrend.grain': 'dtrend', 'dkw.dim': 'dkw', 'dst.dim': 'dst' }[path];
    if (reload) this.reloadTile(reload);
  }

  toggleXfTile(tile, on) {
    this.xfOn = { ...this.xfOn, [tile]: on };
    this.reloadTile(tile);
  }

  reloadTile(tile) {
    if (!this.win || this._winTok !== this.tok) return; // the refresh in flight reloads every tile of the open tab
    const t = this.tok;
    const fn = ({
      sday: this.loadSday, seg: this.loadSeg, xplr: this.loadXplr, pkpi: this.loadPkpi, sbd: this.loadSbd,
      dctx: this.loadDctx, dtrend: this.loadDtrend, dag: this.loadDag, dkw: this.loadDkw, dst: this.loadDst, dint: this.loadDint, dmt: this.loadDmt, dcov: this.loadDcov, dcovs: this.loadDcovs, ddev: this.loadDdev,
    })[tile];
    if (!fn) return;
    this.busy += 1;
    if (tile !== 'sbd') { this.pend.add(tile); this.requestUpdate(); }
    fn.call(this, t)
      .catch(e => this.setD({ err: { ...(this.d.err || {}), [`load${tile[0].toUpperCase()}${tile.slice(1)}`]: String(e.message || e).slice(0, 200) } }))
      .finally(() => { this.busy -= 1; if (t === this.tok && this.pend.delete(tile)) this.requestUpdate(); });
  }

  setXf(field, value) {
    const i = this.xf.findIndex(x => x.field === field && x.value === value);
    if (i >= 0) this.xf = this.xf.filter((_, j) => j !== i);
    else this.xf = [...this.xf.filter(x => x.field !== field), { field, value }];
    const tiles = this.tab === 'track' ? ['pkpi', 'sday'] : this.tab === 'problem' ? [] : this.tab === 'why' ? DEEP_TILES : [];
    tiles.forEach(t => this.reloadTile(t));
  }

  // ---------- menu and drill overlay
  openMenu(ev, head, ctx, xfSpec, link) {
    ev.stopPropagation();
    const acts = [];
    const weekNA = ctx.g && ctx.g[1] - ctx.g[0] < 7;
    Object.entries(DRILLS).forEach(([k, d]) => {
      if (k === 'week' && weekNA) acts.push({ label: 'Drill by week', disabled: true, note: 'Selected range is under one week' });
      else if (ctx.skip && ctx.skip.includes(k)) { /* skipped */ } else if ((k === 'keyword' || k === 'term') && (ctx.noKw || (this.tab === 'why' && !this.searchInScope))) { /* no keywords (John 26) */ } else acts.push({ label: `Drill by ${d.l}`, run: () => (ctx.pick ? ctx.pick(k) : this.openDrill(k, ctx)) });
    });
    if (xfSpec) {
      const on = this.xf.some(x => x.field === xfSpec.field && x.value === xfSpec.value);
      acts.push({ sep: true }, { label: on ? 'Remove cross-filter' : 'Apply cross-filter', note: 'Filters tiles that have cross-filter switched on', run: () => this.setXf(xfSpec.field, xfSpec.value) });
    }
    if (link) acts.push({ sep: true }, { label: link.label, note: link.note, run: link.run });
    this.menu = { x: Math.max(8, Math.min(ev.clientX, window.innerWidth - 260)), y: Math.max(8, Math.min(ev.clientY + 6, window.innerHeight - 40 - acts.length * 34)), head, acts };
  }

  async openDrill(dim, ctx) {
    this.menu = null;
    const dd = DRILLS[dim];
    const hasCov = ['day', 'week', 'campaign'].includes(dim);
    const sorts = dim === 'day' || dim === 'week' ? [`${dd.field} asc`] : [`${f('total_cost')} desc`];
    this.modal = { title: `${ctx.title} by ${dd.l}`, ctx, dim, loading: true, rows: [], hasCov };
    try {
      const fl = this.filtersFor(ctx.tile, { g: ctx.g, gran: dd.gran, extra: ctx.extra || {} });
      const rows = await this.qm([dd.field, ...this.metricFields], fl, sorts, '500');
      this.modal = { ...this.modal, loading: false, rows: rows.map(r => ({ name: r[dd.field] == null || r[dd.field] === '' ? '(none)' : String(r[dd.field]), m: this.rowM(r) })) };
    } catch (e) {
      this.modal = { ...this.modal, loading: false, error: String(e.message || e).slice(0, 220) };
    }
  }

  modalCols(dd, cols) {
    const cmp = (a, b) => (nz(a) ? -Infinity : a) - (nz(b) ? -Infinity : b);
    return [{ field: 'name', headerName: dd.l[0].toUpperCase() + dd.l.slice(1), pinned: 'left', minWidth: 200, flex: 2, sortable: true, resizable: true, tooltipField: 'name' },
      ...cols.map(k => ({ field: k, headerName: METRICS[k].l, minWidth: 110, sortable: true, resizable: true, comparator: cmp, type: 'rightAligned',
        valueFormatter: pp => (pp.data && noConv(k, pp.data.__conv) ? '—' : `${METRICS[k].f(pp.value)}${pp.data && lowVol(k, pp.data.__conv) && !nz(pp.value) ? ' •' : ''}`),
        cellClass: pp => (pp.data && lowVol(k, pp.data.__conv) && !nz(pp.value) ? 'lowv' : ''),
        tooltipValueGetter: pp => (pp.data && noConv(k, pp.data.__conv) ? 'No conversions' : `${exactOf(k, pp.value)}${pp.data && lowVol(k, pp.data.__conv) && !nz(pp.value) ? ` · ${LOW_VOL_TIP}` : ''}`) }))];
  }

  csv() {
    const m = this.modal;
    const keys = ['spend', 'imps', 'clicks', 'ctr', 'cpc', 'conv', 'cvr', 'cpa', 'rev', 'roas', ...(m.hasCov ? ['is'] : [])].filter(k => showMetric(k) && !(this.hasSel && DRILLS[m.dim].gran !== GRAN && CONV_KEYS.includes(k)));
    const q = v => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v);
    const lines = [[DRILLS[m.dim].l, ...keys.map(k => METRICS[k].l)], ...m.rows.map(r => [r.name, ...keys.map(k => (nz(r.m[k]) ? '' : r.m[k]))])];
    return lines.map(l => l.map(q).join(',')).join('\n');
  }

  downloadCsv() {
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([this.csv()], { type: 'text/csv' }));
      a.download = `${this.modal.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) { this.modal = { ...this.modal, note: 'Download is blocked in this view. Use Copy CSV.' }; }
  }

  async copyCsv() {
    try { await navigator.clipboard.writeText(this.csv()); this.modal = { ...this.modal, note: 'CSV copied to the clipboard.' }; } catch (e) { this.modal = { ...this.modal, note: 'Copy is blocked in this view.' }; }
  }

  // ---------- sorting (click a column header; the measure column is the default)
  sortOf(tile) { return (this.vc.sort || {})[tile] || { k: '__m', dir: -1 }; }

  setSort(tile, k) {
    const cur = this.sortOf(tile);
    const dir = cur.k === k ? -cur.dir : k === 'name' ? 1 : -1;
    this.vc = { ...this.vc, sort: { ...(this.vc.sort || {}), [tile]: { k, dir } } };
  }

  th(tile, k, label, cls = '', tip = '') {
    const sd = this.sortOf(tile);
    const on = sd.k === k;
    const w = this.colW[`${tile}:${k}`];
    // Drag the right edge of a header (or focus it and press the arrow keys) to widen or narrow the column (John 8).
    return html`<th class="${cls}${k === 'name' ? ' namecol' : ''}" style=${w ? `min-width:${w}px${k === 'name' ? `;max-width:${w}px` : ''}` : ''} aria-sort=${on ? (sd.dir > 0 ? 'ascending' : 'descending') : 'none'}><button type="button" class="ss-sortb" @click=${() => this.setSort(tile, k)}>${label}${on ? html`<i aria-hidden="true">${sd.dir > 0 ? '▲' : '▼'}</i>` : nothing}</button>${tip ? this.info(tip) : nothing}<span class="ss-colrs" role="separator" aria-orientation="vertical" tabindex="0" aria-label=${`Resize the ${label} column`} title="Drag to resize the column"
      @pointerdown=${e => this.colDrag(e, tile, k)} @keydown=${e => this.colKey(e, tile, k)} @click=${e => e.stopPropagation()}></span></th>`;
  }

  colSet(tile, k, w) { this.colW = { ...this.colW, [`${tile}:${k}`]: Math.max(48, Math.min(900, Math.round(w))) }; this.requestUpdate(); }
  colDrag(e, tile, k) {
    e.preventDefault(); e.stopPropagation();
    const h = e.currentTarget;
    const th = h.closest('th');
    const x0 = e.clientX;
    const w0 = th.getBoundingClientRect().width;
    h.setPointerCapture?.(e.pointerId);
    const move = ev => {
      const w = Math.max(48, Math.round(w0 + ev.clientX - x0));
      th.style.minWidth = `${w}px`;
      if (k === 'name') { th.style.maxWidth = `${w}px`; th.closest('.ss-tile')?.style.setProperty('--nw', `${w}px`); }
    };
    const up = () => { h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); this.colSet(tile, k, parseFloat(th.style.minWidth) || w0); };
    h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  }
  colKey(e, tile, k) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); e.stopPropagation();
    const th = e.currentTarget.closest('th');
    this.colSet(tile, k, th.getBoundingClientRect().width + (e.key === 'ArrowRight' ? 24 : -24));
  }

  sortList(tile, rows, val) {
    const sd = this.sortOf(tile);
    return [...rows].sort((a, b) => {
      const x = val(a, sd.k);
      const y = val(b, sd.k);
      if (typeof x === 'string' || typeof y === 'string') return sd.dir * String(x ?? '').localeCompare(String(y ?? ''));
      if (nz(x) && nz(y)) return 0;
      if (nz(x)) return 1;
      if (nz(y)) return -1;
      return sd.dir * (x - y);
    });
  }

  // A chart's values for screen readers: a hidden table that follows the chart.
  srTable(caption, head, rows) {
    return html`<table class="ss-sr"><caption>${caption}</caption><thead><tr>${head.map(h => html`<th scope="col">${h}</th>`)}</tr></thead><tbody>${rows.map(r => html`<tr>${r.map(c => html`<td>${c}</td>`)}</tr>`)}</tbody></table>`;
  }

  // ---------- small view helpers
  info(text) { return html`<span class="ss-info" tabindex="0" role="note" data-tip=${text} aria-label=${text}>i</span>`; }
  // The Low volume tag (John 19); its tooltip uses the same floating tip as the (i) icons.
  lowTag() { return html`<span class="ss-lowv" tabindex="0" role="note" data-tip=${LOW_VOL_TIP} aria-label=${`Low volume. ${LOW_VOL_TIP}`}>Low volume</span>`; }
  // The compact low-volume marker for table cells: a small grey dot with the same tooltip, so columns keep their width.
  lowDot() { return html`<span class="ss-lowv ss-lowdot" tabindex="0" role="note" data-tip=${LOW_VOL_TIP} aria-label=${`Low volume. ${LOW_VOL_TIP}`}></span>`; }
  // A metric cell: the one number format, the exact value on hover, and for CPA or conv. rate under LOW_VOL conversions
  // neutral grey with the Low volume tag.
  mcell(k, v, conv, cls = '') {
    v = cvz(k, v, conv);
    const low = lowVol(k, conv) && !nz(v);
    return html`<td class="${cls}${low ? ' lowv' : ''}" title=${nz(v) ? '' : exactOf(k, v)}>${METRICS[k].f(v)}${low ? this.lowDot() : nothing}</td>`;
  }

  // The (i) tooltip is one position: fixed element at the end of the app (.ss-tipfloat), outside every card, so no card
  // overflow or page edge cuts it. It opens below the icon (30% of it to the left, like the section tooltips), flips
  // to the left or above when there is no room, and stays 8 px inside the viewport. The text is also the icon's
  // aria-label, so the floating copy is aria-hidden.
  tipShow(anchor, text = null) {
    const tip = this.querySelector('.ss-tipfloat');
    if (!tip) return;
    this._tipAnchor = anchor;
    const txt = text ?? anchor.dataset.tip ?? '';
    const cc = anchor.dataset && anchor.dataset.chgc;
    if (!cc) tip.textContent = txt;
    else {
      // Chart tooltip: the "Change:" line shows its value as a chip coloured by meaning (built as DOM, never as HTML).
      tip.textContent = '';
      txt.split('\n').forEach((ln, i) => {
        if (i) tip.append('\n');
        if (!ln.startsWith('Change: ')) { tip.append(ln); return; }
        const chip = document.createElement('span');
        chip.className = `ss-chg ${cc === 'good' || cc === 'bad' ? cc : 'flat'}`;
        chip.textContent = ln.slice(8);
        tip.append('Change ', chip);
      });
    }
    tip.classList.add('on');
    this.tipPlace();
  }

  // Screen point of a focused chart target: its centre, at the height of its main value (data-py, in SVG units).
  tipPointOf(h) {
    const r = h.getBoundingClientRect();
    const ry = parseFloat(h.getAttribute('y'));
    const rh = parseFloat(h.getAttribute('height'));
    const py = h.dataset.py != null && rh > 0 ? r.top + ((parseFloat(h.dataset.py) - ry) / rh) * r.height : r.top + r.height / 2;
    return { x: r.left + r.width / 2, y: py, focus: true };
  }

  tipHide() {
    this._tipAnchor = null;
    this._tipPt = null;
    this.querySelector('.ss-tipfloat')?.classList.remove('on');
  }

  tipPlace() {
    const a = this._tipAnchor, tip = this.querySelector('.ss-tipfloat');
    if (!tip) return;
    if (!a || !a.isConnected) { this.tipHide(); return; }
    const M = 8, GAP = 7;
    const vw = document.documentElement.clientWidth || window.innerWidth, vh = document.documentElement.clientHeight || window.innerHeight;
    tip.style.left = '0px'; tip.style.top = '0px';
    if (this._tipPt) {
      // Next to the pointer (or the focused point), offset a few px, flipped to stay inside the viewport.
      const p = this._tipPt, tw = tip.offsetWidth, th = tip.offsetHeight;
      let lx = p.x + 14;
      if (lx + tw > vw - M) lx = p.x - 14 - tw;
      let ty = p.y + 16;
      if (ty + th > vh - M) ty = p.y - 12 - th;
      tip.style.left = `${Math.round(Math.max(M, Math.min(lx, vw - M - tw)))}px`;
      tip.style.top = `${Math.round(Math.max(M, Math.min(ty, vh - M - th)))}px`;
      return;
    }
    const r = a.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, cx = r.left + r.width / 2;
    let left = cx - w * 0.3;
    if (left + w > vw - M) left = cx - w * 0.7; // flip: open towards the left
    left = Math.max(M, Math.min(left, vw - M - w));
    let top = r.bottom + GAP;
    if (top + h > vh - M && r.top - GAP - h >= M) top = r.top - GAP - h; // flip: open above
    top = Math.max(M, Math.min(top, vh - M - h));
    tip.style.left = `${Math.round(left)}px`; tip.style.top = `${Math.round(top)}px`;
  }

  sel(label, tip, value, opts, onChange, cls = '', disabled = false) {
    return html`<div class="ss-pill ${cls} ${disabled ? 'off' : ''} ${narrows(value, opts) ? 'on' : ''}"><span class="l">${label}${tip ? this.info(tip) : nothing}</span>
      ${this.dd(label, value, opts, onChange, disabled)}</div>`;
  }

  vsel(label, tip, value, opts, onChange) {
    return html`<div class="ss-vcs ${narrows(value, opts) ? 'on' : ''}"><span>${label}${tip ? this.info(tip) : nothing}</span>
      ${this.dd(label, value, opts, onChange)}</div>`;
  }

  // ---------- Dropdown (John 9): one custom listbox for every select, like the Campaign picker: a solid panel in the
  // app font, hover and selected states (the selected option in orange with a check). Keyboard: arrows, Home / End,
  // Enter or Space to pick, Esc to close, Tab leaves, typing jumps to the next option that starts with the typed text.
  // Open state and the active option live in the DOM (classList), so a re-render while it is open keeps it open.
  // onChange receives the option value as a string, as the native select did.
  dd(label, value, opts, onChange, disabled = false) {
    const cur = (opts || []).find(o => String(o.v) === String(value));
    const text = cur ? cur.l : String(value ?? '');
    return html`<div class="ss-dd" @focusout=${this._ddOut}>
      <button type="button" class="ss-dd-btn" aria-haspopup="listbox" aria-expanded="false" aria-label=${`${label}: ${text}`} title=${text} ?disabled=${disabled}
        @click=${this._ddBtnClick} @keydown=${this._ddKey}>${text}</button>
      <ul class="ss-dd-pop" role="listbox" tabindex="-1" aria-label=${label} .ddPick=${onChange}
        @mousedown=${this._ddDown} @click=${this._ddListClick} @mousemove=${this._ddMove}>${(opts || []).map((o, i) => html`<li role="option" data-i=${i} data-v=${String(o.v)}
          aria-selected=${String(o.v) === String(value) ? 'true' : 'false'} aria-disabled=${o.dis ? 'true' : 'false'} title=${o.dis || o.l}>${o.l}${o.dis ? ' (unavailable)' : ''}</li>`)}</ul></div>`;
  }

  ddItems(root) { return [...root.querySelectorAll('.ss-dd-pop > li')]; }
  ddEnabled(li) { return li && li.getAttribute('aria-disabled') !== 'true'; }
  ddSetAct(root, i) {
    const items = this.ddItems(root);
    items.forEach((li, j) => li.classList.toggle('act', j === i));
    const btn = root.querySelector('.ss-dd-btn');
    root._act = i;
    if (items[i]) {
      if (!root.dataset.uid) root.dataset.uid = `ssdd${(this._ddSeq = (this._ddSeq || 0) + 1)}`;
      items[i].id = `${root.dataset.uid}-${i}`;
      btn.setAttribute('aria-activedescendant', items[i].id);
      items[i].scrollIntoView({ block: 'nearest' });
    } else btn.removeAttribute('aria-activedescendant');
  }
  ddOpen(root) {
    this.querySelectorAll('.ss-dd.open').forEach(x => { if (x !== root) this.ddClose(x); });
    const btn = root.querySelector('.ss-dd-btn');
    const pop = root.querySelector('.ss-dd-pop');
    root.classList.add('open');
    root.style.zIndex = '70';
    btn.setAttribute('aria-expanded', 'true');
    pop.classList.remove('r', 'up');
    const items = this.ddItems(root);
    const sel = items.findIndex(li => li.getAttribute('aria-selected') === 'true');
    this.ddSetAct(root, sel >= 0 ? sel : items.findIndex(li => this.ddEnabled(li)));
    // Keep the panel inside the app: open to the left near the right edge, upwards near the bottom.
    const host = this.getBoundingClientRect();
    const r = pop.getBoundingClientRect();
    if (r.right > Math.min(window.innerWidth, host.right) - 8) pop.classList.add('r');
    const below = Math.min(window.innerHeight, host.bottom) - r.top;
    const b = btn.getBoundingClientRect();
    if (r.height > below - 8 && b.top - Math.max(0, host.top) > below) pop.classList.add('up');
  }
  ddClose(root, focus = false) {
    if (!root || !root.classList.contains('open')) return;
    root.classList.remove('open');
    root.style.zIndex = '';
    const btn = root.querySelector('.ss-dd-btn');
    btn.setAttribute('aria-expanded', 'false');
    btn.removeAttribute('aria-activedescendant');
    this.ddItems(root).forEach(li => li.classList.remove('act'));
    if (focus) btn.focus();
  }
  ddPick(root, i) {
    const li = this.ddItems(root)[i];
    if (!this.ddEnabled(li)) return;
    const pop = root.querySelector('.ss-dd-pop');
    this.ddClose(root, true);
    if (li.getAttribute('aria-selected') !== 'true' && typeof pop.ddPick === 'function') pop.ddPick(li.dataset.v);
  }
  ddStep(root, from, dir) {
    const items = this.ddItems(root);
    for (let i = from + dir; i >= 0 && i < items.length; i += dir) if (this.ddEnabled(items[i])) return i;
    return from;
  }

  seg(opts, value, onPick, label) {
    return html`<div class="ss-seg" role="group" aria-label=${label}>${opts.map(o => html`<button type="button" aria-pressed=${o.v === value} ?disabled=${o.dis} title=${o.dis || o.title || ''} @click=${() => onPick(o.v)}>${o.l}</button>`)}</div>`;
  }

  tile(id, title, tip, body, { cls = '', head = nothing, xfTile = null, sub = '' } = {}) {
    const err = this.d.err && this.d.err[`load${id[0].toUpperCase()}${id.slice(1)}`];
    const u = this.upd({ sbud: 'sday', skpi: 'sday' }[id] || id);
    const nw = this.colW[`${id}:name`]; // a name column widened or narrowed by dragging its header edge
    return html`<article class="ss-tile ${cls} ${u}" aria-busy=${u ? 'true' : 'false'} style=${nw ? `--nw:${nw}px` : ''}>
      <div class="ss-th"><div class="ss-tt"><h3>${title}${tip ? this.info(tip) : nothing}</h3>${sub ? html`<p>${sub}</p>` : nothing}</div>
        <div class="ss-tr">${head}${xfTile ? html`<label class="ss-xf"><input type="checkbox" .checked=${this.xfOn[xfTile] !== false} @change=${e => this.toggleXfTile(xfTile, e.target.checked)} /> Cross-filter</label>${this.info(INFO.xf)}` : nothing}</div></div>
      ${err ? html`<div class="ss-empty" role="alert"><b>This tile could not load.</b><span>${err}</span></div>` : body}</article>`;
  }

  // Freshness of the data: green when the latest day is yesterday or today, amber when it is 2+ days old. Never red.
  get fresh() {
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const age = this.meta && this.meta.dataEnd ? Math.round((today - this.meta.dataEnd) / DAY) : null;
    return { cls: age != null && age <= 1 ? 'fresh' : 'stale', age };
  }
  liveDot() { const fr = this.fresh; return html`<i class=${fr.cls} title=${fr.cls === 'fresh' ? 'Data is up to date' : `Latest data is ${fr.age} days old`}></i>`; }

  // Badge colour follows the metric's polarity (CPA down = good, conversions down = bad).
  statusPill(s, k) {
    if (!s) return html`<span class="nc">—</span>`;
    // Three labels only. Colour only for a material change (10%+, also for rates; 5 pts for shares) of a metric with a
    // good direction: green when favourable, red when not. Smaller changes, neutral metrics and low volume stay grey.
    const up = /increase|Increased/.test(s);
    const down = /decline|Decreased/.test(s);
    const label = up ? 'Increase' : down ? 'Decrease' : 'Stable';
    const material = /^Material/.test(s);
    const pol = k && METRICS[k] ? METRICS[k].pol : 'n';
    const tone = !material || !k || NEUTRAL_STATUS.includes(k) || pol === 'n' ? 'stable' : up === (pol === 'up') ? 'good' : 'bad';
    return html`<span class="ss-sig ${tone}" title=${material ? 'A change of 10% or more (5 pts for shares)' : up || down ? 'A change under the 10% threshold' : 'Little or no change'}><i></i>${label}</span>`;
  }

  // ---------- Comparison columns of the Deep Dive tables (Group 4): which metric against which comparison, the leads
  // change as its own column, and the Change status read from the leads change.
  cmpWords() {
    const c = this.win && this.win.cmp.g ? this.applied.compare : 'none';
    return c === 'prev' ? { w: 'previous', p: 'the previous period' } : c === 'yoy' ? { w: 'last year', p: 'the same period last year' } : { w: '', p: '' };
  }
  vsLabel(k) { const c = this.cmpWords(); return c.w ? `${METRICS[k].l} vs ${c.w}` : `${METRICS[k].l} change`; }
  vsTip(k) {
    const c = this.cmpWords();
    const neutral = NEUTRAL_STATUS.includes(k);
    return c.w ? `How ${METRICS[k].l.toLowerCase()} changed against ${c.p}. ${neutral ? `Shown in grey: more or less ${METRICS[k].l.toLowerCase()} is neither good nor bad on its own.` : 'Green when the change is good, red when it is bad.'}` : 'No comparison is selected, so there is no change to show.';
  }
  vsTh(k) { return html`<th>${this.vsLabel(k)}${this.info(this.vsTip(k))}</th>`; }
  leadsLabel() { const c = this.cmpWords(); return c.w ? `${this.convLabel()} vs ${c.w}` : `${this.convLabel()} change`; }
  leadsTip() { const c = this.cmpWords(); const l = this.convLabel().toLowerCase(); return c.w ? `How ${l} changed against ${c.p}: green when they grew, red when they fell, grey when the row has fewer than ${LOW_VOL} ${l}.` : 'No comparison is selected, so there is no change to show.'; }
  leadsTh(tile = null) { return tile ? this.th(tile, '__lc', this.leadsLabel(), 'ctx', this.leadsTip()) : html`<th class="ctx">${this.leadsLabel()}${this.info(this.leadsTip())}</th>`; }
  leadsCell(r) { const d = leadsDelta(r); return html`<td class="ctx">${this.chg(d.t, r.p && r.m.conv >= LOW_VOL ? d.c : '')}</td>`; }
  // The Change badge: a material change in leads, green when they grew, red when they fell; grey under LOW_VOL leads.
  leadsStatus(r) { const st = r.p ? changeStatus('conv', r.m.conv, r.p.conv, r.m.clicks) : null; return this.statusPill(st, r.m.conv >= LOW_VOL ? 'conv' : null); }
  changeTh(leads = true) { return html`<th class="l">Change${this.info(this.changeTip(leads))}</th>`; }
  changeTip(leads = true) {
    const c = this.cmpWords();
    const l = this.convLabel().toLowerCase();
    return !c.w ? 'No comparison is selected, so there is no status to show.' : leads
      ? `Whether ${l} went up or down against ${c.p}. Coloured when the change is 10% or more: green when ${l} grew, red when they fell. Grey for smaller changes and for rows with fewer than ${LOW_VOL} ${l}.`
      : `Whether the measure went up or down against ${c.p}, coloured when the change is 10% or more and the measure has a good direction. ${l[0].toUpperCase()}${l.slice(1)} can't be split by keyword or search term, so this reads the measure instead.`;
  }

  // A change value (▲/▼ %, +/− abs) as a small chip coloured by meaning: good green, bad red, otherwise grey.
  chg(t, c) { return !t || t === '—' ? html`<span class="nc">—</span>` : html`<span class="ss-chg ${c === 'good' || c === 'bad' ? c : 'flat'}">${t}</span>`; }

  emptyState(title, msg) { return html`<div class="ss-empty" role="status"><b>${title}</b><span>${msg}</span></div>`; }

  // Enter or Space on a focused row opens the same menu a click does.
  rowKey(e, getOpen) {
    return r => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      const b = e.currentTarget.getBoundingClientRect();
      getOpen()({ stopPropagation() {}, clientX: b.left + 40, clientY: b.bottom }, r);
    };
  }

  trendAvail(key = 'trend') {
    const w = this.win;
    const days = w.days;
    const first = this.meta.first;
    const t = this.vc[key];
    const grains = [
      { v: 'Day', l: 'Day', dis: days > 120 ? 'Ranges over 120 days use week, month or quarter' : null },
      { v: 'Week', l: 'Week', dis: days < 14 ? 'Requires a range of at least 14 days' : null },
      { v: 'Month', l: 'Month', dis: days < 60 ? 'Requires a range of at least 60 days' : null },
      { v: 'Quarter', l: 'Quarter', dis: days < 180 ? 'Requires a range of at least 180 days' : null },
    ];
    const grain = grains.find(g => g.v === t.grain && !g.dis) ? t.grain : grains.find(g => !g.dis).v;
    const cmpOpts = [
      { v: 'global', l: 'Dashboard comparison', dis: !w.cmp.g ? (w.cmp.why || 'Comparison is switched off') : null },
      { v: 'roll', l: 'Rolling 28-day baseline', dis: ['Month', 'Quarter'].includes(grain) ? 'Not available for monthly or quarterly grain' : w.s - 28 * DAY < first ? 'Requires 28 days of history before the selected range' : null },
    ];
    const cmp = cmpOpts.find(o => o.v === t.cmp && !o.dis) ? t.cmp : cmpOpts.find(o => !o.dis)?.v || 'none';
    return { grains, grain, cmpOpts, cmp };
  }

  // Rolling baseline for one bucket: the 28 days before it, scaled to the bucket length. Ratios come from those sums.
  rollMetrics(rollMap, bs, be, w) {
    const s0 = Math.max(bs, w.s);
    const e0 = Math.min(be, w.e);
    const n = Math.round((e0 - s0) / DAY) + 1;
    const c = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let t = s0 - 28 * DAY; t < s0; t += DAY) { const r = rollMap.get(iso(t)); if (r) r.forEach((v, i) => { c[i] += v || 0; }); }
    // c[7], c[8]: spend and conversions of the publishers that report revenue (0 when unknown: the whole spend is used).
    const rS = c[7] > 0 ? c[7] : c[0];
    const rC = c[8] > 0 ? c[8] : c[3];
    const k = n / 28;
    return {
      spend: c[0] * k, clicks: c[1] * k, imps: c[2] * k, conv: c[3] * k, rev: c[4] * k,
      ctr: div(c[1], c[2]), cpc: div(c[0], c[1]), cvr: div(c[3], c[1]), cpa: div(c[0], c[3]), roas: c[4] > 0 ? div(c[4], rS) : null, aov: c[4] > 0 ? div(c[4], rC) : null, is: div(c[2], c[2] + c[5] + c[6]),
    };
  }

  renderTrendTile(tile, title, sub) {
    const w = this.win;
    const tr = this.d[tile];
    const t = this.vc[tile];
    const av = this.trendAvail(tile);
    const hv = tr ? [...tr.cur.values()].some(x => x.rev > 0) : true;
    const aOpts = visibleKeys(Object.keys(PAIRS)).map(k => ({ v: k, l: METRICS[k].l, dis: METRICS[k].value && !hv ? 'No conversion value reported' : null }));
    const a = aOpts.find(o => o.v === t.a && !o.dis) ? t.a : 'spend';
    const bOpts = visibleKeys(PAIRS[a]).map(k => ({ v: k, l: METRICS[k].l, dis: METRICS[k].value && !hv ? 'No conversion value reported' : null }));
    const b = bOpts.find(o => o.v === t.b && !o.dis) ? t.b : (bOpts.find(o => !o.dis) || bOpts[0]).v;
    const head = html`<div class="ss-vc">
      ${this.vsel('Metric', 'The metric drawn as columns.', a, aOpts, v => this.setVC(`${tile}.a`, v))}
      ${this.vsel('Paired with', 'A second metric, drawn as a line on the right axis.', b, bOpts, v => this.setVC(`${tile}.b`, v))}
      ${this.vsel('Grain', 'The time bucket of each column. Day works up to 120 days; week needs 14 days, month 60 and quarter 180.', av.grain, av.grains, v => this.setVC(`${tile}.grain`, v))}
      ${this.vsel('Comparison', TIPS.trendCmp, av.cmp, av.cmpOpts, v => this.setVC(`${tile}.cmp`, v))}</div>`;
    let body;
    if (!tr || tr.grain !== av.grain || tr.cmp !== av.cmp) body = html`<div class="ss-sk">Loading trend…</div>`;
    else {
      const labels = bucketLabels(w.s, w.e, av.grain);
      const series = labels.map(l => tr.cur.get(l) || null);
      let cser = null;
      let cmpName = '';
      if (av.cmp === 'roll' && tr.roll) {
        cser = labels.map(l => { const [bs, be] = bucketRange(l, av.grain); return this.rollMetrics(tr.roll, bs, be, w); });
        cmpName = 'Rolling 28-day baseline';
      } else if (av.cmp === 'global' && tr.prev && w.cmp.g) {
        const pl = bucketLabels(w.cmp.g[0], w.cmp.g[1], av.grain);
        cser = labels.map((_, i) => (pl[i] ? tr.prev.get(pl[i]) || null : null));
        cmpName = this.applied.compare === 'yoy' ? 'Same period last year' : 'Previous period';
      }
      const ma = METRICS[a];
      const mb = METRICS[b];
      const hasData = series.some(x => x && !nz(x[a]));
      body = !hasData ? this.emptyState('No data for this selection', 'Try a wider date range or clear the campaign filter.') : html`
        <div class="ss-lg"><span><i class="c1"></i>${ma.l}</span>${cser ? html`<span><i class="c2"></i>${ma.l}, ${cmpName.toLowerCase()}</span>` : nothing}<span><i class="c3"></i>${mb.l} (right axis)</span>${cser ? html`<span><i class="c4"></i>${mb.l}, ${cmpName.toLowerCase()}</span>` : nothing}</div>
        <div class="ss-svg" @click=${e => { const el = e.target.closest('[data-i]'); if (!el) return; const i = +el.dataset.i; const [bs, be] = bucketRange(labels[i], av.grain); const g = [Math.max(bs, w.s), Math.min(be, w.e)]; this.openMenu(e, `<b>${esc(bucketTitle(labels[i], av.grain))}</b>`, { title: bucketTitle(labels[i], av.grain), tile, g, skip: av.grain === 'Day' ? ['day', 'week'] : [] }); }}
          .chart=${W => combo({ W, aria: `${ma.l} trend`, labels: labels.map(l => bucketShort(l, av.grain)), bars: series.map(x => (x ? x[a] : null)), bars2: cser ? cser.map(x => (x ? x[a] : null)) : null, line: series.map(x => (x ? x[b] : null)), line2: cser ? cser.map(x => (x ? x[b] : null)) : null, lfmt: ma.f, rfmt: axisFmt(b), lint: isCount(a), rint: isCount(b), akey: a, bkey: b, cname: cmpName })}></div>
        ${this.srTable(`${ma.l} and ${mb.l} by ${av.grain.toLowerCase()}`, ['Period', ma.l, ...(cser ? [`${ma.l}, ${cmpName.toLowerCase()}`] : []), mb.l], labels.map((l, i) => [bucketTitle(l, av.grain), ma.f(series[i] ? series[i][a] : null), ...(cser ? [ma.f(cser[i] ? cser[i][a] : null)] : []), mb.f(series[i] ? series[i][b] : null)]))}
        <p class="ss-cap">${cser ? `Each column sits next to the matching ${cmpName.toLowerCase()} column. ` : ''}${['Week', 'Month', 'Quarter'].includes(av.grain) ? 'The first and last columns can cover part of a period. ' : ''}Click a column to drill in.</p>`;
    }
    return this.tile(tile, title, INFO.trend, body, { cls: 'c12', head, xfTile: tile, sub });
  }

  // ---------- Pacing tiles
  renderPacingKpis() {
    const p = this.d.pkpi;
    // The six cards follow the Metric Set, in the same order as the segment rows.
    const keys = (METRIC_SETS.find(s => s.v === this.metricSet) || METRIC_SETS[0]).keys;
    const head = html`<div class="ss-sect"><h2>Pacing snapshot${this.info(INFO.pkpi)}</h2></div>`;
    if (this.d.err && this.d.err.loadPkpi) return html`${head}<div class="ss-empty" role="alert"><b>Snapshot could not load.</b><span>${this.d.err.loadPkpi}</span></div>`;
    if (!p) return html`${head}<div class="ss-kgrid">${keys.map(() => html`<article class="ss-kpi ss-loading"><div class="ss-kh"><h4>&nbsp;</h4></div><div class="ss-kv">…</div></article>`)}</div>`;
    if (!p.cur || (p.cur.spend === 0 && p.cur.clicks === 0)) return html`${head}${this.emptyState('No data in this period', 'Try a wider date range.')}`;
    // Same n/a rules as the segment rows: revenue metrics without revenue tracked, view-through without any view-through
    // conversions; impression share, lost IS and click share are Paid Search measures and come back empty without it.
    const hasRev = p.cur.rev > 0 || (p.prev && p.prev.rev > 0);
    const hasVtc = p.cur.vtc > 0 || (p.prev && p.prev.vtc > 0);
    const naOf = k => (METRICS[k].value && !hasRev) || (k === 'vtc' && !hasVtc) || (METRICS[k].kind === 'share' && nz(p.cur[k]) && (!p.prev || nz(p.prev[k])));
    return html`${head}<div class="ss-kgrid">${keys.map((k, i) => {
      const mt = METRICS[k];
      const na = naOf(k);
      const cur = na ? null : cvz(k, p.cur[k], p.cur.conv);
      const cmp = na || !p.prev ? null : cvz(k, p.prev[k], p.prev.conv);
      const fmt = v => (na ? 'n/a' : mt.f(v));
      const low = lowVol(k, p.cur.conv) && !nz(cur);
      const d = delta(k, cur, cmp);
      if (low) d.c = '';
      const st = p.prev && !na ? changeStatus(k, cur, cmp, p.cur.clicks) : null;
      const vals = na ? [] : [...p.daily.keys()].sort().map(x => p.daily.get(x)[k]);
      // A click opens the metric detail with no segment filter (every segment), like a scorecard of a segment row.
      const on = !!this.sg.sel && this.sg.sel.k === k && this.sg.sel.seg == null;
      const pick = () => this.selectMetric(k, null);
      return html`<article class="ss-kpi ss-kpick ${on ? 'sel' : ''}" role="button" tabindex="0" aria-pressed=${on} aria-label=${`${mt.l}, all segments: open the detail`}
        @click=${e => { if (!e.target.closest('.ss-info')) pick(); }} @keydown=${e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(); } }}><div class="ss-kh"><h4>${mt.l}${this.info(k === 'is' ? `${metricTip(k)} ${IS_WEIGHT_NOTE}` : metricTip(k))}</h4></div>
        <div class="ss-kv${low ? ' lowv' : ''}" title=${na ? '' : exactOf(k, cur)}>${fmt(cur)}${low ? this.lowTag() : nothing}</div>
        <dl class="ss-kdl"><dt>Comparison</dt><dd title=${na ? '' : exactOf(k, cmp)}>${fmt(cmp)}</dd><dt>Change</dt><dd>${this.chg(absTxt(k, d.abs), d.c)}</dd><dt>% change</dt><dd>${this.chg(pctTxt(d.pct), d.c)}</dd></dl>
        <div class="ss-kc">${this.statusPill(st, low ? null : k)}</div>
        <div class="ss-mini" .innerHTML=${na ? '' : miniChart(SPARK_KIND[k] || 'area', vals, `p${k}${i}`)}></div></article>`;
    })}</div>${keys.includes('roas') && hasRev && p.roasPubs ? html`<p class="ss-cap">ROAS counts only the platforms that report revenue in this period (${p.roasPubs.join(', ') || 'none'}).</p>` : nothing}`;
  }

  // ----- Deep Dive data
  hasValue() {
    if (!SHOW_REVENUE) return false;
    const c = this.d.dctx && this.d.dctx.cur;
    return c ? [...c.values()].some(x => x.m.rev > 0) : true;
  }

  async campM(tile, g) {
    const rows = await this.qm([f('campaign'), f('channel'), f('media_channel'), ...this.metricFields], this.filtersFor(tile, { g }), [`${f('total_cost')} desc`], '500');
    return new Map(rows.map(r => [String(r[f('campaign')] ?? '(none)'), { m: this.rowM(r), channel: r[f('channel')], media: r[f('media_channel')] }]));
  }

  async dimsM(tile, gran, dims, g, { extra = {}, expr = '', limit = '500' } = {}) {
    const fl = dims.map(d => f(d));
    const rows = await this.qm([...fl, ...this.metricFields], this.filtersFor(tile, { g, gran, extra }), [`${f('total_cost')} desc`], limit, expr);
    return new Map(rows.map(r => { const labels = fl.map(x => (r[x] == null || r[x] === '' ? '(none)' : String(r[x]))); return [labels.join('\u0001'), { labels, m: this.rowM(r) }]; }));
  }

  // `opt` (keyword search only): extra filters or a filter expression and a row limit, applied to both periods; `still` drops
  // a result that a newer search has replaced.
  async loadDims(tile, gran, dims, tok, opt = {}, still = null) {
    const w = this.win;
    const [cur, prev] = await Promise.all([this.dimsM(tile, gran, dims, [w.s, w.e], opt), w.cmp.g ? this.dimsM(tile, gran, dims, w.cmp.g, opt) : null]);
    if (tok !== this.tok || (still && !still())) return;
    this.setD({ [tile]: { cur, prev, dims, search: opt.search || '' } });
  }

  async loadDctx(tok) {
    const w = this.win;
    const [cur, prev] = await Promise.all([this.campM('dctx', [w.s, w.e]), w.cmp.g ? this.campM('dctx', w.cmp.g) : null]);
    if (tok !== this.tok) return;
    this.setD({ dctx: { cur, prev } });
  }

  loadDag(tok) { return this.loadDims('dag', GRAN, ['ad_group', 'campaign'], tok); }

  // Keyword view with a search term: server-side, case-insensitive (filter expression), every match, both periods.
  // If the filter expression is refused, a %term% keyword filter takes over for the rest of the session.
  async loadDkw(tok) {
    const byKw = this.vc.dkw.dim !== 'match';
    const dims = byKw ? ['keyword', 'match_type_label', 'publisher'] : ['match_type_label'];
    const term = byKw ? this.kwTerm : '';
    if (!term) return this.loadDims('dkw', 'Keyword', dims, tok);
    const opt = { limit: String(KW_SEARCH_LIMIT), search: term };
    const still = () => this.kwTerm === term && this.vc.dkw.dim !== 'match';
    if (!this._kwExprOff) {
      try { return await this.loadDims('dkw', 'Keyword', dims, tok, { ...opt, expr: kwExpr(term) }, still); } catch (e) { this._kwExprOff = true; }
    }
    return this.loadDims('dkw', 'Keyword', dims, tok, { ...opt, extra: { [f('keyword')]: kwLike(term) } }, still);
  }

  // The applied keyword search: at least 2 characters, else none.
  get kwTerm() { const t = String((this.vc.dkw && this.vc.dkw.q) || '').trim(); return t.length >= 2 ? t : ''; }

  applyKwSearch(v) {
    clearTimeout(this._kwT);
    const before = this.kwTerm;
    this.vc = { ...this.vc, dkw: { ...this.vc.dkw, q: v } };
    if (this.kwTerm !== before) this.reloadTile('dkw');
  }

  kwSearchBox() {
    const q = this.vc.dkw.q || '';
    // Searching: the rows on screen are not yet the rows of the term in the box (John 31).
    const busy = this.d.dkw ? (this.d.dkw.search || '') !== this.kwTerm : !!this.kwTerm;
    return html`<div class="ss-kwwrap"><label class="ss-kwq${busy ? ' busy' : ''}" aria-busy=${busy ? 'true' : 'false'}><span class="ss-sr">Search keywords</span><input type="text" placeholder="Search keywords (contains)" .value=${q}
      @input=${e => { const val = e.target.value; clearTimeout(this._kwT); this._kwT = setTimeout(() => this.applyKwSearch(val), 300); }}
      @keydown=${e => { if (e.key === 'Enter') this.applyKwSearch(e.target.value); }} />${q ? html`<button type="button" aria-label="Clear the keyword search"
      @click=${e => { const i = e.currentTarget.parentElement.querySelector('input'); if (i) i.value = ''; this.applyKwSearch(''); }}>×</button>` : nothing}${busy ? html`<span class="ss-kwbusy" role="status"><i aria-hidden="true"></i>Searching…</span>` : nothing}</label><span class="ss-kwnote">Filters this table</span></div>`;
  }

  loadDst(tok) { return this.loadDims('dst', 'Search Term', this.vc.dst.dim === 'intent' ? ['query_intent'] : ['search_term', 'query_intent'], tok); }

  loadDint(tok) { return this.loadDims('dint', 'Search Term', ['query_intent'], tok); }

  loadDmt(tok) { return this.loadDims('dmt', 'Keyword', ['match_type_label'], tok); }


  loadDdev(tok) { return this.loadDims('ddev', GRAN, ['device_group'], tok); }


  async loadDcov(tok) {
    const w = this.win;
    const wk = [this.meta.dataEnd - 7 * 16 * DAY + DAY, this.meta.dataEnd];
    const [cur, prev, weeks] = await Promise.all([this.totalsM('dcov', [w.s, w.e]), w.cmp.g ? this.totalsM('dcov', w.cmp.g) : null, this.bucketsM('dcov', wk, 'Week')]);
    if (tok !== this.tok) return;
    this.setD({ dcov: { cur, prev, weeks } });
  }

  // Impression share by segment (moved from Strategic, Reid 2026-12-01): the same campaign rows as Strategic's loadSeg, but
  // with every Deep Dive filter (Account, Campaign type, Campaign, focus, cross-filters). Grouped by segments() on render,
  // so changing Segment by on Strategic regroups it without a reload.
  async loadDcovs(tok) {
    const w = this.win;
    const run = g => this.q([f('campaign'), f('media_channel'), f('publisher'), ...this.segFields], this.filtersFor('dcovs', { g }), [`${f('total_cost')} desc`], '5000');
    const [cur, cmp] = await Promise.all([run([w.s, w.e]), w.cmp.g ? run(w.cmp.g) : []]);
    if (tok !== this.tok) return;
    this.setD({ dcovs: { cur, cmp, weekly: [] } });
  }

  // Tab 3 focus: a segment or one campaign. It filters every tile of the tab and leaves the global filters alone.
  async setFocus(fx) {
    this.fx = fx;
    this.xp = { ...this.xp, pick: null };
    await this.refresh('deep'); // the focus narrows the Campaign Deep Dive tiles only
  }

  async focusCampaign(name) {
    this.menu = null;
    await this.setFocus({ type: 'campaign', name });
  }

  async drillInto(seg) {
    this.menu = null;
    this.tab = 'why';
    await this.setFocus({ type: 'segment', name: seg.name, position: this.segLabel, campaigns: [...seg.campaigns] });
    window.scrollTo?.({ top: 0 });
  }

  // One campaign: exactly one in the Campaign filter, or a campaign focus chip.
  get singleCamp() {
    const c = campList(this.applied.campaign);
    if (c.length === 1) return c[0];
    return this.fx && this.fx.type === 'campaign' ? this.fx.name : '';
  }

  // ----- Deep Dive tiles
  // Keywords and search terms exist for Search campaigns only (not Performance Max, Paid Social or Programmatic).
  // null when the campaign is not in the loaded campaign list (then the drill stays offered).
  campHasKw(name) {
    const c = this.d.dctx && this.d.dctx.cur && this.d.dctx.cur.get(String(name));
    return c ? c.channel === 'Search' : null;
  }

  get searchInScope() {
    const c = this.d.dctx && this.d.dctx.cur;
    return c ? [...c.values()].some(x => x.channel === 'Search') : true;
  }

  // One generic table tile: a breakdown, a measure with a cell bar, change versus comparison and context columns.
  renderDimTile(o) {
    const dd = this.d[o.id];
    const hv = this.hasValue();
    const v = this.vc[o.id];
    const blocked = !!o.convFact && this.hasSel;
    const mOpts = visibleKeys(o.measures).map(k => ({ v: k, l: METRICS[k].l, dis: blocked && CONV_KEYS.includes(k) ? CONV_NA : METRICS[k].value && !hv ? 'No conversion value reported' : null }));
    const pm = mOpts.find(x => x.v === v.m && !x.dis) ? v.m : mOpts[0].v;
    const view = o.dims ? (o.dims.find(x => x.v === v.dim && !x.dis) ? v.dim : o.dims[0].v) : null;
    const searchable = !!(o.search && view === o.search.view);
    const sq = searchable ? o.search.term() : '';
    const head = html`<div class="ss-vc">${searchable ? o.search.box() : nothing}${o.dims ? this.vsel('View by', o.dimTip, view, o.dims, x => this.setVC(`${o.id}.dim`, x)) : nothing}${this.vsel('Measure', 'The metric shown as a bar and compared with the comparison period.', pm, mOpts, x => this.setVC(`${o.id}.m`, x))}</div>`;
    let body;
    if (!dd) body = html`<div class="ss-sk">Loading…</div>`;
    else {
      const rows = [...dd.cur.values()].map(r => ({ labels: r.labels, name: o.nameOf(r.labels, view), m: r.m, p: dd.prev ? (dd.prev.get(r.labels.join('\u0001')) || {}).m || null : null }))
        .filter(r => r.m.spend > 0 || r.m.imps > 0).filter(r => !nz(r.m[pm]));
      const searching = !!o.search && (dd.search || '') !== sq; // the rows on screen are from before the latest search
      if (!rows.length) body = sq && !searching ? this.emptyState(`No keyword contains "${sq}"`, 'The search reads the keyword text within the current date range and filters. Try a shorter term.') : this.emptyState('No data for this selection', o.emptyHint || 'Try a wider date range or clear the campaign filter.');
      else {
        const max = Math.max(...rows.map(r => r.m[pm] || 0), 1e-9);
        const nKw = new Set(rows.map(r => r.labels[0])).size;
        const lim = o.limit || 15;
        const capTxt = searching ? (sq ? `Searching keywords for "${sq}"… ` : 'Loading every keyword… ')
          : sq ? `${nKw} keyword${nKw === 1 ? '' : 's'} contain${nKw === 1 ? 's' : ''} "${sq}"${rows.length !== nKw ? ` (${rows.length} rows by match type and publisher)` : ''} · part of the keyword total. Click a column header to sort. `
            : rows.length > lim ? `Showing ${lim} of ${rows.length} rows; click a column header to sort. ` : 'Click a column header to sort. ';
        const ctx = o.ctx.filter(k => k !== pm && showMetric(k) && (!METRICS[k].value || hv) && !(blocked && CONV_KEYS.includes(k)));
        const extra = o.extra ? o.extra(view) : [];
        const open = (e, r) => this.openMenu(e, `${esc(o.dimLabel(view))} <b>${esc(r.name)}</b>`, { title: r.name, tile: o.id, g: [this.win.s, this.win.e], extra: o.filters(view, r.labels), skip: o.skip(view), noKw: o.kwOf ? o.kwOf(r.labels) === false : false }, null);
        const val = (r, k) => (k === 'name' ? r.name : k === '__m' ? r.m[pm] : k === '__lc' ? leadsDelta(r).pct : r.m[k]);
        const leads = !blocked; // keyword and search term rows cannot carry leads
        const after = leads && ctx.includes('conv'); // Change sits right after the leads column
        body = html`<div class="ss-tw"><table><thead><tr>${this.th(o.id, 'name', o.dimLabel(view), 'l')}${extra.map(x => html`<th class="l">${x.h}</th>`)}${this.th(o.id, '__m', METRICS[pm].l, 'selm')}${this.vsTh(pm)}${after ? nothing : this.changeTh(leads)}${ctx.map(k => html`${this.th(o.id, k, METRICS[k].l, 'ctx')}${k === 'conv' && leads ? html`${this.leadsTh(o.id)}${this.changeTh(true)}` : nothing}`)}</tr></thead>
          <tbody class="num">${(sq && !searching ? this.rowsOf(o.id, this.sortList(o.id, rows, val), lim) : this.sortList(o.id, rows, val).slice(0, lim)).map(r => {
    const v = cvz(pm, r.m[pm], r.m.conv);
    const pv = r.p ? cvz(pm, r.p[pm], r.p.conv) : null;
    const dl = delta(pm, v, pv);
    const low = lowVol(pm, r.m.conv) && !nz(v);
    const st = r.p ? changeStatus(pm, v, pv, r.m.clicks) : null;
    return html`<tr class="hit" tabindex="0" @click=${e => open(e, r)} @keydown=${e => this.rowKey(e, () => open)(r)}>
            <td class="l name" title=${r.name}>${r.name}</td>${extra.map(x => html`<td class="l ex" title=${x.f(r.labels)}>${x.f(r.labels)}</td>`)}<td class="selm${low ? ' lowv' : ''}" title=${nz(v) ? '' : exactOf(pm, v)}><span class="cell"><b style="width:${Math.max(0, (100 * (v || 0)) / max).toFixed(0)}%"></b></span>${METRICS[pm].f(v)}${low ? this.lowDot() : nothing}</td>
            <td>${this.chg(dl.t, low ? '' : dl.c)}</td>${after ? nothing : html`<td class="l">${leads ? this.leadsStatus(r) : this.statusPill(st, low ? null : pm)}</td>`}${ctx.map(k => html`${this.mcell(k, r.m[k], r.m.conv, 'ctx')}${k === 'conv' && leads ? html`${this.leadsCell(r)}<td class="l">${this.leadsStatus(r)}</td>` : nothing}`)}</tr>`;
  })}</tbody></table></div>
          ${blocked ? html`<p class="ss-warn">⚠ ${this.convLabel()} can’t be split by keyword or search term, so conversion metrics are hidden in this table.</p>` : nothing}${sq && !searching ? this.moreRows(o.id, rows.length, lim) : nothing}<p class="ss-cap">${o.cap || ''}${capTxt}Click a row to drill in.</p>`;
      }
    }
    return this.tile(o.id, o.title, o.tip, body, { cls: o.cls || 'c12', head, xfTile: o.id, sub: o.sub });
  }

  renderDctx() {
    const c = this.d.dctx;
    const hv = this.hasValue();
    const single = this.singleCamp;
    const nSel = campList(this.applied.campaign).length;
    const several = !single && nSel > 1 ? nSel : 0;
    let body;
    if (!c) body = html`<div class="ss-sk">Loading…</div>`;
    else if (single) {
      const cur = c.cur.get(single);
      const prev = c.prev ? c.prev.get(single) : null;
      if (!cur) body = this.emptyState('No data for this campaign', 'The selected campaign has no rows in this range.');
      else {
        const keys = ['spend', 'clicks', 'conv', 'cpa', hv ? 'roas' : 'cvr', 'is'];
        body = html`<div class="ss-camphead">${keys.map(k => { const v = cvz(k, cur.m[k], cur.m.conv); const low = lowVol(k, cur.m.conv) && !nz(v); const d = delta(k, v, prev ? cvz(k, prev.m[k], prev.m.conv) : null); return html`<div><b>${METRICS[k].l}</b><span class="num${low ? ' lowv' : ''}" title=${nz(v) ? '' : exactOf(k, v)}>${METRICS[k].f(v)}${low ? this.lowTag() : nothing}</span> <em>${this.chg(d.t, low ? '' : d.c)}</em></div>`; })}</div>
          <p class="ss-cap">${cur.channel || ''} campaign. ${campList(this.applied.campaign).length ? 'Clear the Campaign filter above to see every campaign again.' : 'Clear the focus chip to see every campaign again.'}</p>`;
      }
    } else {
      const rows = [...c.cur].map(([name, r]) => ({ name, m: r.m, channel: r.channel, media: r.media, p: c.prev && c.prev.get(name) ? c.prev.get(name).m : null })).filter(r => r.m.spend > 0).sort((a, b) => b.m.spend - a.m.spend);
      if (!rows.length) body = this.emptyState('No data for this selection', 'Try a wider date range or clear the filters.');
      else {
        const max = Math.max(...rows.map(r => r.m.spend), 1e-9);
        const xfOn = this.xfOn.dctx !== false;
        const open = (e, r) => this.openMenu(e, `Campaign <b>${esc(r.name)}</b>`, { title: r.name, tile: 'dctx', g: [this.win.s, this.win.e], extra: { [f('campaign')]: lookerValue(r.name) }, skip: ['campaign'], noKw: r.channel !== 'Search' }, xfOn ? { field: 'campaign', value: r.name } : null, { label: 'Focus on this campaign', note: 'Filters every tile of this tab to the campaign', run: () => this.focusCampaign(r.name) });
        const cols = ['clicks', 'conv', 'cpa', hv ? 'roas' : 'cvr', 'is'];
        const val = (r, k) => (k === 'name' ? r.name : k === 'type' ? r.media || '' : k === '__m' ? r.m.spend : k === '__lc' ? leadsDelta(r).pct : r.m[k]);
        body = html`<div class="ss-tw"><table><thead><tr>${this.th('dctx', 'name', 'Campaign', 'l')}${this.th('dctx', 'type', 'Channel', 'l')}${this.th('dctx', '__m', 'Spend', 'selm')}${this.vsTh('spend')}${cols.map(k => html`${this.th('dctx', k, METRICS[k].l, 'ctx')}${k === 'conv' ? html`${this.leadsTh('dctx')}${this.changeTh()}` : nothing}`)}</tr></thead>
          <tbody class="num">${this.rowsOf('dctx', this.sortList('dctx', rows, val)).map(r => {
    const dl = delta('spend', r.m.spend, r.p && r.p.spend);
    return html`<tr class="hit" tabindex="0" @click=${e => open(e, r)} @keydown=${e => this.rowKey(e, () => open)(r)}><td class="l name" title=${r.name}>${r.name}</td><td class="l">${r.media || '—'}</td>
            <td class="selm" title=${exactOf('spend', r.m.spend)}><span class="cell"><b style="width:${((100 * r.m.spend) / max).toFixed(0)}%"></b></span>${usdC(r.m.spend)}</td><td>${this.chg(dl.t, dl.c)}</td>${cols.map(k => html`${this.mcell(k, r.m[k], r.m.conv, 'ctx')}${k === 'conv' ? html`${this.leadsCell(r)}<td class="l">${this.leadsStatus(r)}</td>` : nothing}`)}</tr>`;
  })}</tbody></table></div>${this.moreRows('dctx', rows.length)}<p class="ss-cap">Click a column header to sort. Select a row to drill, cross-filter or focus on one campaign. ${rows.length} campaigns with spend.${several ? ` The Campaign filter selects ${several} campaigns; every tile of this tab adds them up.` : ''}</p>`;
      }
    }
    return this.tile('dctx', single ? single : several ? `${several} selected campaigns` : `All campaigns in scope`, 'Every campaign in the selection with its spend and change against the comparison period. Use “Focus on this campaign” on a row to show just that campaign on every tile.', body, { cls: 'c12', xfTile: 'dctx', sub: single ? 'The selected campaign against the comparison period' : several ? 'The campaigns in the Campaign filter, each against the comparison period' : 'Set the Campaign filter, or use "Focus on this campaign" on a row, to diagnose one campaign.' });
  }

  renderDag() {
    const single = this.singleCamp;
    return this.renderDimTile({
      id: 'dag', title: 'Ad group performance', tip: 'Spend and results by ad group against the comparison period. Ad groups add up to the campaign totals.', sub: 'Which ad groups carry the result and the change?',
      measures: ['spend', 'clicks', 'conv', 'cpa', 'rev', 'roas', 'ctr', 'cvr'], ctx: ['spend', 'clicks', 'conv', 'cpa', 'roas', 'ctr'],
      dimLabel: () => 'Ad group', nameOf: l => l[0], extra: () => (single ? [] : [{ h: 'Campaign', f: l => l[1] }]),
      filters: (view, l) => ({ [f('ad_group')]: lookerValue(l[0]), ...(l[1] !== '(none)' ? { [f('campaign')]: lookerValue(l[1]) } : {}) }), skip: () => ['adgroup'],
      kwOf: l => this.campHasKw(l[1]),
    });
  }

  renderDkw() {
    if (!this.searchInScope) return nothing; // keywords exist for Search campaigns only
    return this.renderDimTile({
      id: 'dkw', convFact: true, title: 'Keyword performance', tip: 'Spend and results by keyword or match type. Search ads on Google Ads and Microsoft Ads only, so totals can differ from campaign totals.', sub: 'Which keywords and match types drive the result?',
      measures: ['spend', 'clicks', 'conv', 'cpa', 'rev', 'roas', 'ctr', 'cvr'], ctx: ['spend', 'clicks', 'conv', 'cpa', 'roas', 'ctr'],
      dims: [{ v: 'keyword', l: 'Keyword' }, { v: 'match', l: 'Match type' }], dimTip: 'Show the table by keyword or by match type.',
      dimLabel: v => (v === 'match' ? 'Match type' : 'Keyword'), nameOf: (l, v) => l[0], extra: v => (v === 'match' ? [] : [{ h: 'Match', f: l => l[1] }, { h: 'Publisher', f: l => l[2] }]),
      filters: (v, l) => (v === 'match' ? { [f('match_type_label')]: lookerValue(l[0]) } : { [f('keyword')]: lookerValue(l[0]), ...(l[1] !== '(none)' ? { [f('match_type_label')]: lookerValue(l[1]) } : {}), ...(l[2] && l[2] !== '(none)' ? { [f('publisher')]: lookerValue(l[2]) } : {}) }), skip: v => (v === 'match' ? [] : ['keyword']),
      cap: 'Search ads on Google Ads and Microsoft Ads only. ',
      search: { view: 'keyword', term: () => this.kwTerm, box: () => this.kwSearchBox() },
    });
  }

  renderDst() {
    return this.renderDimTile({
      id: 'dst', convFact: true, title: 'Search term performance', tip: 'The searches that triggered the ads, with their spend and results. Search ads on Google Ads only, so totals can differ from campaign totals.', sub: 'Which queries drive spend and conversions?',
      measures: ['spend', 'clicks', 'conv', 'cpa', 'rev', 'roas', 'cvr'], ctx: ['spend', 'clicks', 'conv', 'cpa', 'roas'],
      dims: [{ v: 'term', l: 'Search term' }, { v: 'intent', l: 'Query intent' }], dimTip: 'Show the table by search term or by search intent.',
      dimLabel: v => (v === 'intent' ? 'Query intent' : 'Search term'), nameOf: l => l[0], extra: v => (v === 'intent' ? [] : [{ h: 'Intent', f: l => l[1] }]),
      filters: (v, l) => (v === 'intent' ? { [f('query_intent')]: lookerValue(l[0]) } : { [f('search_term')]: lookerValue(l[0]) }), skip: v => (v === 'intent' ? [] : ['term']),
      cap: 'Search ads on Google Ads only. ',
    });
  }

  renderDint() {
    const dd = this.d.dint;
    const hv = this.hasValue();
    const keys = visibleKeys(['spend', 'clicks', 'conv', 'rev', 'cpa', 'roas', 'cvr']);
    const mOpts = keys.map(k => ({ v: k, l: METRICS[k].l, dis: this.hasSel && CONV_KEYS.includes(k) ? CONV_NA : METRICS[k].value && !hv ? 'No conversion value reported' : null }));
    const pm = mOpts.find(o => o.v === this.vc.dint.m && !o.dis) ? this.vc.dint.m : 'spend';
    const head = html`<div class="ss-vc">${this.vsel('Measure', 'Totals such as spend show as shares; rates such as CPA show as a value per kind of search.', pm, mOpts, v => this.setVC('dint.m', v))}</div>`;
    const additive = ADDITIVE.includes(pm);
    let body;
    if (!dd) body = html`<div class="ss-sk">Loading…</div>`;
    else {
      const rows = [...dd.cur.values()].map(r => ({ name: r.labels[0], m: r.m, p: dd.prev ? (dd.prev.get(r.labels[0]) || {}).m || null : null })).filter(r => r.m.spend > 0 && !nz(r.m[pm])).sort((a, b) => b.m[pm] - a.m[pm]);
      if (!rows.length) body = this.emptyState('No data for this selection', 'Try a wider date range or clear the campaign filter.');
      else {
        const open = (e, r) => this.openMenu(e, `Query intent <b>${esc(r.name)}</b>`, { title: r.name, tile: 'dint', g: [this.win.s, this.win.e], extra: { [f('query_intent')]: lookerValue(r.name) }, skip: [] }, null);
        if (additive) {
          const tot = rows.reduce((s, r) => s + r.m[pm], 0);
          const ptot = dd.prev ? rows.reduce((s, r) => s + ((r.p && r.p[pm]) || 0), 0) : 0;
          const items = rows.map(r => ({ name: r.name, v: r.m[pm], share: pct(r.m[pm] / tot, 0), label: `${METRICS[pm].f(r.m[pm])} · ${pct(r.m[pm] / tot, 1)}` }));
          body = html`<div class="ss-bubwrap"><div class="ss-svg ss-bub" @click=${e => { const el = e.target.closest('[data-i]'); if (el) open(e, rows[+el.dataset.i]); }} .innerHTML=${bubbleSvg(items)}></div>
            <ul class="ss-dleg">${rows.map((r, i) => { const sh = r.m[pm] / tot; const ps = ptot && r.p ? r.p[pm] / ptot : null; const d = ps == null ? null : 100 * (sh - ps); return html`<li @click=${e => open(e, r)}><i style="background:${PALETTE[i % PALETTE.length]}"></i><span class="n" title=${r.name}>${r.name}</span><b>${METRICS[pm].f(r.m[pm])}</b><em>${pct(sh, 1)}${d == null ? '' : html` <small class="${Math.abs(d) < 0.05 ? '' : d > 0 ? 'good' : 'bad'}">${Math.abs(d) < 0.05 ? '0 pts' : `${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(1)} pts`}</small>`}</em></li>`; })}</ul></div>
            <p class="ss-cap">Share of ${METRICS[pm].l.toLowerCase()} by kind of search, with the change in share versus the comparison period.</p>`;
        } else {
          const hasCmp = !!this.win.cmp.g;
          body = html`<div class="ss-lg"><span><i class="c1"></i>${METRICS[pm].l}</span>${hasCmp ? html`<span><i class="c2"></i>Comparison</span>` : nothing}</div>
            <div class="ss-svg" @click=${e => { const el = e.target.closest('[data-i]'); if (el) open(e, rows[+el.dataset.i]); }} .chart=${W => combo({ W, H: 240, aria: 'Query intent', labels: rows.map(r => r.name), allLabels: true, bars: rows.map(r => r.m[pm]), bars2: hasCmp ? rows.map(r => (r.p ? r.p[pm] : null)) : null, lfmt: axisFmt(pm), rfmt: () => '', lint: isCount(pm), akey: pm })}></div>
            ${this.srTable('Query intent', ['Intent', METRICS[pm].l, ...(hasCmp ? ['Comparison'] : [])], rows.map(r => [r.name, METRICS[pm].f(r.m[pm]), ...(hasCmp ? [METRICS[pm].f(r.p ? r.p[pm] : null)] : [])]))}
            <p class="ss-cap">${METRICS[pm].l} is a rate, so it is shown per kind of search rather than as a share.</p>`;
        }
      }
    }
    return this.tile('dint', 'Query intent mix', 'What share of the measure each kind of search takes, such as brand searches. Search ads on Google Ads only.', body, { cls: this.searchInScope ? 'c6' : 'c12', head, xfTile: 'dint', sub: additive ? `What share of ${METRICS[pm].l.toLowerCase()} does each intent take?` : `How does ${METRICS[pm].l} differ by intent?` });
  }

  renderDmt() {
    if (!this.searchInScope) return nothing; // match types exist for Search campaigns only
    const dd = this.d.dmt;
    const hv = this.hasValue();
    const keys = visibleKeys(['spend', 'clicks', 'conv', 'cpa', 'roas', 'ctr', 'cvr']);
    const mOpts = keys.map(k => ({ v: k, l: METRICS[k].l, dis: this.hasSel && CONV_KEYS.includes(k) ? CONV_NA : METRICS[k].value && !hv ? 'No conversion value reported' : null }));
    const pm = mOpts.find(o => o.v === this.vc.dmt.m && !o.dis) ? this.vc.dmt.m : 'spend';
    const head = html`<div class="ss-vc">${this.vsel('Measure', 'The metric compared across exact, phrase and broad match.', pm, mOpts, v => this.setVC('dmt.m', v))}</div>`;
    let body;
    if (!dd) body = html`<div class="ss-sk">Loading…</div>`;
    else {
      const rows = [...dd.cur.values()].map(r => ({ name: r.labels[0], m: r.m, p: dd.prev ? (dd.prev.get(r.labels[0]) || {}).m || null : null })).filter(r => r.m.spend > 0 && !nz(r.m[pm])).sort((a, b) => b.m.spend - a.m.spend);
      if (!rows.length) body = this.emptyState('No data for this selection', 'Try a wider date range or clear the campaign filter.');
      else {
        const hasCmp = !!this.win.cmp.g;
        const open = (e, r) => this.openMenu(e, `Match type <b>${esc(r.name)}</b>`, { title: r.name, tile: 'dmt', g: [this.win.s, this.win.e], extra: { [f('match_type_label')]: lookerValue(r.name) }, skip: [] }, null);
        body = html`<div class="ss-lg"><span><i class="c1"></i>Current</span>${hasCmp ? html`<span><i class="c2"></i>Comparison</span>` : nothing}</div>
          <div class="ss-svg" @click=${e => { const el = e.target.closest('[data-i]'); if (el) open(e, rows[+el.dataset.i]); }} .chart=${W => combo({ W, H: 240, aria: 'Match type', labels: rows.map(r => r.name), allLabels: true, bars: rows.map(r => r.m[pm]), bars2: hasCmp ? rows.map(r => (r.p ? r.p[pm] : null)) : null, lfmt: axisFmt(pm), rfmt: () => '', lint: isCount(pm), akey: pm })}></div>
          ${this.srTable('Match type performance', ['Match type', METRICS[pm].l, ...(hasCmp ? ['Comparison'] : [])], rows.map(r => [r.name, METRICS[pm].f(r.m[pm]), ...(hasCmp ? [METRICS[pm].f(r.p ? r.p[pm] : null)] : [])]))}
          <p class="ss-cap">Search ads on Google Ads and Microsoft Ads only.</p>`;
      }
    }
    return this.tile('dmt', 'Match type performance', 'How exact, phrase and broad match keywords compare on the selected measure. Search ads only.', body, { cls: 'c6', head, xfTile: 'dmt', sub: 'How do exact, phrase and broad compare?' });
  }

  renderDcov() {
    const c = this.d.dcov;
    const opts = [
      { v: 'is', l: 'Search impr. share' }, { v: 'rl', l: 'Lost IS (rank)' }, { v: 'bl', l: 'Lost IS (budget)' },
    ];
    const k = opts.find(o => o.v === this.vc.dcov.m && !o.dis) ? this.vc.dcov.m : 'is';
    const head = html`<div class="ss-vc">${this.vsel('Highlight', 'The share drawn in bold on the weekly chart.', k, opts, v => this.setVC('dcov.m', v))}</div>`;
    let body;
    if (!c) body = html`<div class="ss-sk">Loading…</div>`;
    else if (!c.cur || !c.cur.imps || nz(c.cur.is)) body = this.emptyState('No Paid Search coverage in this selection', 'Impression share is reported for search ads only (Google Ads, Microsoft Ads). Try clearing the campaign filter or cross-filters.');
    else {
      const m = c.cur;
      const wk = bucketLabels(this.meta.dataEnd - 7 * 16 * DAY + DAY, this.meta.dataEnd, 'Week');
      const wm = wk.map(l => c.weeks.get(l) || null);
      const col = { is: C.primary, rl: C.compare, bl: C.muted };
      const series = ['is', 'rl', 'bl'].map(x => ({ name: METRICS[x].l, values: wm.map(r => (r ? r[x] : null)), color: x === k ? col[x] : C.track, w: x === k ? 2.8 : 1.6, dots: x === k }));
      body = html`<div class="ss-lg">${['is', 'rl', 'bl'].map(x => html`<span><i style="background:${x === k ? col[x] : C.track};height:3px;vertical-align:3px"></i>${METRICS[x].l}</span>`)}</div>
        <div class="ss-split2"><div class="ss-svg" .chart=${W => lineChart({ W, aria: 'Coverage trend', H: 220, labels: wk.map(l => lab(parse(l))), fmt: pctAxis, tipFmt: shareF, series: series.sort((a, b) => (a.w || 0) - (b.w || 0)) })}></div>
          <div class="ss-covv"><div class="ss-svg hexs" .innerHTML=${hexSvg(m)}></div><div .innerHTML=${hexLegend(m)}></div></div></div>
        ${this.srTable('Coverage by week', ['Week of', 'Impression share', 'Lost to rank', 'Lost to budget'], wk.map((l, i) => [lab(parse(l)), METRICS.is.f(wm[i] ? wm[i].is : null), METRICS.rl.f(wm[i] ? wm[i].rl : null), METRICS.bl.f(wm[i] ? wm[i].bl : null)]))}
        ${[m.is, m.rl, m.bl].some(v => v > 1.0001) ? html`<p class="ss-warn">⚠ A share above 100% is shown as the platform reported it.</p>` : nothing}
        <p class="ss-cap">Last 16 weeks. Current period: share ${METRICS.is.f(m.is)}, rank ${METRICS.rl.f(m.rl)}, budget ${METRICS.bl.f(m.bl)}. The three shares add up to 100%.</p>`;
    }
    return this.tile('dcov', 'Search coverage, rank loss and budget loss', INFO.coverage, body, { cls: 'c12', head, xfTile: 'dcov', sub: 'Is eligible demand being lost, and to what?' });
  }

  renderDdev() {
    const dd = this.d.ddev;
    const hv = this.hasValue();
    const keys = visibleKeys(['spend', 'clicks', 'conv', 'cpa', 'cvr', 'roas', 'ctr', 'cpc']);
    const mOpts = keys.map(k => ({ v: k, l: METRICS[k].l, dis: METRICS[k].value && !hv ? 'No conversion value reported' : null }));
    const pm = mOpts.find(o => o.v === this.vc.ddev.m && !o.dis) ? this.vc.ddev.m : 'spend';
    const head = html`<div class="ss-vc">${this.vsel('Measure', 'The metric compared across devices.', pm, mOpts, v => this.setVC('ddev.m', v))}</div>`;
    let body;
    if (!dd) body = html`<div class="ss-sk">Loading…</div>`;
    else {
      const rows = [...dd.cur.values()].map(r => ({ name: r.labels[0], m: r.m, p: dd.prev ? (dd.prev.get(r.labels[0]) || {}).m || null : null })).filter(r => r.m.spend > 0 && !nz(r.m[pm])).sort((a, b) => b.m[pm] - a.m[pm]);
      if (!rows.length) body = this.emptyState('No data for this selection', 'Try a wider date range or clear the campaign filter.');
      else {
        const hasCmp = !!this.win.cmp.g;
        const xfOn = this.xfOn.ddev !== false;
        const open = (e, r) => this.openMenu(e, `Device <b>${esc(r.name)}</b>`, { title: r.name, tile: 'ddev', g: [this.win.s, this.win.e], extra: { [f('device_group')]: lookerValue(r.name) }, skip: ['device'] }, xfOn ? { field: 'device', value: r.name } : null);
        const ctx = ['spend', 'clicks', 'conv', 'cpa'].filter(k => k !== pm);
        body = html`<div class="ss-lg"><span><i class="c1"></i>Current</span>${hasCmp ? html`<span><i class="c2"></i>Comparison</span>` : nothing}</div>
          <div class="ss-svg" @click=${e => { const el = e.target.closest('[data-i]'); if (el) open(e, rows[+el.dataset.i]); }} .chart=${W => combo({ W, H: 200, aria: 'Device', labels: rows.map(r => r.name), allLabels: true, bars: rows.map(r => r.m[pm]), bars2: hasCmp ? rows.map(r => (r.p ? r.p[pm] : null)) : null, lfmt: axisFmt(pm), rfmt: () => '', lint: isCount(pm), akey: pm })}></div>
          <div class="ss-tw"><table><thead><tr><th class="l">Device</th><th class="selm">${METRICS[pm].l}</th>${this.vsTh(pm)}${ctx.includes('conv') ? nothing : this.changeTh()}${ctx.map(k => html`<th class="ctx">${METRICS[k].l}</th>${k === 'conv' ? html`${this.leadsTh()}${this.changeTh()}` : nothing}`)}</tr></thead>
          <tbody class="num">${rows.map(r => { const cv = cvz(pm, r.m[pm], r.m.conv); const cp = r.p ? cvz(pm, r.p[pm], r.p.conv) : null; const dl = delta(pm, cv, cp); return html`<tr class="hit" tabindex="0" @click=${e => open(e, r)} @keydown=${e => this.rowKey(e, () => open)(r)}><td class="l name">${r.name}</td>${this.mcell(pm, r.m[pm], r.m.conv, 'selm')}<td>${this.chg(dl.t, lowVol(pm, r.m.conv) ? '' : dl.c)}</td>${ctx.includes('conv') ? nothing : html`<td class="l">${this.leadsStatus(r)}</td>`}${ctx.map(k => html`${this.mcell(k, r.m[k], r.m.conv, 'ctx')}${k === 'conv' ? html`${this.leadsCell(r)}<td class="l">${this.leadsStatus(r)}</td>` : nothing}`)}</tr>`; })}</tbody></table></div>`;
      }
    }
    return this.tile('ddev', 'Device performance', 'How devices compare on the selected measure. Performance Max campaigns report their device as Unknown.', body, { cls: 'c12', head, xfTile: 'ddev', sub: 'How do devices compare on the selected measure?' });
  }

  // Tables show the first rows and a link for the rest, so no scroll area ever cuts a row in half.
  // Rows shown in a table (question 24): 10, 25 (default), 50 or all, chosen under the table.
  rowLimit(tile) { return (this.vc.rows && this.vc.rows[tile]) || 25; }
  rowsOf(tile, rows) { const n = this.rowLimit(tile); return n === 'all' ? rows : rows.slice(0, n); }

  moreRows(tile, total) {
    if (total <= 10) return nothing;
    const n = this.rowLimit(tile);
    const set = v => { this.vc = { ...this.vc, rows: { ...(this.vc.rows || {}), [tile]: v } }; };
    return html`<div class="ss-rowsel"><span>Rows</span>${this.seg([10, 25, 50, 'all'].map(v => ({ v, l: v === 'all' ? `All (${total})` : String(v) })), n, set, 'Rows shown')}</div>`;
  }

  // ---------- Tab 1: Are we on track?
  setSo(patch) { this.so = { ...this.so, ...patch }; }

  // Daily sums from last month (or the earliest comparison window) to the latest data, for the pacing and KPI tiles.
  async loadSday(tok) {
    const w = this.win;
    const A = this.meta.dataEnd;
    const from = Math.max(this.meta.dataMin, Math.min(w.s - w.days * DAY, w.s - 364 * DAY, addM(mStartOf(A), -2), w.s));
    const daily = await this.dailyM('sday', [from, A]);
    if (tok !== this.tok) return;
    this.setD({ sday: { daily, from } });
  }

  sumRange(g) {
    const out = zeroS();
    const m = this.d.sday && this.d.sday.daily;
    if (!m || !g) return out;
    for (let t = g[0]; t <= g[1]; t += DAY) { const r = m.get(iso(t)); if (r) DAY_SUMS.forEach(k => { out[k] += r[k] || 0; }); }
    return out;
  }

  cumulativeOf(g, len, of) {
    const out = [];
    const acc = zeroS();
    const m = this.d.sday.daily;
    for (let i = 0; i < len; i += 1) {
      const t = g[0] + i * DAY;
      if (t > g[1]) { out.push(null); continue; }
      const r = m.get(iso(t));
      if (r) DAY_SUMS.forEach(k => { acc[k] += r[k] || 0; });
      out.push(of({ ...acc }));
    }
    return out;
  }

  // The windows of the selected range: current, previous period, same period last year, and where a period-to-date range ends.
  // The Overview's window, regardless of the filter bar, because that tab answers
  // "how close are we to what was promised". The month of the latest data to date,
  // or, while that month has fewer than OVERVIEW_MIN_DAYS days of data, the last
  // complete calendar month (a one-day month would read as a false alarm).
  // The owner settings panel is for the dashboard owners only: it shows with ?owner=1 in the URL. In the
  // extension build the host passes the route (and its query) in, so that is read too.
  get ownerMode() {
    const on = s => /[?&]owner=1(&|#|$)/.test(String(s || ''));
    try { if (on(window.location.search)) return true; } catch (e) { /* no location */ }
    return on(window.DataApps && window.DataApps.__route);
  }

  overviewWin() {
    const A = this.meta.dataEnd;
    const cs = mStartOf(A);
    const days = Math.round((A - cs) / DAY) + 1;
    if (days >= OVERVIEW_MIN_DAYS) return { complete: false, s: cs, e: A, days, daysIn: new Date(mEndOf(cs)).getUTCDate(), curS: cs, curDays: days };
    const s = addM(cs, -1);
    const e = mEndOf(s);
    return { complete: true, s, e, days: new Date(e).getUTCDate(), daysIn: new Date(e).getUTCDate(), curS: cs, curDays: days };
  }

  // `ow` is the Overview window above; without it, the window follows the selected range.
  storyWin(ow = null) {
    const w = this.win;
    const A = this.meta.dataEnd;
    if (ow) {
      const pS = addM(ow.s, -1);
      // Complete month: the previous complete month. Month to date: the same days of last month.
      const prev = ow.complete ? [pS, mEndOf(pS)] : [pS, pS + (ow.days - 1) * DAY];
      return { cur: [ow.s, ow.e], prev, ly: [ow.s - 364 * DAY, ow.e - 364 * DAY], fullEnd: mEndOf(ow.s), cmp: prev, yoy: false };
    }
    const key = this.applied.range;
    const d = new Date(w.s);
    let fullEnd = w.e;
    if (w.e === A) {
      if (key === 'mtd') fullEnd = mEndOf(w.s);
      else if (key === 'qtd') fullEnd = Date.UTC(d.getUTCFullYear(), Math.floor(d.getUTCMonth() / 3) * 3 + 3, 0);
      else if (key === 'ytd') fullEnd = Date.UTC(d.getUTCFullYear(), 11, 31);
    }
    return { cur: [w.s, w.e], prev: [w.s - w.days * DAY, w.s - DAY], ly: [w.s - 364 * DAY, w.e - 364 * DAY], fullEnd, cmp: w.cmp.g, yoy: this.applied.compare === 'yoy' };
  }

  // ---------- Budget & goals from the Stokke budget sheet (explore stokke_budget_pacing), loaded once at startup.
  // If the query fails the Overview keeps "Not set" and the error is logged; nothing else depends on it.
  async loadBudgetSheet() {
    this.bsheet = { status: 'loading', rows: [], skipped: 0, err: '' };
    try {
      const raw = await this.runQuery({ explore: BS_EXPLORE, fields: BS_FIELDS.map(bsf), filters: { [bsf('is_account_level')]: 'Yes' }, sorts: [`${bsf('start_date')} asc`], limit: '5000' });
      const toNum = v => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
      const toDay = v => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.slice(0, 10)) ? parse(v.slice(0, 10)) : null);
      const txt = v => (v == null || String(v).trim() === '' ? null : String(v).trim());
      const rows = (raw || []).map(r => {
        const st = toDay(r[bsf('start_date')]);
        const en = toDay(r[bsf('end_date')]);
        const days = toNum(r[bsf('period_days')]) || (st != null && en != null ? Math.round((en - st) / DAY) + 1 : null);
        const cur = txt(r[bsf('currency')]);
        return { name: txt(r[bsf('budget_name')]), ptype: txt(r[bsf('period_type')]), s: st, e: en, days, budget: toNum(r[bsf('budget_amount')]),
          gm: null, goal: null, cur: cur ? cur.toUpperCase() : null, notes: txt(r[bsf('notes')]) };
      });
      const ok = rows.filter(r => r.s != null && r.e != null && r.e >= r.s && r.days > 0);
      this.bsheet = { status: 'ok', rows: ok, skipped: rows.length - ok.length, err: '' };
    } catch (e) {
      console.error('[Stokke] Budget sheet (stokke_budget_pacing) could not load; Overview budget stays "Not set".', e);
      this.bsheet = { status: 'error', rows: [], skipped: 0, err: String((e && e.message) || e) };
    }
  }

  // Budget and Conversions goal for the calendar month starting mS. Every account-level row whose [start, end] overlaps the
  // month adds amount × overlap days / row days (its period_days); the parts are summed. Rows in more than one currency are
  // not summed (mixed). Coverage = days of the month inside at least one row; same-name rows that overlap get a warning.
  sheetFor(mS) {
    const bs = this.bsheet;
    if (this._bsC && this._bsC.src === bs && this._bsC.mS === mS) return this._bsC.v;
    const mE = mEndOf(mS);
    const daysIn = Math.round((mE - mS) / DAY) + 1;
    const v = { status: bs ? bs.status : 'loading', mS, daysIn, used: [], budget: null, goal: null, currency: null, mixed: false, bCover: 0, gCover: 0, bDup: [], gDup: [] };
    if (bs && bs.status === 'ok') {
      bs.rows.forEach(r => {
        const a = Math.max(r.s, mS);
        const b = Math.min(r.e, mE);
        if (b < a) return;
        const ov = Math.round((b - a) / DAY) + 1;
        const share = ov / r.days;
        const convGoal = !!r.gm && r.gm.toLowerCase() === BS_GOAL_METRIC;
        v.used.push({ ...r, a, b, ov, share, convGoal, pBudget: r.budget == null ? null : r.budget * share, pGoal: convGoal && r.goal != null ? r.goal * share : null });
      });
      const cover = list => { const d = new Set(); list.forEach(u => { for (let t = u.a; t <= u.b; t += DAY) d.add(t); }); return d.size; };
      const dups = list => [...new Set(list.flatMap((u, i) => list.slice(i + 1).filter(w => u.name && w.name && cbxSameName(u.name, w.name) && u.s <= w.e && w.s <= u.e).map(() => u.name)))];
      const bRows = v.used.filter(u => u.pBudget != null);
      const gRows = v.used.filter(u => u.pGoal != null);
      const curs = [...new Set(bRows.map(u => u.cur || 'USD'))];
      v.mixed = curs.length > 1;
      v.currency = curs.length === 1 ? curs[0] : null;
      v.budget = bRows.length && !v.mixed ? bRows.reduce((t, u) => t + u.pBudget, 0) : null;
      v.goal = gRows.length ? gRows.reduce((t, u) => t + u.pGoal, 0) : null;
      v.bCover = cover(bRows);
      v.gCover = cover(gRows);
      v.bDup = dups(bRows);
      v.gDup = dups(gRows);
    }
    this._bsC = { src: bs, mS, v };
    return v;
  }

  // Budget amounts in the sheet's currency: $ for USD, otherwise the code after the number.
  bMoney(v, sh) { return v == null ? '—' : !sh || !sh.currency || sh.currency === 'USD' ? usdC(v) : `${usdC(v).replace('$', '')} ${sh.currency}`; }
  // The tooltip line for the budget and goal tiles, with a warning for overlapping same-name rows.
  sheetTip(base, dup) {
    return `${base} ${BS_INFO}${dup && dup.length ? ` Warning: ${dup.map(n => `“${n}”`).join(', ')} has overlapping rows with the same name; they are added together.` : ''}`;
  }

  // Budget pacing for the Overview month. Month to date: spend so far against a straight-line budget,
  // with a projection at the last 7 days' average. Complete month: final spend against the whole budget.
  // The monthly budget is the budget sheet's prorated total for the full month (sheetFor). Without one there is no
  // pacing, status or projection: only the spend (a made-up fallback budget would read as a real result).
  storyPacing(ow = this.overviewWin()) {
    const mS = ow.s;
    const daysIn = ow.daysIn;
    const done = ow.complete;
    const A = done ? ow.e : this.meta.dataEnd;
    const elapsed = done ? daysIn : ow.days;
    const lmS = addM(mS, -1);
    const lmE = mEndOf(lmS);
    const sh = this.sheetFor(mS);
    const budget = sh.budget;
    const hasBudget = budget != null;
    const spend = this.sumRange([mS, A]).spend;
    const expected = !hasBudget ? null : done ? budget : (budget * elapsed) / daysIn;
    const avg7 = this.sumRange([A - 6 * DAY, A]).spend / 7;
    const projected = !hasBudget ? null : done ? spend : spend + avg7 * (daysIn - elapsed);
    const ratio = expected > 0 ? spend / expected : null;
    const off = ratio == null ? null : Math.abs(ratio - 1);
    const status = off == null ? 'flat' : off <= 0.05 ? 'good' : off <= 0.15 ? 'warn' : 'bad';
    const statusText = off == null ? 'No budget set'
      : done ? (off <= 0.05 ? 'On budget' : ratio > 1 ? 'Over budget' : 'Under budget')
        : off <= 0.05 ? 'On track' : ratio > 1 ? 'Overpacing' : 'Underpacing';
    const cur = this.cumulativeOf([mS, A], daysIn, x => x.spend);
    const last = this.cumulativeOf([lmS, lmE], daysIn, x => x.spend);
    return {
      mS, lmS, sh, budget, hasBudget, spend, expected, ratio, projected, status, statusText, elapsed, daysIn, done,
      labels: Array.from({ length: daysIn }, (_, i) => lab(mS + i * DAY)),
      act: cur, curve: hasBudget ? Array.from({ length: daysIn }, (_, i) => (budget * (i + 1)) / daysIn) : null,
      proj: done || !hasBudget ? Array.from({ length: daysIn }, () => null) : Array.from({ length: daysIn }, (_, i) => (i + 1 >= elapsed ? spend + avg7 * (i + 1 - elapsed) : null)), last,
    };
  }

  // Main KPI over the selected range, against the comparison windows and the target.
  storyKpi(ow = null) {
    const sw = this.storyWin(ow);
    const key = this.so.kpi;
    const m = STORY_KPIS[key];
    const lower = METRICS[key].pol === 'down';
    // Taken from the window itself so the Overview's month-to-date view works;
    // identical to this.win when mtd is false.
    const wS = sw.cur[0];
    const wDays = Math.round((sw.cur[1] - sw.cur[0]) / DAY) + 1;
    const curS = this.sumRange(sw.cur);
    const prevS = this.sumRange(sw.prev);
    const lyS = this.sumRange(sw.ly);
    const first = this.meta.first || this.meta.dataMin;
    const cur = m.of(curS);
    const prev = sw.prev[0] >= first ? m.of(prevS) : null;
    const ly = sw.ly[0] >= first ? m.of(lyS) : null;
    const fullLen = Math.round((sw.fullEnd - wS) / DAY) + 1;
    const elapsedLen = wDays;
    const incomplete = fullLen > elapsedLen;
    // Conversions on the Overview: the budget sheet's Conversions goal for the month (prorated, see sheetFor), paced like the
    // budget: expected by day N = goal × elapsed / days in month, projected at the last 7 days' average, status from
    // value to date / expected (one-sided: more conversions is never bad).
    const sh = ow && key === 'conv' ? this.sheetFor(ow.s) : null;
    const goal = sh && sh.goal != null ? sh.goal : null;
    const avg7 = goal != null ? m.of(this.sumRange([sw.cur[1] - 6 * DAY, sw.cur[1]])) / 7 : null;
    const projected = goal != null ? (incomplete && !nz(cur) ? cur + avg7 * (fullLen - elapsedLen) : cur)
      : m.volume && incomplete && !nz(cur) ? (cur * fullLen) / elapsedLen : cur;
    const target = goal ?? (this.so.target || null);
    const expected = goal == null ? null : incomplete ? (goal * elapsedLen) / fullLen : goal;
    const baseline = target ?? (m.volume ? (prev == null ? null : prev * (incomplete ? fullLen / elapsedLen : 1)) : prev);
    const attain = goal != null ? (expected > 0 && !nz(cur) ? cur / expected : null)
      : !nz(projected) && baseline ? (lower ? baseline / projected : projected / baseline) : null;
    const status = attain == null ? 'flat' : attain >= 0.95 ? 'good' : attain >= 0.85 ? 'warn' : 'bad';
    const statusText = attain == null ? '—' : attain >= 1.05 ? 'Above target' : attain >= 0.95 ? 'On target' : 'Below target';
    const len = Math.max(fullLen, wDays);
    const cCur = this.cumulativeOf(sw.cur, len, m.of);
    const cPrev = sw.prev[0] >= first ? this.cumulativeOf(sw.prev, len, m.of) : null;
    const cLy = sw.ly[0] >= first ? this.cumulativeOf(sw.ly, len, m.of) : null;
    const lastIdx = elapsedLen - 1;
    const avgDaily = goal != null ? avg7 : m.volume && !nz(cur) ? cur / elapsedLen : null;
    return {
      key, m, sw, cur, prev, ly, projected, target, attain, sh, goal, expected, goalMode: goal != null, status, statusText, incomplete, fullLen, len,
      labels: Array.from({ length: len }, (_, i) => lab(wS + i * DAY)),
      cCur: cCur.map((v, i) => (i <= lastIdx ? v : null)), cPrev, cLy,
      tgt: target ? Array.from({ length: len }, (_, i) => (m.volume ? (target * Math.min(i + 1, fullLen)) / fullLen : target)) : null,
      proj: incomplete ? Array.from({ length: len }, (_, i) => (i >= lastIdx && i < fullLen ? (m.volume ? cCur[lastIdx] + avgDaily * (i - lastIdx) : cCur[lastIdx]) : null)) : null,
    };
  }

  storyCard(label, tip, value, exact, dLine, sub, cls = '') {
    return html`<article class="ss-kpi ss-flat ${cls}"><div class="ss-kh"><h4>${label}${tip ? this.info(tip) : nothing}</h4></div>
      <div class="ss-kv" title=${exact || ''}>${value}</div>
      ${dLine}
      <div class="ss-kc">${sub}</div></article>`;
  }

  // ---------- Overview scorecards
  // The Overview answers one question for client partners and executives: how
  // close are we to what was promised. Two cards only, no drill, no cross-filter.
  // The five separate cards that used to sit here (Spend, month pacing,
  // Projected month, KPI, KPI vs baseline) are folded into these two; the
  // comparison window and the six pacing cards moved to Strategic.
  // Exact dates of the Overview window, always shown on screen.
  overviewDates() {
    const ow = this.overviewWin();
    return `${lab(ow.s)} to ${labY(ow.e)}`;
  }

  // Plain-language label of the window; says why a complete month is shown instead of the current one.
  overviewLabel() {
    const ow = this.overviewWin();
    const name = ms => new Date(ms).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    const monthOnly = ms => new Date(ms).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
    if (!ow.complete) return `${name(ow.s)}, month to date`;
    return `${name(ow.s)} (complete month) \u2014 ${monthOnly(ow.curS)} has only ${ow.curDays} ${ow.curDays === 1 ? 'day' : 'days'} of data so far`;
  }

  scoreShell(status, heading, value, exact, line, rows, foot, bar = nothing, cls = '', chip = nothing) {
    return html`<article class="ss-kpi ss-flat ss-score c5 ss-stat ${status} ${cls} ${this.upd('sday')}">
      <div class="ss-kh"><h4>${heading}</h4></div>
      <div class="ss-kv" title=${exact || ''}>${value}</div>
      ${line}
      <dl class="ss-kdl ss-scorelist">${rows}</dl>
      ${bar}
      ${chip}
      <div class="ss-kc">${foot}</div></article>`;
  }

  // Progress bar of a value against a reference, for the two Overview scorecards. Visual only: the
  // exact values are in the hover tooltip. The scale is max(value, reference) x 1.1 so both always show.
  scoreBar({ title, valTag, value, refTag, ref, fmt, exact, color, legend }) {
    if (nz(value)) return nothing;
    const hasRef = !nz(ref);
    const mx = Math.max(value, hasRef ? ref : 0) * 1.1;
    const at = v => (mx > 0 ? Math.max(0, Math.min(100, (v / mx) * 100)) : 0);
    const marks = [{ p: 0, t: fmt(0) }, { p: at(value), t: `${valTag} ${fmt(value)}` }, ...(hasRef ? [{ p: at(ref), t: `${refTag}: ${fmt(ref)}` }] : [])].sort((a, b) => a.p - b.p);
    const tip = `${valTag}: ${exact(value)}${hasRef ? `\n${refTag}: ${exact(ref)}` : ''}`;
    return html`<div class="ss-bar" title=${tip}>
      <div class="ss-bar-h">${title}</div>
      <div class="ss-bar-t"><i class="ss-bar-f" style=${`width:${at(value).toFixed(1)}%;background:${color}`}></i>${hasRef ? html`<i class="ss-bar-m" style=${`left:${at(ref).toFixed(1)}%`}></i>` : nothing}</div>
      <div class="ss-bar-s">${marks.map(m => html`<span>${m.t}</span>`)}</div>
      ${hasRef ? html`<div class="ss-bar-l"><i></i>${legend}</div>` : nothing}</div>`;
  }

  // Spend (or the main KPI) of the previous month for the Overview: the previous complete month, or the
  // same days of last month in the month-to-date view. Null when that window starts before the data.
  prevMonthTag(ow) {
    const pS = addM(ow.s, -1);
    return { mon: MONTHS[new Date(pS).getUTCMonth()], full: new Date(pS).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }) };
  }

  scoreLoading(label) {
    return html`<article class="ss-kpi ss-flat ss-score c5 ss-loading"><div class="ss-kh"><h4>${label}</h4></div><div class="ss-kv">…</div></article>`;
  }

  scoreError(msg) {
    return html`<article class="ss-tile c5"><div class="ss-empty" role="alert"><b>This card could not load.</b><span>${msg}</span></div></article>`;
  }

  renderPaceScore() {
    if (this.d.err && this.d.err.loadSday) return this.scoreError(this.d.err.loadSday);
    if (!this.d.sday) return this.scoreLoading('Budget pacing');
    const ow = this.overviewWin();
    const pc = this.storyPacing(ow);
    const month = new Date(pc.mS).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    const arrow = t => (t === 'Overpacing' || t === 'Over budget' ? '\u25B2 ' : t === 'Underpacing' || t === 'Under budget' ? '\u25BC ' : t === 'On track' || t === 'On budget' ? '\u2713 ' : '');
    const sh = pc.sh;
    const budgetRow = html`<dt>Monthly budget</dt><dd>${this.bMoney(pc.budget, sh)}</dd>`;
    const bTip = this.sheetTip(STORY_INFO.budget, sh.bDup);
    const covNote = pc.hasBudget && sh.bCover < sh.daysIn ? ` Budget covers ${sh.bCover} of ${sh.daysIn} days of this month.` : '';
    const noBudget = sh.status === 'loading' ? 'Loading the budget sheet\u2026'
      : sh.status === 'error' ? 'The budget sheet could not load \u2014 compared with the previous month.'
      : sh.mixed ? 'This month\u2019s budget rows use more than one currency, so they are not added \u2014 compared with the previous month.'
      : 'No budget in the Stokke budget sheet for this month \u2014 compared with the previous month.';
    const thresholds = 'Within \u00b15% is on track, 5\u201315% watch, over 15% off track.';
    const sw = this.storyWin(ow);
    const first = this.meta.first || this.meta.dataMin;
    const pm = this.prevMonthTag(ow);
    const prevSpend = sw.prev[0] >= first ? this.sumRange(sw.prev).spend : null;
    const spendBar = (title, refTag, ref, legend) => this.scoreBar({ title, valTag: 'Spend', value: pc.spend, refTag, ref, fmt: usdC, exact: v => `$${grp(v, 2)}`, color: C.bar, legend });
    if (!pc.hasBudget) {
      return this.scoreShell('flat', html`${month} \u00b7 ${pc.done ? 'complete month' : 'to date'}${this.info(STORY_INFO.budgetNone)}`,
        usdC(pc.spend), grp(pc.spend, 2),
        html`<div class="ss-kd flat"><b>No budget set</b> <span class="nc">${pc.done ? 'final spend' : 'spend to date'}</span></div>`,
        html`<dt>${pc.done ? 'Final spend' : 'Spend to date'}</dt><dd>${usdC(pc.spend)}</dd><dt>Monthly budget</dt><dd>${sh.mixed ? 'Mixed currencies' : 'Not set'}</dd>`,
        html`${this.overviewDates()}${pc.done ? html` \u00b7 all ${pc.daysIn} days` : html` \u00b7 day ${pc.elapsed} of ${pc.daysIn}`}. ${noBudget}`,
        spendBar('Spend vs previous month', pc.done ? pm.mon : `${pm.mon}, same days`, prevSpend, pc.done ? `Dashed line = ${pm.full} spend` : `Dashed line = ${pm.full} spend for the same ${pc.elapsed} days`));
    }
    if (pc.done) {
      const diff = pc.spend - pc.budget;
      return this.scoreShell(pc.status, html`${month} \u00b7 complete month${this.info(bTip)}`,
        pc.ratio == null ? '\u2014' : pct(pc.ratio, 1), pc.ratio == null ? '' : String(pc.ratio),
        html`<div class="ss-kd ${pc.status}"><b>${arrow(pc.statusText)}${pc.statusText}</b> <span class="nc">final spend vs budget</span></div>`,
        html`<dt>Final spend</dt><dd>${usdC(pc.spend)}</dd>${budgetRow}
          <dt>${diff > 0 ? 'Over budget by' : 'Under budget by'}</dt><dd>${this.bMoney(Math.abs(diff), sh)}</dd>`,
        html`${this.overviewDates()} \u00b7 all ${pc.daysIn} days. ${thresholds}${covNote}`,
        spendBar('Spend vs budget', 'Budget', pc.budget, 'Dashed line = monthly budget'));
    }
    return this.scoreShell(pc.status, html`${month} to date${this.info(bTip)}`,
      pc.ratio == null ? '\u2014' : pct(pc.ratio, 1), pc.ratio == null ? '' : String(pc.ratio),
      html`<div class="ss-kd ${pc.status}"><b>${arrow(pc.statusText)}${pc.statusText}</b> <span class="nc">of expected spend</span></div>`,
      html`<dt>Spend to date</dt><dd>${usdC(pc.spend)}</dd>
        <dt>Expected by day ${pc.elapsed}</dt><dd>${this.bMoney(pc.expected, sh)}</dd>
        <dt>Projected month</dt><dd>${usdC(pc.projected)}</dd>
        ${budgetRow}
        <dt>Projected vs budget</dt><dd>${pctTxt(pc.budget ? div(pc.projected, pc.budget) - 1 : null)}</dd>`,
      html`${this.overviewDates()} \u00b7 day ${pc.elapsed} of ${pc.daysIn}. ${thresholds}${covNote}`,
      spendBar('Spend vs budget', `Expected by day ${pc.elapsed}`, pc.expected, `Dashed line = spend expected by day ${pc.elapsed} of ${pc.daysIn}`));
  }

  renderKpiScore() {
    if (this.d.err && this.d.err.loadSday) return this.scoreError(this.d.err.loadSday);
    if (!this.d.sday) return this.scoreLoading('Primary KPI vs goal');
    const ow = this.overviewWin();
    const k = this.storyKpi(ow);
    const mt = METRICS[k.key];
    const conv = this.convLabel();
    const monthOf = ms => new Date(ms).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    const baseName = ow.complete ? monthOf(k.sw.prev[0]) : 'the same days last month';
    // Without a target the baseline is the previous period, so the wording says so instead of "target".
    const word = { 'Above target': k.target ? 'Above target' : 'Above previous', 'On target': k.target ? 'On target' : 'In line with previous', 'Below target': k.target ? 'Below target' : 'Below previous' }[k.statusText] || k.statusText;
    const arrow = t => (/^Above/.test(t) ? '\u25B2 ' : /^Below/.test(t) ? '\u25BC ' : /^(On|In line)/.test(t) ? '\u2713 ' : '');
    const what = ow.complete ? `${monthOf(ow.s)} \u00b7 complete month` : 'month to date';
    const pm = this.prevMonthTag(ow);
    // Same change as Strategic's "% change" (current against the same days of the comparison), not the ratio.
    const kd = delta(k.key, k.cur, k.prev);
    const kpiTip0 = `${STORY_INFO.kpi} Conversion: ${conv}.${k.goalMode ? ' Goal from the budget sheet, compared against the selected conversion(s).' : ''}`;
    const kpiTip = k.goalMode ? this.sheetTip(kpiTip0, k.sh.gDup) : kpiTip0;
    if (k.goalMode) return this.renderGoalScore(ow, k, mt, conv, kpiTip, monthOf);
    // CPA as the main KPI with fewer than LOW_VOL conversions: neutral, never good or bad.
    const lowK = lowVol(k.key, this.sumRange(k.sw.cur).conv) && !nz(k.cur);
    if (lowK) { k.status = 'flat'; kd.c = ''; }
    return this.scoreShell(k.status, html`${mt.l} \u00b7 ${conv}${this.info(kpiTip)}${lowK ? this.lowTag() : nothing}`,
      mt.f(k.cur), exactOf(k.key, k.cur),
      html`<div class="ss-kd ${k.status}"><b>${arrow(word)}${word}</b> <span class="nc">${k.target ? 'vs target' : `vs ${baseName}`}</span></div>`,
      html`<dt>${ow.complete ? 'Value for the month' : 'Value to date'}</dt><dd>${mt.f(k.cur)}</dd>
        ${k.target
          ? html`<dt>Target</dt><dd>${mt.f(k.target)}</dd><dt>Attainment</dt><dd>${k.attain == null ? '\u2014' : pct(k.attain, 1)}</dd>`
          : html`<dt>${ow.complete ? baseName : 'Same days last month'}</dt><dd>${mt.f(k.prev)}</dd><dt>% change</dt><dd>${this.chg(pctTxt(kd.pct), kd.c)}</dd>`}
        ${k.incomplete && k.m.volume ? html`<dt>Projected month</dt><dd>${mt.f(k.projected)}</dd>` : nothing}`,
      html`${this.overviewDates()} (${what}). ${this.ownerMode
        ? (k.target ? 'Target set in Dashboard owner settings below.' : `No target set, so this compares with ${ow.complete ? 'the previous complete month' : 'the previous period'}. Set one in Dashboard owner settings below.`)
        : (k.target ? 'Compared with the target.' : `No target loaded yet \u2014 compared with ${ow.complete ? 'the previous month' : 'the same days of the previous month'}.`)}`,
      this.scoreBar({
        title: k.target ? `${mt.l} vs target` : `${mt.l} vs previous month`, valTag: mt.l, value: k.cur,
        refTag: k.target ? 'Target' : (ow.complete ? pm.mon : `${pm.mon}, same days`), ref: k.target ? k.target : k.prev,
        fmt: mt.f, exact: mt.f, color: { good: 'var(--good)', warn: 'var(--amber)', bad: 'var(--bad)' }[k.status] || C.bar,
        legend: k.target ? `Dashed line = target${k.m.volume ? ' for the period' : ''}` : `Dashed line = ${pm.full}${ow.complete ? '' : ` for the same ${ow.days} days`}`,
      }),
      // The primary KPI card in the Yelp hero style; with a target loaded it also carries the Yelp goal chip.
      'ss-hero',
      k.target && !nz(k.cur) ? html`<div class="ss-chips"><span class="ss-chip ${k.status === 'good' ? 'good' : k.status === 'bad' ? 'bad' : 'warn'}">${k.cur <= k.target ? 'Below' : 'Above'} ${mt.f(k.target)} goal</span></div>` : nothing);
  }

  // Primary KPI vs the budget sheet's Conversions goal (storyKpi goalMode): paced like the budget card.
  renderGoalScore(ow, k, mt, conv, tip, monthOf) {
    const sh = k.sh;
    const done = !k.incomplete;
    const elapsed = ow.complete ? ow.daysIn : ow.days;
    const word = { 'Above target': done ? 'Above goal' : 'Ahead of goal', 'On target': done ? 'On goal' : 'On track', 'Below target': done ? 'Below goal' : 'Behind goal' }[k.statusText] || k.statusText;
    const arrow = t => (/^(Above|Ahead)/.test(t) ? '▲ ' : /^(Below|Behind)/.test(t) ? '▼ ' : /^On/.test(t) ? '✓ ' : '');
    const what = ow.complete ? `${monthOf(ow.s)} · complete month` : 'month to date';
    const cov = sh.gCover < sh.daysIn ? ` Goal covers ${sh.gCover} of ${sh.daysIn} days of this month.` : '';
    const diff = nz(k.cur) ? null : k.cur - k.goal;
    const color = { good: 'var(--good)', warn: 'var(--amber)', bad: 'var(--bad)' }[k.status] || C.bar;
    return this.scoreShell(k.status, html`${mt.l} · ${conv}${this.info(tip)}`,
      mt.f(k.cur), exactOf(k.key, k.cur),
      html`<div class="ss-kd ${k.status}"><b>${arrow(word)}${word}</b> <span class="nc">${done ? 'vs monthly goal' : 'of expected conversions'}</span></div>`,
      done
        ? html`<dt>Value for the month</dt><dd>${mt.f(k.cur)}</dd><dt>Monthly goal</dt><dd>${mt.f(k.goal)}</dd>
            <dt>${diff != null && diff > 0 ? 'Over goal by' : 'Under goal by'}</dt><dd>${diff == null ? '—' : mt.f(Math.abs(diff))}</dd>`
        : html`<dt>Value to date</dt><dd>${mt.f(k.cur)}</dd>
            <dt>Expected by day ${elapsed}</dt><dd>${mt.f(k.expected)}</dd>
            <dt>Projected month</dt><dd>${mt.f(k.projected)}</dd>
            <dt>Monthly goal</dt><dd>${mt.f(k.goal)}</dd>
            <dt>Projected vs goal</dt><dd>${pctTxt(k.goal ? div(k.projected, k.goal) - 1 : null)}</dd>`,
      html`${this.overviewDates()} (${what}). The Conversions goal from the Stokke budget sheet, compared against the selected conversion(s) (${conv}). At or above 95% of ${done ? 'the goal' : 'the expected value'} is on track, 85–95% watch, below 85% off track.${cov}`,
      this.scoreBar({
        title: `${mt.l} vs goal`, valTag: mt.l, value: k.cur, refTag: done ? 'Goal' : `Expected by day ${elapsed}`, ref: k.expected,
        fmt: mt.f, exact: mt.f, color, legend: done ? 'Dashed line = monthly goal' : `Dashed line = conversions expected by day ${elapsed} of ${sh.daysIn}`,
      }),
      'ss-hero',
      nz(k.cur) ? nothing : html`<div class="ss-chips"><span class="ss-chip ${k.status === 'good' ? 'good' : k.status === 'bad' ? 'bad' : 'warn'}">${done ? `${k.cur >= k.goal ? 'Met' : 'Missed'} ${mt.f(k.goal)} goal` : `${k.attain != null && k.attain >= 1 ? 'Ahead of' : 'Behind'} ${mt.f(k.goal)} goal pace`}</span></div>`);
  }

  swatch(color, dash) { return html`<i style=${dash ? `height:0;width:16px;border-radius:0;background:none;border-top:3px dashed ${color};vertical-align:3px` : `background:${color};height:3px;width:16px;vertical-align:3px`}></i>`; }

  renderBudgetChart() {
    const sd = this.d.sday;
    let body;
    if (!sd) body = html`<div class="ss-sk">Loading…</div>`;
    else {
      const pc = this.storyPacing();
      const series = [
        { name: 'Previous month', values: pc.last, color: C.compare, w: 2, dots: true, labels: pc.labels.map((_, i) => lab(pc.lmS + i * DAY)) },
        ...(pc.hasBudget ? [{ name: 'Budget curve', values: pc.curve, color: C.muted, w: 2.2, dash: '6 4', dots: true }] : []),
        ...(pc.done || !pc.hasBudget ? [] : [{ name: 'Projected', values: pc.proj, color: C.primary, w: 2.2, dash: '2 4', dots: true }]),
        { name: 'Actual spend', values: pc.act, color: C.primary, w: 3, dots: true },
      ];
      body = html`<div class="ss-lg"><span>${this.swatch(C.primary)}Actual spend</span>${pc.hasBudget ? html`<span>${this.swatch(C.muted, true)}Budget curve</span>` : nothing}${pc.done || !pc.hasBudget ? nothing : html`<span>${this.swatch(C.primary, true)}Projected</span>`}<span>${this.swatch(C.compare)}Previous month</span></div>
        <div class="ss-svg" .chart=${W => lineChart({ W, aria: 'Cumulative spend against the budget curve', labels: pc.labels, fmt: usdC, series, chg: ['Actual spend', 'Previous month'], chgKey: 'spend' })}></div>
        ${pc.hasBudget ? this.srTable('Cumulative spend this month', ['Day', 'Actual', 'Budget curve', 'Projected', 'Previous month'], pc.labels.map((l, i) => [l, usdC(pc.act[i]), usdC(pc.curve[i]), usdC(pc.proj[i]), usdC(pc.last[i])]))
          : this.srTable('Cumulative spend this month', ['Day', 'Actual', 'Previous month'], pc.labels.map((l, i) => [l, usdC(pc.act[i]), usdC(pc.last[i])]))}
        <p class="ss-cap">${!pc.hasBudget
          ? html`${this.overviewDates()}: ${usdC(pc.spend)} ${pc.done ? 'final spend' : 'spent so far'}, against last month on the same days.`
          : pc.done
          ? html`${this.overviewDates()}: ${usdC(pc.spend)} final spend against a ${this.bMoney(pc.budget, pc.sh)} budget.`
          : html`${this.overviewDates()}: ${usdC(pc.spend)} spent against ${this.bMoney(pc.expected, pc.sh)} expected by day ${pc.elapsed}. Projected month ${usdC(pc.projected)} against a ${this.bMoney(pc.budget, pc.sh)} budget.`}</p>`;
    }
    const pcT = sd ? this.storyPacing() : null;
    return this.tile('sbud', `Budget pacing · ${sd ? new Date(pcT.mS).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }) : 'this month'}${sd && this.overviewWin().complete ? ' (complete month)' : ''}`, pcT && pcT.hasBudget ? this.sheetTip(STORY_INFO.budget, pcT.sh.bDup) : STORY_INFO.budgetNone, body, { cls: 'c7', sub: 'Is spend running ahead of or behind the budget?' });
  }

  renderKpiChart() {
    const sd = this.d.sday;
    let body;
    let title = 'Main KPI trend';
    if (!sd) body = html`<div class="ss-sk">Loading…</div>`;
    else {
      const ow = this.overviewWin();
      const k = this.storyKpi(ow);
      const mt = METRICS[k.key];
      title = `${mt.l} trend · cumulative ${k.m.volume ? 'total' : 'to date'}`;
      const series = [
        ...(k.cLy ? [{ name: 'Last year', values: k.cLy, color: C.muted, w: 1.8, dash: '4 3', dots: true, labels: k.labels.map((_, i) => labY(k.sw.ly[0] + i * DAY)) }] : []),
        ...(k.cPrev ? [{ name: ow.complete ? 'Previous month' : 'Previous period', values: k.cPrev, color: C.compare, w: 2, dots: true, labels: k.labels.map((_, i) => lab(k.sw.prev[0] + i * DAY)) }] : []),
        ...(k.tgt ? [{ name: 'Target', values: k.tgt, color: C.target, w: 2, dash: '6 4', dots: true }] : []),
        ...(k.proj ? [{ name: 'Projected', values: k.proj, color: C.primary, w: 2.2, dash: '2 4', dots: true }] : []),
        { name: 'This period', values: k.cCur, color: C.primary, w: 3, dots: true },
      ];
            body = html`<div class="ss-lg"><span>${this.swatch(C.primary)}This period</span><span>${this.swatch(C.compare)}${ow.complete ? 'Previous month' : 'Previous period'}</span>${k.cLy ? html`<span>${this.swatch(C.muted, true)}Last year</span>` : nothing}${k.tgt ? html`<span>${this.swatch(C.target, true)}Target</span>` : nothing}${k.proj ? html`<span>${this.swatch(C.primary, true)}Projected</span>` : nothing}</div>
        <div class="ss-svg" .chart=${W => lineChart({ W, aria: `${mt.l} cumulative`, labels: k.labels, fmt: mt.f, int: isCount(k.key), series, chg: ['This period', ow.complete ? 'Previous month' : 'Previous period'], chgKey: k.key })}></div>
        ${this.srTable(`${mt.l} by day of the selected range`, ['Day', 'This period', ow.complete ? 'Previous month' : 'Previous period', 'Last year'], k.labels.map((l, i) => [l, mt.f(k.cCur[i]), mt.f(k.cPrev && k.cPrev[i]), mt.f(k.cLy && k.cLy[i])]))}
        <p class="ss-cap">${rgText(k.sw.cur)}: ${mt.f(k.cur)}${k.incomplete && k.m.volume ? `, projected ${mt.f(k.projected)}` : ''}.</p>`;
    }
    return this.tile('skpi', title, STORY_INFO.kpi, body, { cls: 'c7', sub: 'Is the main KPI running ahead of or behind its baseline?' });
  }

  renderOwner() {
    const so = this.so;
    const opts = visibleKeys(Object.keys(STORY_KPIS)).map(k => ({ v: k, l: METRICS[k].l }));
    const m = STORY_KPIS[so.kpi];
    return html`<article class="ss-tile c12 ss-ownerbox"><details class="ss-owner"><summary>Dashboard owner settings</summary>
      <div class="ss-config">
        ${this.vsel('Main KPI', 'The KPI shown on the Overview card and trend chart.', so.kpi, opts, v => this.setSo({ kpi: v, target: null }))}
        <label class="ss-vcs"><span>${METRICS[so.kpi].l} target${m.volume ? ' (for the period)' : ''}</span>
          <input type="number" min="0" step="any" placeholder=${m.volume ? 'e.g. 1200' : 'e.g. 85'} .value=${so.target ?? ''} @change=${e => this.setSo({ target: parseFloat(e.target.value) || null })} /></label>
      </div>
      <p class="ss-cap">Settings are kept while the dashboard is open. The Stokke budget sheet has budgets only; the main KPI uses the target above.</p>
      ${this.renderBudgetSource()}</details></article>`;
  }

  // Read-only: the budget sheet rows behind the Overview month's budget and goal, with each row's prorated share.
  renderBudgetSource() {
    const ow = this.overviewWin();
    const sh = this.sheetFor(ow.s);
    const bs = this.bsheet;
    const month = new Date(ow.s).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    const d = ms => labY(ms);
    let body;
    if (!bs || bs.status === 'loading') body = html`<p class="ss-cap">Loading the budget sheet…</p>`;
    else if (bs.status === 'error') body = html`<p class="ss-cap" role="alert">The budget sheet could not load: ${bs.err}. The Overview shows the budget as Not set.</p>`;
    else if (!sh.used.length) body = html`<p class="ss-cap">No account-level row in the budget sheet overlaps ${month}, so the budget is Not set.</p>`;
    else {
      body = html`<div class="ss-tw"><table class="ss-bstab">
        <thead><tr><th>Budget name</th><th>Dates</th><th>Period type</th><th class="r">Budget</th><th>Currency</th><th class="r">Days in ${month.split(' ')[0]}</th><th class="r">Prorated share</th><th class="r">Prorated budget</th></tr></thead>
        <tbody>${sh.used.map(u => html`<tr>
          <td>${u.name || '—'}</td><td>${d(u.s)} – ${d(u.e)}</td><td>${u.ptype || '—'}</td>
          <td class="r">${u.budget == null ? '—' : grp(u.budget, 2)}</td><td>${u.cur || 'USD'}</td>
          <td class="r">${u.ov} of ${u.days}</td><td class="r">${pct(u.share, 1)}</td>
          <td class="r">${u.pBudget == null ? '—' : grp(u.pBudget, 2)}</td></tr>`)}</tbody>
        <tfoot><tr><th colspan="7">Total for ${month}</th><th class="r">${sh.mixed ? 'Mixed currencies' : sh.budget == null ? '—' : this.bMoney(sh.budget, sh)}</th></tr></tfoot>
      </table></div>
      <p class="ss-cap">Prorated = amount × days of the row inside ${month} ÷ days of the row. Budget covers ${sh.bCover} of ${sh.daysIn} days.${sh.bDup.length || sh.gDup.length ? ` Warning: overlapping rows with the same name (${[...new Set([...sh.bDup, ...sh.gDup])].join(', ')}) are added together.` : ''}</p>`;
    }
    return html`<h4 class="ss-bshead">Budget source</h4>
      <p class="ss-cap">Read-only, from the Stokke budget sheet (explore ${BS_EXPLORE}), rows used for ${month}: account-level rows only; segment rows are not used yet.${bs && bs.skipped ? ` ${bs.skipped} ${bs.skipped === 1 ? 'row was' : 'rows were'} skipped for missing or invalid dates.` : ''}</p>
      ${body}`;
  }

  renderTrack() {
    return html`<div class="ss-vhead"><h1>Overview</h1><p class="ss-q">Are we on track?</p><p>Budget pacing and the main KPI: <b>${this.overviewLabel()}</b>, ${this.overviewDates()}.</p></div>
      <div class="ss-grid">
        <div class="c12"><div class="ss-sect"><h2>Budget pacing</h2></div></div>
        ${this.renderPaceScore()}${this.renderBudgetChart()}
        <div class="c12"><div class="ss-sect"><h2>Primary KPI vs goal</h2></div></div>
        ${this.renderKpiScore()}${this.renderKpiChart()}
        ${this.ownerMode ? this.renderOwner() : nothing}
      </div>`;
  }

  // ---------- Tab 2: Where is the problem?
  get metricSet() { return this.sg.metricSet || 'core'; }

  get segPos() { return this.sg.position ?? DEFAULT_SEG_BY; }

  // The field when segmenting by Media Channel or Publisher, null when segmenting by a campaign-name position.
  get segField() { return SEG_DIMS[this.segPos] ? this.segPos : null; }

  get segLabel() { return SEG_DIMS[this.segPos] || `Position ${this.segPos}`; }

  get segFields() {
    return [this.fieldOf('spend'), this.fieldOf('imps'), this.fieldOf('clicks'), this.fieldOf('conv'), this.fieldOf('rev'),
      f('coverage_eligible_impressions'), f('total_search_lost_is_rank'), f('total_search_lost_is_budget'), f('total_view_through_conversions'), f('total_available_clicks')];
  }

  segSumsOf(r) {
    const n = k => num(r[k]) || 0;
    const search = r[f('media_channel')] === PAID_SEARCH;
    const revRow = SHOW_REVENUE && !!this.revPubs && this.revPubs.includes(r[f('publisher')]);
    return { spend: n(this.fieldOf('spend')), imps: n(this.fieldOf('imps')), clicks: n(this.fieldOf('clicks')), conv: n(this.fieldOf('conv')), rev: n(this.fieldOf('rev')),
      elig: n(f('coverage_eligible_impressions')), lr: n(f('total_search_lost_is_rank')), lb: n(f('total_search_lost_is_budget')), vtc: n(f('total_view_through_conversions')), ac: n(f('total_available_clicks')),
      sImps: search ? n(this.fieldOf('imps')) : 0, sClicks: search ? n(this.fieldOf('clicks')) : 0,
      // Spend and conversions of the publishers that report revenue (ROAS and value per conversion), when revenue is shown.
      rSpend: revRow ? n(this.fieldOf('spend')) : 0, rConv: revRow ? n(this.fieldOf('conv')) : 0 };
  }

  // Campaign sums for the current and comparison windows, and by week for the last 13 weeks (the sparklines).
  async loadSeg(tok) {
    const w = this.win;
    const A = this.meta.dataEnd;
    const wf = Math.max(this.meta.dataMin, A - 7 * 13 * DAY);
    const cf = f('campaign');
    const wk = f('date_week');
    // A campaign belongs to one publisher, so adding Media Channel and Publisher keeps one row per campaign.
    const run = (dims, g, sorts) => this.q([...dims, f('media_channel'), f('publisher'), ...this.segFields], this.filtersFor(null, { g }), sorts, '5000');
    const [cur, cmp, weekly] = await Promise.all([
      run([cf], [w.s, w.e], [`${f('total_cost')} desc`]),
      w.cmp.g ? run([cf], w.cmp.g, [`${f('total_cost')} desc`]) : [],
      run([cf, wk], [wf, A], [`${wk} asc`]),
    ]);
    if (tok !== this.tok) return;
    this.setD({ seg: { cur, cmp, weekly } });
    // A detail filtered to a campaign-name segment needs these rows for its campaign list.
    if (this.sg.sel && this.sg.sel.seg != null && !this.segField) this.reloadTile('sbd');
  }

  // Segments from the campaign name: the part at the chosen position, split by the delimiter.
  segments(sd = this.d.seg) {
    if (!sd) return null;
    const pos = parseInt(this.segPos, 10) - 1;
    const dl = this.sg.delimiter;
    const cf = f('campaign');
    const sf = this.segField ? f(this.segField) : null;
    const byName = c => { const part = String(c || '').split(dl)[pos]; return part != null && part.trim() !== '' ? part.trim() : `(no position ${this.segPos})`; };
    const keyOf = r => (sf ? (r[sf] == null || r[sf] === '' ? '(none)' : String(r[sf])) : byName(r[cf]));
    const map = new Map();
    const get = n => { if (!map.has(n)) map.set(n, { name: n, cur: zeroSeg(), cmp: zeroSeg(), weeks: new Map(), campaigns: new Set(), campKeys: new Set() }); return map.get(n); };
    // campaigns (names) drive the focus filter; campKeys counts publisher + campaign, since the same name can run on two publishers.
    const ck = r => `${r[f('publisher')]}\u0001${r[cf]}`;
    sd.cur.forEach(r => { const x = get(keyOf(r)); addSums(x.cur, this.segSumsOf(r)); x.campaigns.add(r[cf]); x.campKeys.add(ck(r)); });
    sd.cmp.forEach(r => { const x = get(keyOf(r)); addSums(x.cmp, this.segSumsOf(r)); x.campaigns.add(r[cf]); x.campKeys.add(ck(r)); });
    const A = this.meta.dataEnd;
    sd.weekly.forEach(r => {
      const wk = r[f('date_week')];
      if (!wk || parse(wk) + 6 * DAY > A) return; // complete weeks only
      const x = get(keyOf(r));
      if (!x.weeks.has(wk)) x.weeks.set(wk, zeroSeg());
      addSums(x.weeks.get(wk), this.segSumsOf(r));
    });
    const all = [...map.values()].filter(x => x.cur.spend > 0 || x.cmp.spend > 0).sort((a, b) => b.cur.spend - a.cur.spend);
    return { list: all.slice(0, 15), all, hidden: Math.max(0, all.length - 15), total: all.reduce((a, x) => a + x.cur.spend, 0), example: (sd.cur[0] || {})[cf] || '', segOf: byName, keyOf };
  }

  cmpText() { return this.win.cmp.g ? (this.applied.compare === 'yoy' ? 'vs same period last year' : 'vs previous period') : 'no comparison'; }

  // Compact inline select (label beside the control) for the Strategic bars.
  cbSel(label, value, opts, onChange, tip = '') {
    return html`<div class="ss-cb ${narrows(value, opts) ? 'on' : ''}"><span>${label}${tip ? this.info(tip) : nothing}</span>
      ${this.dd(label, value, opts, onChange)}</div>`;
  }

  // The second row of the Strategic sticky header: which part of the campaign name is the segment, and the Metric Set.
  renderSegStrip() {
    const sg = this.segments();
    const parts = String((sg && sg.example) || '').split(this.sg.delimiter);
    const pos = parseInt(this.segPos, 10) - 1;
    return html`<div class="ss-srow2 ss-segstrip" role="group" aria-label="Segmentation">
      ${this.cbSel('Segment by', this.segPos, SEG_BY, v => { this.sg = { ...this.sg, position: v, sel: this.sg.sel && this.sg.sel.seg != null ? null : this.sg.sel }; }, TIPS.segBy)}
      ${this.segField ? nothing : this.cbSel('Delimiter', this.sg.delimiter, DELIMITERS, v => { this.sg = { ...this.sg, delimiter: v, sel: this.sg.sel && this.sg.sel.seg != null && !this.segField ? null : this.sg.sel }; }, TIPS.delim)}
      <div class="ss-ms"><span class="l">Metric Set</span>${this.seg(METRIC_SETS.map(s => ({ v: s.v, l: s.l })), this.metricSet, v => {
        // The open metric detail stays only when its metric is in the new set; otherwise it closes, so its title never
        // shows a metric the scorecards no longer show (John 23).
        const keys = (METRIC_SETS.find(s => s.v === v) || METRIC_SETS[0]).keys;
        this.sg = { ...this.sg, metricSet: v, sel: this.sg.sel && keys.includes(this.sg.sel.k) ? this.sg.sel : null };
      }, 'Metric Set')}</div>
      ${this.segField ? nothing : html`<div class="ss-preview"><span class="pl">Preview</span><code>${parts.map((part, i) => html`${i ? this.sg.delimiter : ''}<b class=${i === pos ? 'hit' : ''}>${part}</b>`)}</code>${sg ? html`<span>→ segment “${sg.segOf(sg.example)}”</span>` : nothing}</div>`}
    </div>`;
  }

  // Clicking a scorecard opens that metric filtered to its segment; a Pacing snapshot card (seg null) opens it for every
  // segment. Clicking the same card again closes the detail.
  selectMetric(k, seg = null) {
    const s = this.sg.sel;
    const on = !(s && s.k === k && s.seg === seg);
    this.sg = { ...this.sg, sel: on ? { k, seg } : null };
    if (!on) return;
    this.reloadTile('sbd');
    this.updateComplete.then(() => this.querySelector('.ss-celldrill')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  setBreakdown(v) {
    this.sg = { ...this.sg, by: v };
    this.reloadTile('sbd');
  }

  clearSegFilter() {
    if (!this.sg.sel) return;
    this.sg = { ...this.sg, sel: { ...this.sg.sel, seg: null } };
    this.reloadTile('sbd');
  }

  // The campaign rows (current and comparison) of the open detail: one segment, or every segment.
  sbdScope() {
    const sd = this.d.seg;
    const sel = this.sg.sel;
    const sg = this.segments();
    if (!sd || !sel || !sg) return null;
    const keep = r => sel.seg == null || sg.keyOf(r) === sel.seg;
    const cur = sd.cur.filter(keep);
    const cmp = sd.cmp.filter(keep);
    const both = [...cur, ...cmp];
    const ps = r => r[f('media_channel')] === PAID_SEARCH;
    return { sg, cur, cmp, hasSearch: both.some(ps), hasGoogle: both.some(r => ps(r) && r[f('publisher')] === 'Google Ads'), seg: sel.seg == null ? null : sg.all.find(x => x.name === sel.seg) || null };
  }

  // Breakdown by: the chosen one, or Campaign when the chosen one has no data in this scope (Keyword / Search term).
  bdOf(sc) {
    const b = BD_DIM(this.sg.by);
    return b.search && !(b.google ? sc && sc.hasGoogle : sc && sc.hasSearch) ? BD_DIMS[0] : b;
  }

  // The filter that narrows a live breakdown query to the selected segment.
  sbdSegFilter(sc) {
    const name = this.sg.sel.seg;
    if (name == null) return {};
    if (this.segField) return { [f(this.segField)]: name === '(none)' ? 'NULL' : lookerValue(name) };
    const camps = [...new Set([...sc.cur, ...sc.cmp].map(r => r[f('campaign')]).filter(c => c != null && c !== ''))];
    return { [f('campaign')]: camps.length ? camps.map(lookerValue).join(',') : lookerValue('(no campaign in this segment)') };
  }

  sbdKey(sc, b) { return JSON.stringify([this.sg.sel.seg, b.v, this.segPos, this.sg.delimiter, this.sbdSegFilter(sc)]); }

  // Live rows for the breakdowns that the campaign rows cannot give (ad group, device, keyword, search term).
  async loadSbd(tok) {
    const sel = this.sg.sel;
    if (!sel) return;
    const segOk = !!this.d.seg && !this.pend.has('seg'); // old segment rows on screen during a reload do not count
    if (sel.seg != null && !this.segField && !segOk) return; // loadSeg calls back once the campaign list is in
    const sc = segOk ? this.sbdScope() : { cur: [], cmp: [], hasSearch: true, hasGoogle: true };
    const b = this.bdOf(sc);
    if (b.seg) return;
    const w = this.win;
    const key = this.sbdKey(sc, b);
    if (this.d.sbd && this.d.sbd.key === key && !this.d.sbd.err) return;
    this.setD({ sbd: { key, loading: true }, err: { ...(this.d.err || {}), loadSbd: null } });
    const extra = this.sbdSegFilter(sc);
    // With revenue shown, publisher is added so each row knows whether its publisher reports revenue (rows are summed by key).
    const run = g => this.q([...b.dims.map(f), f('media_channel'), ...(SHOW_REVENUE ? [f('publisher')] : []), ...this.segFields], this.filtersFor(null, { g, gran: b.gran, extra }), [`${f('total_cost')} desc`], '5000');
    try {
      const [cur, cmp] = await Promise.all([run([w.s, w.e]), w.cmp.g ? run(w.cmp.g) : []]);
      if (tok !== this.tok || !this.d.sbd || this.d.sbd.key !== key) return;
      this.setD({ sbd: { key, cur, cmp } });
    } catch (e) {
      if (tok === this.tok && this.d.sbd && this.d.sbd.key === key) this.setD({ sbd: { key, err: String(e.message || e).slice(0, 200) } });
    }
  }

  renderHeatmap() {
    const sd = this.d.seg;
    const err = this.d.err && this.d.err.loadSeg;
    if (err) return html`<div class="ss-empty" role="alert"><b>Segments could not load.</b><span>${err}</span></div>`;
    if (!sd) return html`<article class="ss-tile c12"><div class="ss-sk">Loading segments…</div></article>`;
    const sg = this.segments();
    if (!sg.list.length) return html`<article class="ss-tile c12">${this.emptyState('No spend in this period', 'Try a wider date range.')}</article>`;
    const keys = (METRIC_SETS.find(s => s.v === this.metricSet) || METRIC_SETS[0]).keys;
    // A metric with no data for this client is shown as n/a: no change, no colour.
    const hasRev = sg.all.some(x => x.cur.rev > 0 || x.cmp.rev > 0);
    const hasVtc = sg.all.some(x => x.cur.vtc > 0 || x.cmp.vtc > 0);
    const sel = this.sg.sel;
    return html`<article class="ss-tile c12 ${this.upd('seg')}"><div class="ss-hm">
      ${sg.list.map(x => html`<div class="ss-hrow">
        <div class="ss-hname"><div class="t" tabindex="0" title=${x.name}>${x.name}</div>
          <div class="m">${pct(div(x.cur.spend, sg.total), 1)} of spend · ${x.campKeys.size} campaign${x.campKeys.size === 1 ? '' : 's'}</div>
          <button class="ss-link" @click=${() => this.drillInto(x)}>Drill down →</button></div>
        <div class="ss-hcells" style=${`--hc:${keys.length}`}>${keys.map(k => {
    const m = METRICS[k];
    const na = (k === 'vtc' && !hasVtc) || (m.value && !hasRev);
    const zc = !na && noConv(k, x.cur.conv);
    const v = na ? null : cvz(k, SEG_OF[k](x.cur), x.cur.conv);
    const c = !na && this.win.cmp.g ? cvz(k, SEG_OF[k](x.cmp), x.cmp.conv) : null;
    const d = na ? null : chgOf(v, c);
    const nav = na || v == null;
    const low = !nav && lowVol(k, x.cur.conv);
    const tone = NEUTRAL_STATUS.includes(k) || nav || low ? 'flat' : toneOf(d, m.pol === 'down');
    const wks = [...x.weeks.keys()].sort().filter(wk => { const z = SEG_OF[k](x.weeks.get(wk)); return z != null && Number.isFinite(z); }).slice(-12);
    const vals = wks.map(wk => SEG_OF[k](x.weeks.get(wk)));
    const pick = () => this.selectMetric(k, x.name);
    const on = !!sel && sel.k === k && sel.seg === x.name;
    return html`<div class="ss-hcell ${tone} ${nav ? 'na' : ''} ${on ? 'sel' : ''}" role="button" tabindex="0" aria-pressed=${on} aria-label=${`${m.l}, ${this.segLabel} = ${x.name}: open the detail`}
            @click=${pick} @keydown=${e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }}>
            <div class="hl">${m.l}</div><div class="hv${low ? ' lowv' : ''}" title=${nav ? (zc ? 'No conversions' : '') : exactOf(k, v)}>${nav ? (zc ? '—' : 'n/a') : m.f(v)}${low ? this.lowTag() : nothing}</div><div class="hd">${nav ? '' : this.chg(chgTxt(d), tone)}</div>
            <div class="hs" .innerHTML=${nav ? '' : sparkSvg(vals, C.primary, wks.map(wk => `Week of ${bucketShort(wk, 'Week')}`), m.f)}></div></div>`;
  })}</div></div>`)}
      ${sg.hidden ? html`<p class="ss-cap">${sg.hidden} smaller segment${sg.hidden === 1 ? '' : 's'} not shown in the scorecards (all ${sg.all.length} are in the breakdown).</p>` : nothing}
      <p class="ss-cap">Click a scorecard to see that metric for that segment, split by campaign or another dimension; click a Pacing snapshot card to see it across every segment. Search impression share, lost IS and click share apply to Paid Search only and read n/a elsewhere. Small lines show the last 12 full weeks. ${this.win.cmp.g ? `Changes are % ${this.cmpText()}.` : 'No comparison is selected, so changes are not shown.'}</p></div></article>`;
  }

  // The metric detail: the chosen metric filtered to one segment (or every segment), broken down by the chosen dimension.
  renderBreakdown() {
    const sel = this.sg.sel;
    if (!sel) return nothing;
    const k = sel.k;
    const m = METRICS[k];
    const hasCmp = !!this.win.cmp.g;
    const sc = this.sbdScope();
    const b = this.bdOf(sc);
    const segTxt = sel.seg == null ? 'All segments' : `${this.segLabel} = ${sel.seg}`;
    const opts = BD_DIMS.map(o => {
      const off = o.search && sc && !(o.google ? sc.hasGoogle : sc.hasSearch);
      return { v: o.v, l: o.search ? `${o.l} (${o.search})` : o.l, dis: off ? (o.google ? 'No Google Ads Paid Search delivery in this selection' : 'No Paid Search delivery in this selection') : '' };
    });
    const head = html`<div class="ss-cdhead"><div><h3>${m.l} · ${segTxt} · by ${b.l}${this.info(INFO.sdetail)}</h3>
        <p class="ss-cap">${rgText([this.win.s, this.win.e])}${this.win.cmp.g ? ` ${this.cmpText()}` : ', no comparison'} · Conversion: ${this.convLabel()}</p></div>
      ${sel.seg != null ? html`<span class="ss-xfpill">Filter <b>${segTxt}</b><button aria-label="Clear the segment filter (show every segment)" title="Clear the segment filter" @click=${() => this.clearSegFilter()}>×</button></span>` : nothing}
      ${this.cbSel('Breakdown by', b.v, opts, v => this.setBreakdown(v), 'How the metric is split. Keyword and search term cover Paid Search only.')}
      <button class="ss-close" title="Close" aria-label="Close the metric detail" @click=${() => { this.sg = { ...this.sg, sel: null }; }}>×</button></div>`;
    const wrap = body => html`<section class="ss-tile c12 ss-celldrill" aria-label=${`${m.l} detail`}>${head}${body}</section>`;
    if (!sc) return wrap(html`<div class="ss-sk">Loading…</div>`);
    if (sel.seg != null && !sc.cur.length && !sc.cmp.length) return wrap(this.emptyState('No data for this segment', `${segTxt} has no spend in this period or the comparison window.`));

    // Rows of the breakdown, as additive sums per value.
    const cf = f('campaign');
    const pf = f('publisher');
    const val = v => (v == null || v === '' ? '(none)' : String(v));
    let src;
    let keyOf;
    let subOf = () => '';
    if (b.seg) {
      src = sc;
      if (b.v === 'campaign') { keyOf = r => `${val(r[cf])}\u0001${val(r[pf])}`; subOf = r => val(r[pf]); }
      else if (b.pos) { const i = parseInt(b.pos, 10) - 1; keyOf = r => { const part = String(r[cf] || '').split(this.sg.delimiter)[i]; return part != null && part.trim() !== '' ? part.trim() : `(no position ${b.pos})`; }; }
      else keyOf = r => val(r[f(b.v)]);
    } else {
      const live = this.d.sbd;
      const err = (live && live.key === this.sbdKey(sc, b) && live.err) || (this.d.err && this.d.err.loadSbd);
      if (err) return wrap(html`<div class="ss-empty" role="alert"><b>The breakdown could not load.</b><span>${err}</span></div>`);
      if (!live || live.key !== this.sbdKey(sc, b) || live.loading) return wrap(html`<div class="ss-sk">Loading ${b.l.toLowerCase()} breakdown…</div>`);
      src = live;
      const fl = b.dims.map(f);
      keyOf = r => fl.map(x => val(r[x])).join('\u0001');
      if (b.v === 'ad_group') subOf = r => val(r[cf]);
    }
    const map = new Map();
    const get = r => { const key = keyOf(r); if (!map.has(key)) map.set(key, { name: key.split('\u0001')[0], sub: subOf(r), cur: zeroSeg(), cmp: zeroSeg() }); return map.get(key); };
    src.cur.forEach(r => addSums(get(r).cur, this.segSumsOf(r)));
    src.cmp.forEach(r => addSums(get(r).cmp, this.segSumsOf(r)));
    const list = [...map.values()].filter(x => [x.cur, x.cmp].some(s => s.spend || s.imps || s.clicks || s.conv));
    // Chart labels: a campaign or ad group name that repeats (e.g. the same campaign on Google Ads and Microsoft Ads) gets its sub-label.
    const seen = new Map();
    list.forEach(x => seen.set(x.name, (seen.get(x.name) || 0) + 1));
    list.forEach(x => { x.lab = x.sub && seen.get(x.name) > 1 ? `${x.name} · ${x.sub}` : x.name; });
    const tot = { cur: zeroSeg(), cmp: zeroSeg() };
    list.forEach(x => { addSums(tot.cur, x.cur); addSums(tot.cmp, x.cmp); });
    const hasRev = tot.cur.rev > 0 || tot.cmp.rev > 0;
    const hasVtc = tot.cur.vtc > 0 || tot.cmp.vtc > 0;
    // The whole table is n/a when the metric does not apply to this breakdown or this selection.
    const reason = m.kind === 'share' && !sc.hasSearch ? 'Search impression share, lost IS and click share apply to Paid Search only, and this selection has none.'
      : m.kind === 'share' && !b.seg ? 'Search impression share, lost IS and click share are reported per campaign: choose Campaign, Publisher, Media Channel or a position.'
        : this.hasSel && b.gran && b.gran !== GRAN && CONV_KEYS.includes(k) ? `${this.convLabel()} can’t be split by ${b.l.toLowerCase()}, so this metric is not available here.`
          : m.value && !hasRev ? 'No revenue is tracked in this selection, so this metric is n/a.'
            : k === 'vtc' && !hasVtc ? 'No view-through conversions are reported in this selection.' : '';
    const metricOf = s => (reason ? null : SEG_OF[k](s));
    const rowOf = (x, name) => { const v = cvz(k, metricOf(x.cur), x.cur.conv); const c = hasCmp ? cvz(k, metricOf(x.cmp), x.cmp.conv) : null; return { x, name, v, c, d: delta(k, v, c), st: hasCmp ? changeStatus(k, v, c, x.cur.clicks) : null }; };
    // Impression share and the other shares (John 22) are sorted by spend, so the bars show the segments that carry the
    // spend; the other metrics by their value. Rows without a value go last.
    const bySpend = (p, q) => q.x.cur.spend - p.x.cur.spend;
    const rows = list.map(x => rowOf(x, x.name))
      .sort((p, q) => (nz(p.v) ? 1 : 0) - (nz(q.v) ? 1 : 0) || (m.kind === 'share' ? bySpend(p, q) : (nz(p.v) ? 0 : q.v - p.v) || bySpend(p, q)));
    const total = rowOf(tot, 'Total');
    const shown = this.rowsOf('sbd', rows);
    const spendTot = tot.cur.spend;

    // Weekly trend of the filtered segment (or of every segment): last complete weeks, from the campaign rows.
    const wk = new Map();
    (sel.seg != null ? (sc.seg ? [sc.seg] : []) : sc.sg.all).forEach(x => x.weeks.forEach((s, w) => { if (!wk.has(w)) wk.set(w, zeroSeg()); addSums(wk.get(w), s); }));
    const weeks = [...wk.keys()].sort();
    const trendOk = !(m.kind === 'share' && !sc.hasSearch) && !(m.value && !hasRev) && !(k === 'vtc' && !hasVtc);
    const tvals = weeks.map(w => SEG_OF[k](wk.get(w)));
    const trend = trendOk && weeks.length > 1 && tvals.some(v => !nz(v)) ? html`<div class="ss-lg"><span>${this.swatch(C.primary)}${m.l} · ${segTxt}</span></div>
      <div class="ss-svg" .chart=${W => lineChart({ W, aria: `${m.l} by week, ${segTxt}`, labels: weeks.map(w => bucketShort(w, 'Week')), fmt: axisFmt(k), tipFmt: m.f, int: isCount(k), series: [{ name: `${m.l} · ${segTxt}`, color: C.primary, w: 2.2, values: tvals }] })}></div>
      <p class="ss-cap">Weekly line: ${sel.seg != null ? 'this segment' : 'every segment'}, last complete weeks, independent of the date range.</p>` : nothing;

    let body;
    if (!list.length) body = this.emptyState('No rows', `No ${b.l.toLowerCase()} values with delivery in this selection.`);
    else {
      const top = rows.filter(r => !nz(r.v)).slice(0, 12);
      // The spend donut always shows the 7 largest by spend, then Other.
      const bySp = [...rows].sort(bySpend);
      const share = [...bySp.slice(0, 7).map(r => ({ name: r.x.lab, v: r.x.cur.spend })), ...(bySp.length > 7 ? [{ name: 'Other', v: bySp.slice(7).reduce((a, r) => a + r.x.cur.spend, 0) }] : [])].filter(r => r.v > 0);
      const shareTotal = share.reduce((a, r) => a + r.v, 0);
      const cell = r => { const low = lowVol(k, r.x.cur.conv) && !nz(r.v); return html`${this.mcell(k, r.v, r.x.cur.conv)}<td title=${nz(r.c) ? '' : exactOf(k, r.c)}>${m.f(r.c)}</td><td>${this.chg(absTxt(k, r.d.abs), low ? '' : r.d.c)}</td><td>${this.chg(pctTxt(r.d.pct), low ? '' : r.d.c)}</td><td class="l">${this.statusPill(r.st, low ? null : k)}</td>${k === 'spend' ? nothing : html`<td title=${exactOf('spend', r.x.cur.spend)}>${usdC(r.x.cur.spend)}</td>`}<td>${pct(div(r.x.cur.spend, spendTot))}</td>`; };
      const ownFact = !b.seg && b.gran !== GRAN;
      body = html`
        ${reason ? html`<p class="ss-warn">${reason}</p>` : nothing}
        ${reason || !top.length ? nothing : html`<div class="ss-cdgrid">
          <div><div class="ss-lg"><span><i class="c1"></i>This period</span>${hasCmp ? html`<span><i class="c2"></i>Comparison</span>` : nothing}</div>
            <div class="ss-svg" .chart=${W => (LONG_BD.includes(b.v)
    ? hbarChart({ W, aria: `${m.l} by ${b.l.toLowerCase()}, ${segTxt}`, labels: top.map(r => r.x.lab), bars: top.map(r => r.v), bars2: hasCmp ? top.map(r => r.c) : null, fmt: axisFmt(k), int: isCount(k), akey: k })
    : combo({ W, H: 260, aria: `${m.l} by ${b.l.toLowerCase()}, ${segTxt}`, labels: top.map(r => r.x.lab), allLabels: true, bars: top.map(r => r.v), bars2: hasCmp ? top.map(r => r.c) : null, lfmt: axisFmt(k), rfmt: () => '', lint: isCount(k), akey: k }))}></div></div>
          ${share.length > 1 ? html`<div class="ss-donut"><div class="ss-svg dn-svg" .innerHTML=${donutSvg(share, shareTotal, 'Spend', usdC, share.map((r, i) => seriesColor(r.name, i)))}></div>
            <ul class="ss-dleg">${share.map((r, i) => html`<li><i style="background:${seriesColor(r.name, i)}"></i><span class="n" title=${r.name}>${r.name}</span><b>${usdC(r.v)}</b><em>${pct(shareTotal ? r.v / shareTotal : 0, 1)}</em></li>`)}</ul></div>` : nothing}
        </div>`}
        ${trend}
        <div class="ss-tw"><table><thead><tr><th class="l">${b.l}</th><th>${m.l}</th><th>Comparison</th><th>Change</th><th>% change</th><th class="l">Status</th>${k === 'spend' ? nothing : html`<th>Spend</th>`}<th>Share of spend</th></tr></thead>
          <tbody class="num">${shown.map(r => html`<tr><td class="l name" title=${r.x.sub ? `${r.name} · ${r.x.sub}` : r.name}>${r.name}${r.x.sub ? html`<span class="ss-sub">${r.x.sub}</span>` : nothing}</td>${cell(r)}</tr>`)}</tbody>
          <tfoot class="num"><tr><td class="l name"><b>Total</b></td>${cell(total)}</tr></tfoot></table></div>
        ${this.moreRows('sbd', rows.length)}
        <p class="ss-cap">${rows.length} ${b.l.toLowerCase()} value${rows.length === 1 ? '' : 's'}, sorted by ${m.kind === 'share' ? 'spend' : m.l} in this period. Rates are calculated from the totals, not averaged.
          ${ownFact ? `${b.l} data cover Paid Search only, so the total can differ from the scorecard.` : 'The rows add up to the scorecard.'}
          ${!b.seg && src.cur.length >= 5000 ? ' Largest 5,000 rows by spend.' : ''}
          ${k === 'roas' && sel.seg == null && this.d.pkpi && this.d.pkpi.roasPubs ? ` The Total divides revenue by all spend; the ROAS snapshot card counts only the platforms that report revenue (${this.d.pkpi.roasPubs.join(', ') || 'none'}), so the two can differ.` : ''}</p>`;
    }
    return wrap(body);
  }

  // ---------- impression share by segment (Campaign Deep Dive)
  renderCovSeg() {
    const sg = this.segments(this.d.dcovs);
    // The segment dimension that is active on Strategic, in words (Segment by is set there; Deep Dive has no strip).
    const segBy = this.segField ? this.segLabel : `position ${this.segPos} of the campaign name`;
    let body;
    if (!sg) body = html`<div class="ss-sk">Loading…</div>`;
    else {
      // The 10 largest segments by spend that run search ads.
      const c = { bySeg: sg.all.filter(x => x.cur.sImps > 0 || x.cmp.sImps > 0).slice(0, 10) };
      const hasCmp = !!this.win.cmp.g;
      body = !c.bySeg.length ? this.emptyState('No Paid Search segments in this selection', 'Impression share exists only for Paid Search (Google Ads, Microsoft Ads). Try a wider date range or clear the campaign filters.') : html`
        <div class="ss-lg"><span><i class="c1"></i>This period</span>${hasCmp ? html`<span><i class="c2"></i>Comparison</span>` : nothing}</div>
        <div class="ss-svg" .chart=${W => combo({ W, H: 240, aria: 'Impression share by segment', labels: c.bySeg.map(x => x.name), allLabels: true, bars: c.bySeg.map(x => SEG_OF.is(x.cur)), bars2: hasCmp ? c.bySeg.map(x => SEG_OF.is(x.cmp)) : null, lfmt: pctAxis, rfmt: () => '', akey: 'is' })}></div>
        ${this.srTable('Impression share by segment', ['Segment', 'This period', 'Comparison'], c.bySeg.map(x => [x.name, shareF(SEG_OF.is(x.cur)), shareF(SEG_OF.is(x.cmp))]))}
        <p class="ss-cap">The 10 largest segments by spend that run search ads. Impression share applies to search ads only, so other segments are not shown.</p>`;
    }
    body = html`${body}${sg ? html`<p class="ss-cap">Segmented by ${segBy}, as set on Strategic.</p>` : nothing}`;
    return this.tile('dcovs', `Impression share by segment · this period${this.win.cmp.g ? ` ${this.cmpText()}` : ''}`, 'Search impression share for each segment, this period against the comparison period. Paid Search only.', body, { cls: 'c12', xfTile: 'dcovs', sub: 'Which segments lose the most coverage?' });
  }

  renderProblem() {
    return html`<div class="ss-vhead"><h1>Strategic</h1><p class="ss-q">Where is the problem?</p><p>Every budget segment, by ${this.segField ? html`<b>${this.segLabel.toLowerCase()}</b>` : html`<b>position ${this.segPos}</b> of the campaign name`}. Click a metric to see it filtered to that segment, with a breakdown you choose. ${this.win.cmp.g ? 'Red cells moved the wrong way by 10% or more vs the comparison period.' : 'Choose a comparison period to colour the cells.'}</p></div>
      <div class="ss-grid">
        <div class="c12 ss-snap ${this.upd('pkpi')}">${this.renderPacingKpis()}</div>
        ${this.renderHeatmap()}
        ${this.renderBreakdown()}
      </div>`;
  }

  // ---------- Tab 3: Why did it happen?
  xpDim() { return XP_DIMS.find(x => x.v === this.xp.dim) || CELL('ad_group'); }

  // A measure the breakdown can show: impression share needs a whole campaign (or a whole publisher or media channel),
  // conversions need the ad group fact.
  xpMetricNote(k, b) {
    if (k === 'is' && !IS_DIMS.includes(b.v)) return 'Impression share is reported at campaign, publisher or media channel level only';
    if (this.hasSel && b.gran !== GRAN && CONV_KEYS.includes(k)) return CONV_NA;
    if (METRICS[k].value && !this.hasValue()) return 'No conversion value reported';
    return null;
  }

  xpMetrics() {
    const b = this.xpDim();
    const ok = k => !this.xpMetricNote(k, b);
    return { a: ok(this.xp.m) ? this.xp.m : 'spend', b: this.xp.m2 !== 'none' && ok(this.xp.m2) ? this.xp.m2 : null };
  }

  setXp(patch) {
    const next = { ...this.xp, ...patch };
    if ('dim' in patch && patch.dim !== this.xp.dim) next.pick = null;
    this.xp = next;
    this.reloadTile('xplr');
  }

  async loadXplr(tok) {
    const w = this.win;
    const b = this.xpDim();
    const dimF = f(b.field);
    const mm = this.xpMetrics();
    const gf = GRAIN_FIELD[this.xp.grain] || GRAIN_FIELD.Day;
    const fm = this.fieldOf(mm.a);
    const fm2 = mm.b ? this.fieldOf(mm.b) : null;
    const pick = this.xp.pick;
    const extra = pick != null ? { [dimF]: pick === '(none)' ? 'NULL' : lookerValue(pick) } : {};
    const run = g => this.qm([dimF, ...this.metricFields], this.filtersFor('xplr', { g, gran: b.gran }), [`${f('total_cost')} desc`], '500');
    const [cur, cmp, trend] = await Promise.all([
      run([w.s, w.e]),
      w.cmp.g ? run(w.cmp.g) : [],
      fm ? (SHOW_REVENUE ? this.qm([gf, ...this.metricFields], this.filtersFor('xplr', { g: [w.s, w.e], gran: b.gran, extra }), [`${gf} asc`], '1000')
        : this.q([gf, ...[fm, fm2].filter(Boolean)], this.filtersFor('xplr', { g: [w.s, w.e], gran: b.gran, extra }), [`${gf} asc`], '1000')) : [],
    ]);
    if (tok !== this.tok) return;
    const name = r => (r[dimF] == null || r[dimF] === '' ? '(none)' : String(r[dimF]));
    const mOf = r => { const m = this.rowM(r); if (!IS_DIMS.includes(b.v)) m.is = null; return m; };
    this.setD({ xplr: { dim: b.v, rows: cur.map(r => ({ name: name(r), m: mOf(r) })), prior: new Map(cmp.map(r => [name(r), mOf(r)])), trend: trend.map(r => ({ l: String(r[gf]), a: num(r[fm]), b: fm2 ? num(r[fm2]) : null })), grain: this.xp.grain, ma: mm.a, mb: mm.b, pick } });
  }

  renderXplr() {
    const b = this.xpDim();
    const x = this.d.xplr;
    const mm = this.xpMetrics();
    const mOpts = none => [...(none ? [{ v: 'none', l: 'None' }] : []), ...visibleKeys(XP_METRICS).map(k => ({ v: k, l: METRICS[k].l, dis: this.xpMetricNote(k, b) }))];
    const head = html`<div class="ss-vc">
      ${this.vsel('Break down by', 'The dimension the trend and table are split by.', b.v, XP_DIMS.map(d => ({ v: d.v, l: d.l })), v => this.setXp({ dim: v }))}
      ${this.vsel('Metric', 'The metric charted over time and shown in the table.', mm.a, mOpts(false), v => this.setXp({ m: v }))}
      ${this.vsel('Second metric', 'An optional second metric, drawn as a line on the right axis.', mm.b || 'none', mOpts(true), v => this.setXp({ m2: v }))}
      ${this.vsel('Granularity', 'Day, week or month for the trend.', this.xp.grain, XP_GRAINS, v => this.setXp({ grain: v }))}</div>`;
    let body;
    if (this.d.err && this.d.err.loadXplr) body = html`<div class="ss-empty" role="alert"><b>The explorer could not load.</b><span>${this.d.err.loadXplr}</span></div>`;
    else if (!x || x.dim !== b.v) body = html`<div class="ss-sk">Loading ${b.l.toLowerCase()} breakdown…</div>`;
    else {
      const ma = METRICS[x.ma];
      const hasCmp = !!this.win.cmp.g;
      const all = x.rows.filter(r => r.m.spend > 0 || r.m.imps > 0);
      const shown = x.pick == null ? all : all.filter(r => r.name === x.pick);
      const hv = this.hasValue();
      // Impression share needs whole campaigns (Paid Search only), so the column exists only for those breakdowns; other publishers read n/a.
      // The selected metric has its own dual-bar column, so it is not repeated as a plain column.
      const cols = ['imps', 'clicks', 'ctr', 'cpc', 'conv', 'cvr', 'cpa', ...(hv ? ['roas'] : []), ...(IS_DIMS.includes(b.v) ? ['is'] : [])].filter(k => k !== x.ma);
      // CPA or conv. rate without conversions read "—" (no value, no change).
      const curOf = r => cvz(x.ma, r.m[x.ma], r.m.conv);
      // A row with no value in either period: CPA and conversion rate have no conversions to divide by (Programmatic
      // records very few Leads, so most DV360 rows have none), shares exist for Paid Search only. Said in words, not "— / —".
      const convK = ['cpa', 'cvr', 'roas', 'aov'].includes(x.ma);
      const noneTxt = convK ? `No ${this.convLabel().toLowerCase()}` : 'n/a';
      const noneTip = convK ? `No ${this.convLabel().toLowerCase()} in ${hasCmp ? 'either period' : 'this period'}, so there is no ${ma.l}.` : `${ma.l} does not apply to this row.`;
      const prevOf = r => { const pm = x.prior.get(r.name); return pm ? cvz(x.ma, pm[x.ma], pm.conv) : null; };
      const chg = r => chgOf(curOf(r), prevOf(r));
      const val = (r, k) => (k === 'name' ? r.name : k === '__m' ? r.m.spend : k === '__ma' ? curOf(r) : k === 'delta' ? chg(r) : r.m[k]);
      const sorted = this.rowsOf('xplr', this.sortList('xplr', shown, val));
      // One scale for the visible rows: the largest current or previous value of the selected metric.
      const max = Math.max(...sorted.flatMap(r => [curOf(r), prevOf(r)]).filter(z => !nz(z) && z > 0), 1e-9);
      const bw = z => (nz(z) ? 0 : Math.max(0, Math.min(100, (100 * z) / max))).toFixed(1);
      const prevWord = this.applied.compare === 'yoy' ? 'last year' : 'previous';
      const metricKey = x.ma === 'spend' ? '__m' : '__ma';
      const pickRow = r => this.setXp({ pick: x.pick === r.name ? null : r.name });
      const total = shown.reduce((t, r) => t + r.m.spend, 0);
      const labels = x.trend.map(t => bucketShort(t.l, x.grain));
      const mb = x.mb ? METRICS[x.mb] : null;
      body = html`
        ${x.pick != null ? html`<div class="ss-xfbar"><span class="ss-xfpill">${b.l}: <b>${x.pick}</b><button aria-label="Clear the bar filter" @click=${() => this.setXp({ pick: null })}>×</button></span></div>` : nothing}
        ${b.note ? html`<p class="ss-warn">${b.note} Other publishers have no ${b.l.toLowerCase()} data, so totals here cover search only.</p>` : nothing}
        ${b.gran !== GRAN ? html`<p class="ss-cap">${this.convLabel()} can’t be split by ${b.l.toLowerCase()}, so conversion metrics are not available in this view.</p>` : nothing}
        <div class="ss-xgrid1">
          <div>${!x.trend.length ? this.emptyState('No data for this selection', 'Try a wider date range or clear the filters.') : html`<div class="ss-lg"><span><i class="c1"></i>${ma.l}</span>${mb ? html`<span><i class="c5"></i>${mb.l} (right axis)</span>` : nothing}</div>
            <div class="ss-svg" .chart=${W => combo({ W, H: 300, aria: `${ma.l}${mb ? ` and ${mb.l}` : ''} over time`, labels, bars: x.trend.map(t => t.a), line: mb ? x.trend.map(t => t.b) : null, lfmt: axisFmt(x.ma), rfmt: mb ? axisFmt(x.mb) : () => '', lint: isCount(x.ma), rint: !!mb && isCount(x.mb), akey: x.ma, bkey: x.mb || null, alt: true })}></div>
            ${this.srTable(`${ma.l}${mb ? ` and ${mb.l}` : ''} by ${x.grain.toLowerCase()}`, ['Period', ma.l, ...(mb ? [mb.l] : [])], x.trend.map(t => [bucketTitle(t.l, x.grain), ma.f(t.a), ...(mb ? [mb.f(t.b)] : [])]))}`}</div>
        </div>
        <div class="ss-lg"><span><i class="c1"></i>${ma.l}, current</span>${hasCmp ? html`<span><i class="c2"></i>${ma.l}, ${prevWord} period</span>` : nothing}</div>
        <div class="ss-tw"><table class="ss-xt"><thead><tr>${this.th('xplr', 'name', b.l, 'l')}${this.th('xplr', metricKey, hasCmp ? `${ma.l} \u00b7 current vs ${prevWord}` : ma.l, 'selm')}${x.ma === 'spend' ? nothing : this.th('xplr', '__m', 'Spend')}${cols.map(k => this.th('xplr', k, METRICS[k].l))}${this.th('xplr', 'delta', `Δ ${ma.l} ${hasCmp ? this.cmpText() : ''}`.trim())}</tr></thead>
          <tbody class="num">${sorted.map(r => { const d = chg(r); const cv = curOf(r); const low = lowVol(x.ma, r.m.conv) && !nz(cv); const t = low || NEUTRAL_STATUS.includes(x.ma) ? 'flat' : toneOf(d, METRICS[x.ma].pol === 'down', 0.0001); const pv = prevOf(r); return html`<tr class="hit ${x.pick === r.name ? 'sel' : ''}" tabindex="0" @click=${() => pickRow(r)} @keydown=${e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickRow(r); } }}><td class="l name" title=${r.name}>${r.name}</td><td class="selm${low ? ' lowv' : ''}" title=${`${ma.l}: ${nz(cv) ? '—' : exactOf(x.ma, cv)}${hasCmp ? ` (${prevWord} ${nz(pv) ? '—' : exactOf(x.ma, pv)})` : ''}`}><div class="ss-dual"><span class="ss-dbars" aria-hidden="true">${hasCmp ? html`<i class="ss-dcmp" style=${`width:${bw(pv)}%`}></i>` : nothing}<i class="ss-dcur" style=${`width:${bw(cv)}%`}></i></span><span class="ss-dlab">${nz(cv) && (!hasCmp || nz(pv)) ? html`<span class="nc" title=${noneTip}>${noneTxt}</span>` : html`${ma.f(cv)}${hasCmp ? html` <em>/ ${ma.f(pv)}</em>` : nothing}${low ? this.lowDot() : nothing}`}</span></div></td>${x.ma === 'spend' ? nothing : html`<td title=${exactOf('spend', r.m.spend)}>${usdC(r.m.spend)}</td>`}${cols.map(k => this.mcell(k, r.m[k], r.m.conv))}<td>${this.chg(chgTxt(d), t)}</td></tr>`; })}</tbody></table></div>${this.moreRows('xplr', shown.length)}
        ${IS_DIMS.includes(b.v) ? html`<p class="ss-cap">Search impression share covers Paid Search only (Google Ads, Microsoft Ads); other publishers read n/a.</p>` : html`<p class="ss-cap">Search impression share is reported at campaign, publisher or media channel level, for Paid Search only.</p>`}
        <p class="ss-cap">${shown.length} row${shown.length === 1 ? '' : 's'}, total spend ${usdC(total)}. Sorted by spend; click a column header to re-sort or a row to filter the trend. Performance Max asset groups appear under “Ad Group / Asset Group”: the platform reports less detail for them than for search ad groups.</p>`;
    }
    return this.tile('xplr', 'Explore by dimension', TIPS.xplr, body, { cls: 'c12', head, sub: `Every dimension and metric for ${rgText([this.win.s, this.win.e])}.` });
  }

  renderWhy() {
    const w = this.win;
    // Half-width tiles without a partner (Search coverage, Device, and Query intent when there is no Search in scope)
    // span the full row, so the grid never leaves an empty half.
    return html`<div class="ss-vhead"><h1>Campaign Deep Dive</h1><p class="ss-q">Why did it happen?</p><p>Every campaign and dimension for ${rgText([w.s, w.e])}. Click a bar to filter the trend and the table.</p></div>
      <div class="ss-grid">
        ${this.renderDctx()}
        ${this.renderTrendTile('dtrend', 'Campaign performance trend', 'When did the result change?')}
        <div class="ss-layer c12"><h2>Structure and queries</h2><p>Ad groups for every publisher; keywords, search terms, intent and match type for Paid Search only.</p></div>
        ${this.renderDag()}${this.renderDkw()}${this.renderDst()}${this.renderDint()}${this.renderDmt()}
        <div class="ss-layer c12"><h2>Search coverage</h2><p>How often the search ads showed, and the views lost to ad rank or budget. Paid Search only (Google Ads, Microsoft Ads).</p></div>
        ${this.renderDcov()}${this.renderCovSeg()}
        <div class="ss-layer c12"><h2>Devices</h2><p>How results differ by device.</p></div>
        ${this.renderDdev()}
        ${this.renderXplr()}
      </div>`;
  }

  // ---------- Ask the data (Conversational Analytics)
  // The selection in the filter bar, sent as a preamble so the agent answers for the same slice.
  chatContext() {
    const a = this.applied;
    const w = this.win;
    const presets = this.presets(this.meta.dataEnd);
    const parts = [];
    parts.push(`period = ${a.range === 'custom' ? 'Custom range' : (presets[a.range] || {}).label || a.range} (${iso(w.s)} to ${iso(w.e)}; Looker filter date_date = ${range(w.s, w.e)}, end date excluded)`);
    if (w.cmp.g) parts.push(`compare with ${a.compare === 'yoy' ? 'same period last year' : 'previous period'} (${iso(w.cmp.g[0])} to ${iso(w.cmp.g[1])}; Looker filter date_date = ${range(w.cmp.g[0], w.cmp.g[1])})`);
    if (a.account && !this.scopeHidden) parts.push(`account = ${a.account}`);
    if (a.channel && !this.scopeHidden) parts.push(`campaign type = ${a.channel}`);
    if (campList(a.campaign).length && !this.scopeHidden) parts.push(`campaign = ${this.campNames(a.campaign, '; ')}`);
    // The conversion as an explicit filter instruction, so the agent counts exactly what the app counts.
    const sel = this.convSel(a.conv);
    parts.push(`conversion = ${sel.join(' + ')}${sel.length > 1 ? ' (added together)' : ''}: filter conversion_key_filter = ${this.convKeysOf(a.conv).map(convEsc).join(',')} (exact Publisher / Conversion Type pairs of ${sel.length === 1 ? 'this conversion type' : 'these conversion types'}; never filter it by conversion type name) and use the _filtered measures (total_conversions_filtered, cpa_filtered, conversion_rate_filtered); spend stays unfiltered`);
    // The other conversion types in the data (the Conversion picker's list), with their exact pairs: a question that
    // names one is filtered by exactly those pairs, and its answer maps back onto the picker.
    const others = (this.opts.types || []).filter(t => !sel.includes(t.v));
    if (others.length) parts.push(`other conversion types in this dashboard (when my question names one, filter conversion_key_filter = exactly its pairs) = ${others.map(t => `${t.v}: ${t.keys.map(convEsc).join(',')}`).join(' | ')}`);
    return `[App context: ${parts.join('; ')}. Use this unless my question names something else.]`;
  }

  // The selected campaigns for the chat: at most 20 names, then "and N more".
  campNames(v, sep) {
    const c = campList(v);
    return c.length > 20 ? `${c.slice(0, 20).join(sep)}${sep}and ${c.length - 20} more` : c.join(sep);
  }

  // Plain-language version of chatContext() for the page; the raw text is still what the agent receives.
  chatSummary() {
    const a = this.applied;
    const w = this.win;
    const presets = this.presets(this.meta.dataEnd);
    const period = a.range === 'custom' ? 'Custom range' : (presets[a.range] || {}).label || a.range;
    const parts = [`${period} (${lab(w.s)}–${lab(w.e)})${w.cmp.g ? ` ${this.cmpText()}` : ''}`];
    if (a.account && !this.scopeHidden) parts.push(`Account: ${a.account}`);
    if (a.channel && !this.scopeHidden) parts.push(`Campaign type: ${a.channel}`);
    if (campList(a.campaign).length && !this.scopeHidden) parts.push(`${campList(a.campaign).length > 1 ? 'Campaigns' : 'Campaign'}: ${this.campNames(a.campaign, ', ')}`);
    parts.push(`Conversion: ${this.convLabel()}`);
    return `Answers use: ${parts.join(' · ')}`;
  }

  // The agent's display name, read once from Looker so the subtitle follows renames.
  async readAgentName() {
    const hooks = this.constructor.askHooks;
    if (this.agentNameRead || !hooks) return;
    this.agentNameRead = true;
    try {
      await hooks.whenSdkReady();
      const sdk = hooks.getCoreSDK();
      const agent = sdk && await sdk.ok(sdk.get(`/agents/${AGENT_ID}`));
      if (agent && agent.name) this.agentName = agent.name;
    } catch (e) { /* keep the fallback name */ }
  }

  // ---------- Answer links (Ask the data). The tab an answer links to (rule at SRC_DEEP_FIELDS); `fields` are the agent's query fields.
  sourceTab(question, fields) {
    const names = fields.map(n => String(n).toLowerCase());
    const base = names.map(n => n.split('.').pop());
    if (base.some(n => SRC_DEEP_FIELDS.includes(n))) return 'why';
    if (names.some(n => n.startsWith(`${BS_EXPLORE}.`))) return 'track';
    if (base.some(n => SRC_STRAT_FIELDS.includes(n))) return 'problem';
    // Impression share lost to budget is a search metric, not the budget card.
    const q = String(question || '').replace(/(impression share|lost is|lost impression)[^.?!]*/gi, ' ');
    const hit = SRC_TEXT.find(([, re]) => re.test(q));
    return hit ? hit[0] : 'track';
  }

  // Field names of the agent's query: the generated Looker query when the response carries one, and the result columns.
  answerFields(msgs, tables) {
    const out = new Set();
    const grab = q => { if (q && Array.isArray(q.fields)) q.fields.forEach(x => { if (typeof x === 'string') out.add(x); else if (x && x.name) out.add(x.name); }); };
    msgs.forEach(m => { const d = m.data || {}; grab(d.generatedLookerQuery); grab(d.query && d.query.looker); grab(d.lookerQuery); });
    tables.forEach(t => t.fields.forEach(fl => out.add(fl.name)));
    return [...out];
  }

  // The link under an answer: the tab, the selection the question was asked with, and the readable text.
  sourceLink(question, fields, asked) {
    const tab = this.sourceTab(question, fields);
    const a = asked.applied;
    const seg = asked.seg;
    const presets = this.presets(this.meta.dataEnd);
    const parts = [TAB_LABELS[tab]];
    if (tab === 'track') parts.push(this.overviewDates());
    else parts.push(a.range === 'custom' ? `${lab(a.s)}–${labY(a.e)}` : (presets[a.range] || {}).label || a.range);
    parts.push(this.convLabel(a.conv));
    if (tab === 'why') {
      if (a.account) parts.push(a.account);
      if (a.channel) parts.push(a.channel);
      const c = campList(a.campaign);
      if (c.length) parts.push(c.length === 1 ? c[0] : `${c.length} campaigns`);
    }
    if (tab === 'problem' && seg != null) parts.push(`by ${(SEG_BY.find(o => o.v === seg) || {}).l || seg}`);
    return { tab, applied: a, seg, text: `See it in ${parts.join(' · ')}`, url: DASH_HREF };
  }

  // The link's target from the agent's MAIN query (see "Answer scope"): tab, filter bar, trend grain, segment, and the
  // label of what is applied. Whatever the query used that this app cannot show is listed as not applied. Null when the
  // response has no query or cannot be read: the link then keeps the selection the question was asked with.
  answerScope(question, msgs, asked, charts) {
    try {
      const qs = asQueries(msgs);
      const q = asMain(qs, charts);
      if (!q) return null;
      const a = asked.applied;
      const meta = this.meta;
      // A budget-sheet query: the Overview (its own month), with the selection the question was asked with.
      if (q.fields.some(n => String(n).toLowerCase().startsWith(`${BS_EXPLORE}.`))) return null;
      const ap = structuredClone(a);
      let seg = asked.seg;
      let grain = null;
      const skipped = [];
      const today = asToday();
      const { w, grain: qGrain, dv } = asQueryWindow(q, today);
      if (w) {
        const s = Math.max(w[0], meta.dataMin);
        const e = Math.min(w[1], meta.dataEnd);
        if (s <= e) {
          const P = this.presets(meta.dataEnd);
          const k = Object.keys(P).find(x => P[x] && P[x].s != null && Math.max(P[x].s, meta.dataMin) === s && P[x].e === e);
          Object.assign(ap, { range: k || 'custom', s, e });
          const ws = qs.filter(x => x !== q).map(x => asQueryWindow(x, today).w).filter(Boolean);
          if (ws.some(x => x[1] === s - AS_DAY)) ap.compare = 'prev';
          else if (ws.some(x => new Date(x[0]).getUTCFullYear() === new Date(s).getUTCFullYear() - 1 && Math.abs(x[0] + 365 * AS_DAY - s) <= AS_DAY)) ap.compare = 'yoy';
        } else skipped.push('period (outside the data)');
      } else if (dv != null) skipped.push(`period "${dv}"`);
      // Conversion: the listed types the query's exact pairs belong to (the pairs must lie within the available types).
      const cv = asConv(q, this.opts.actKeys || []);
      if (cv.keys) {
        const m = convTypesOfKeys(cv.keys, this.opts.types || []);
        if (m && m.types.length) {
          ap.conv = this.convSel(m.types);
          if (!m.exact) skipped.push(`the publisher limit of the answer's conversion (the dashboard counts ${m.types.join(' + ')} on every publisher that reports ${m.types.length === 1 ? 'it' : 'them'})`);
        } else skipped.push(`conversion ${cv.keys.length === 1 ? `"${cv.keys[0]}"` : `(${cv.keys.length} actions)`}: not a conversion type in this dashboard`);
      } else if (cv.all) skipped.push('all conversions (not a Conversion option here)');
      else if (cv.bad) skipped.push(cv.bad);
      [['account', 'account', this.opts.accounts, 'Account'], ['channel', 'channel', this.opts.channels, 'Campaign type']].forEach(([k, base, list, l]) => {
        const o = asOne(q, base);
        if (o.v != null && (list || []).includes(o.v)) ap[k] = o.v;
        else { ap[k] = ''; if (o.v != null || o.bad) skipped.push(`${l} "${o.v ?? o.bad}"`); }
      });
      const cq = asFilter(q, 'campaign');
      if (cq == null || cq === '') ap.campaign = [];
      else {
        const l = asList(cq);
        const ok = l && (this.opts.campTrunc ? l : l.filter(c => this.opts.campaigns.includes(c)));
        if (ok && ok.length === l.length) ap.campaign = ok; else { ap.campaign = []; skipped.push(`campaign "${cq}"`); }
      }
      // Tab: the same rules as before, on the main query; a trend (date dimension) with no other deciding field opens the
      // Campaign Deep Dive trend, the one chart here with a Day / Week / Month grain.
      const names = q.fields.map(n => String(n).toLowerCase());
      const base = names.map(asBase);
      const decided = base.some(n => SRC_DEEP_FIELDS.includes(n) || SRC_STRAT_FIELDS.includes(n)) || names.some(n => n.startsWith(`${BS_EXPLORE}.`));
      let tab = qGrain && !decided ? 'why' : this.sourceTab(question, q.fields);
      // The Overview always shows its own month: totals for any other window open Campaign Deep Dive, which follows the range.
      if (tab === 'track' && w) { const ow = this.overviewWin(); if (ow.s !== ap.s || ow.e !== ap.e) tab = 'why'; }
      // Publisher / media channel: no filter here; the Strategic tab segments by it.
      ['publisher', 'media_channel'].forEach(b => {
        const o = asOne(q, b);
        if (o.v == null && !o.bad) return;
        if (tab === 'problem') { seg = b; skipped.push(`${b.replace('_', ' ')} "${o.v ?? o.bad}" (shown as a segment, not filtered)`); } else skipped.push(`${b.replace('_', ' ')} "${o.v ?? o.bad}" filter`);
      });
      if (tab === 'problem' && base.includes('publisher')) seg = 'publisher';
      else if (tab === 'problem' && base.includes('media_channel')) seg = 'media_channel';
      const done = new Set(['granularity', 'date_date', 'conversion_key_filter', 'conversion_key', 'conversion_type_filter', 'conversion_type', 'account', 'channel', 'campaign', 'publisher', 'media_channel', 'client']);
      Object.keys(q.filters).map(asBase).filter(b => !done.has(b)).forEach(b => skipped.push(`${b.replace(/_/g, ' ')} filter`));
      if ((tab === 'track' || tab === 'problem') && (ap.account || ap.channel || campList(ap.campaign).length)) skipped.push('account / campaign type / campaign (not shown on this tab)');
      // Trend grain on Campaign Deep Dive, within what the range allows (the tab's own rule, trendAvail).
      const days = Math.round((ap.e - ap.s) / AS_DAY) + 1;
      if (qGrain && tab === 'why') {
        const allowed = { Day: days <= 120, Week: days >= 14, Month: days >= 60, Quarter: days >= 180 };
        if (allowed[qGrain]) grain = qGrain; else skipped.push(`${qGrain.toLowerCase()} grain (not available for ${days} days)`);
      }
      const P = this.presets(meta.dataEnd);
      const parts = [TAB_LABELS[tab]];
      if (tab === 'track') parts.push(this.overviewDates());
      else parts.push(ap.range === 'custom' ? `${lab(ap.s)}–${labY(ap.e)}` : (P[ap.range] || {}).label || ap.range);
      if (grain) parts.push(AS_GRAIN_WORD[grain]);
      parts.push(this.convLabel(ap.conv));
      if (tab === 'why') {
        if (ap.account) parts.push(ap.account);
        if (ap.channel) parts.push(ap.channel);
        const c = campList(ap.campaign);
        if (c.length) parts.push(c.length === 1 ? c[0] : `${c.length} campaigns`);
      }
      if (tab === 'problem' && seg != null) parts.push(`by ${(SEG_BY.find(o => o.v === seg) || {}).l || seg}`);
      const title = [`Applies: ${parts.slice(1).join(' · ')}${tab !== 'track' && ap.compare !== 'none' ? ` (vs ${ap.compare === 'yoy' ? 'last year' : 'previous period'})` : ''}.`,
        ...(skipped.length ? [`Not applied: ${skipped.join('; ')}.`] : [])].join(' ');
      return { tab, applied: ap, seg, grain, scoped: true, text: `See it in ${parts.join(' · ')}${skipped.length ? ' (partly)' : ''}`, title, url: DASH_HREF,
        main: { name: q.name, fields: q.fields, filters: q.filters, sorts: q.sorts } };
    } catch (e) {
      return null;
    }
  }

  // Chart words of an answer (see asRelabel): the selected conversion's word and CPA, as in Campaign Deep Dive.
  chartWords(msgs, applied) { return asChartWords(asQueries(msgs), this.convLabel(applied.conv)); }

  // Same window: switch tab and apply the answer's scope (or the selection the question was asked with).
  async openSource(src) {
    if (!src) return;
    if (src.tab === 'problem' && src.seg !== undefined && src.seg !== this.sg.position) this.sg = { ...this.sg, position: src.seg, sel: null };
    const same = JSON.stringify(src.applied) === JSON.stringify(this.applied);
    const grain = src.grain && src.grain !== this.vc.dtrend.grain ? src.grain : null;
    if (same) {
      this.setTab(src.tab);
      if (grain) this.setVC('dtrend.grain', grain);
    } else {
      if (grain) this.vc = { ...this.vc, dtrend: { ...this.vc.dtrend, grain } };
      this.tab = src.tab;
      this.menu = null; this.cpick = null; this.convpick = null; this.cbxOpen = null;
      this.pending = structuredClone(src.applied);
      await this.applyFilters();
      this.loadOptions();
    }
    try { window.scrollTo({ top: 0 }); } catch (e) { /* no window scroll */ }
  }

  async ask(text) {
    const question = String(text || '').trim();
    const hooks = this.constructor.askHooks;
    if (!question || this.chatBusy || !hooks) return;
    this.draft = '';
    // The selection the question is asked with (the agent gets it in chatContext); its answer links to the same one.
    const asked = { applied: structuredClone(this.applied), seg: this.sg.position };
    this.chat = [...this.chat, { role: 'user', text: question }];
    this.chatBusy = true;
    try {
      await hooks.whenSdkReady();
      const sdk = hooks.getCoreSDK();
      if (!sdk) throw new Error('Looker connection not ready yet. Try again in a few seconds.');
      if (!this.conversationId) {
        const conv = await sdk.ok(sdk.post('/conversations', null, { name: question.slice(0, 80), agent_id: AGENT_ID }));
        this.conversationId = conv.id;
      }
      // The agent often needs 30-90 s (it plans, runs queries, then writes), longer than the SDK default timeout.
      const resp = await sdk.ok(sdk.post('/conversational_analytics/chat', null, {
        conversation_id: this.conversationId,
        user_message: `${this.chatContext()}\n${question}`,
      }, { timeout: 300 }));
      const msgs = parseChatResponse(resp).map((m) => m.systemMessage || {});
      const texts = msgs.map((m) => m.text).filter(Boolean);
      const final = texts.filter((t) => t.textType === 'FINAL_RESPONSE');
      const answer = (final.length ? final : texts.filter((t) => t.textType !== 'THOUGHT').slice(-1))
        .map((t) => (t.parts || []).join('\n')).join('\n\n');
      // Charts come as Vega-Lite specs; query results as rows with display names and formatted values.
      const charts = msgs.map((m) => m.chart?.result?.vegaConfig).filter(Boolean);
      const tables = msgs.map((m) => m.data?.result).filter((r) => r && Array.isArray(r.data) && r.data.length)
        .map((r) => ({
          name: r.name,
          fields: (r.schema?.fields || Object.keys(r.data[0]).map((name) => ({ name }))).map((fl) => ({ name: fl.name, label: fl.displayName || fl.name })),
          rows: r.formattedData && r.formattedData.length === r.data.length ? r.formattedData : r.data,
        }));
      const got = !!(answer || charts.length || tables.length);
      // The link follows the agent's main query when it can be read (answerScope), else the selection asked with.
      const scope = got ? this.answerScope(question, msgs, asked, charts) : null;
      const words = this.chartWords(msgs, scope ? scope.applied : asked.applied);
      this.chat = [...this.chat, {
        role: 'agent', charts: charts.map(c => asRelabel(c, words)), tables,
        text: answer || (charts.length || tables.length ? '' : 'The agent returned no answer. Try rephrasing the question.'),
        src: got ? (scope || this.sourceLink(question, this.answerFields(msgs, tables), asked)) : null,
      }];
    } catch (err) {
      const msg = err?.message || (typeof err === 'object' ? JSON.stringify(err) : String(err));
      this.chat = [...this.chat, { role: 'error', text: `Could not get an answer: ${msg}` }];
    } finally {
      this.chatBusy = false;
      this.updateComplete.then(() => {
        const log = this.querySelector('.ss-chat-log');
        if (log) log.scrollTop = 0;
      });
    }
  }

  // Vega-Lite charts from the agent are drawn after render (vega-embed needs the element in the DOM).
  // Charts are drawn at the pixel width of their container (the type never scales), and again when the width changes.
  // The hexagon's centre value: measured once drawn, shrunk until it fits the inner hexagon with its padding.
  fitHexText() {
    this.querySelectorAll('text.hx-c[data-maxw]').forEach(t => {
      const max = parseFloat(t.dataset.maxw);
      let fs = parseFloat(t.style.fontSize) || HEX.maxFont;
      let len = 0;
      try { len = t.getComputedTextLength(); } catch (e) { return; }
      if (!len) return; // not laid out yet (hidden tab)
      const cy = HEX.cy;
      for (let i = 0; i < 12 && len > max && fs > 8; i += 1) {
        fs = Math.max(8, fs * (max / len) * 0.98);
        t.style.fontSize = `${fs.toFixed(1)}px`;
        t.setAttribute('y', (cy + fs * 0.35).toFixed(1));
        len = t.getComputedTextLength();
      }
    });
  }

  drawCharts() {
    this.querySelectorAll('.ss-svg').forEach(el => {
      if (typeof el.chart !== 'function') return;
      const w = Math.round(el.clientWidth);
      if (w >= 120) el.innerHTML = el.chart(w);
    });
  }

  updated(changed) {
    super.updated?.(changed);
    this.ldRotate();
    // The sticky header's height, so a scrolled-to block (the Strategic metric detail) lands below it, not under it.
    const stick = this.querySelector('.ss-sticky');
    if (stick) this.style.setProperty('--ss-stick-h', `${Math.ceil(stick.getBoundingClientRect().height)}px`);
    this.drawCharts();
    this.fitHexText();
    if (this._tipAnchor && !this._tipAnchor.isConnected) this.tipHide();
    const hooks = this.constructor.askHooks;
    if (this.tab !== 'ask' || !hooks) return;
    for (const el of this.querySelectorAll('.ss-vega')) {
      if (el._drawn === el.spec || !el.spec) continue;
      el._drawn = el.spec;
      const spec = { ...el.spec, width: 'container', autosize: { type: 'fit', contains: 'padding' } };
      hooks.vegaEmbed(el, spec, { actions: false, renderer: 'svg', ast: true, expr: hooks.expressionInterpreter })
        .catch((err) => { el.textContent = `Could not draw the chart: ${err?.message || err}`; });
    }
  }

  newChat() {
    this.chat = [];
    this.conversationId = null;
  }

  // Question + answer pairs, newest pair first, so the latest answer sits right under the input box.
  exchanges() {
    const groups = [];
    for (const m of this.chat) {
      if (m.role === 'user' || !groups.length) groups.push([]);
      groups[groups.length - 1].push(m);
    }
    return groups.reverse().flat();
  }

  renderAsk() {
    if (!this.constructor.askHooks) {
      return html`<div class="ss-vhead"><h1>✦ Ask the data</h1><p>Answers come from Gemini in Looker and use the selection in the filter bar. Each answer links to the tab that shows the number, with the same filters.</p></div>
        <article class="ss-tile ss-ph c12"><div class="ss-empty" role="status"><b>Chat with Gemini is coming soon. It will run when this dashboard is published as a Looker extension.</b></div></article>`;
    }
    this.readAgentName();
    return html`<div class="ss-vhead"><h1>✦ Ask the data</h1><p>Answers come from Gemini in Looker and use the selection in the filter bar. Each answer links to the tab that shows the number, with the same filters.</p></div>
      <div class="ss-chat">
        <div class="ss-chat-bar">
          <div class="ss-chat-ctx"><span>${this.chatSummary()}</span>
            <details><summary>Show context sent to the agent</summary><code>${this.chatContext()}</code></details></div>
          <button class="ss-btn" @click=${() => this.newChat()} ?disabled=${this.chatBusy}>New chat</button>
        </div>
        <form class="ss-chat-input" @submit=${(e) => { e.preventDefault(); this.ask(this.draft); }}>
          <textarea rows="2" placeholder="Ask a question about spend, conversions, CPA, impression share…" .value=${this.draft}
            @input=${(e) => { this.draft = e.target.value; }}
            @keydown=${(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.ask(this.draft); } }}></textarea>
          <button type="button" @click=${() => this.ask(this.draft)} ?disabled=${this.chatBusy || !this.draft.trim()}>Send</button>
        </form>
        <div class="ss-chat-log">
          ${this.chat.length ? nothing : html`
            <div class="ss-chat-empty">
              <div>Ask anything about ${this.applied.client || BRAND.clientName}’s cross-channel performance (${this.pubsText()}). For example:</div>
              <div class="ss-chat-sugg">${ASK_SUGGESTIONS.map((q) => html`<button class="ss-chip-btn" @click=${() => this.ask(q)}>${q}</button>`)}</div>
            </div>`}
          ${this.chatBusy ? html`<div class="ss-msg agent"><div class="ss-typing">Thinking… the agent runs queries before answering, this can take about a minute.</div></div>` : nothing}
          ${this.exchanges().map((m) => m.role === 'user'
    ? html`<div class="ss-msg user"><div>${m.text}</div></div>`
    : html`<div class="ss-msg ${m.role}"><div>
                ${m.text ? html`<div class="ss-md" .innerHTML=${m.role === 'agent' ? markdown(m.text) : mdEscape(m.text)}></div>` : nothing}
                ${(m.charts || []).map((spec) => html`<div class="ss-vega" .spec=${spec}></div>`)}
                ${(m.tables || []).map((t) => html`
                  <details class="ss-data" ?open=${!(m.charts || []).length && t.rows.length <= 15}>
                    <summary>Data: ${t.name || 'query result'} (${t.rows.length} row${t.rows.length === 1 ? '' : 's'})</summary>
                    <div class="ss-table-wrap"><table>
                      <tr>${t.fields.map((fl) => html`<th>${fl.label}</th>`)}</tr>
                      ${t.rows.slice(0, 200).map((r) => html`<tr>${t.fields.map((fl) => html`<td>${r[fl.name] ?? ''}</td>`)}</tr>`)}
                    </table></div>
                  </details>`)}
                ${m.src ? html`<a class="ss-link ss-srclink" href=${m.src.url} title=${m.src.title || "Opens that tab here with the same filters"}
                  @click=${(e) => { e.preventDefault(); this.openSource(m.src); }}>${m.src.text} →</a>` : nothing}
              </div></div>`)}
        </div>
        <p class="ss-cap">Answers come from Gemini in Looker and can be wrong: check key numbers against the Overview tab.</p>
      </div>`;
  }

  // ---------- Chart Builder (tab "build"): state, query plan and handlers. See CBX_RULES for the chart rules.
  cbxNewChart() {
    const e = iso(this.meta.dataEnd);
    return { type: 'line', grain: 'AdGroup', media: 'All', s: cbxAdd(e, -27), e, timeGrain: 'day', period: '', dims: [CBX_NONE],
      measures: ['cost', CBX_NONE, CBX_NONE], topN: 10, conv: [...this.convDef], filters: [], note: '' };
  }

  // Called when the tab opens (ensureTab): the first chart and its first query.
  cbxEnsure() {
    if (!this.cb) {
      this.cb = { layout: 'stacked', charts: [this.cbxNewChart()] };
      this.cbd = [];
      this._cbxSeq = [];
      this._cbxT = [];
      this._cbxFid = 0;
      this.cbxViewsInit();
    }
    if (!this._cbxMq && window.matchMedia) {
      this._cbxMq = window.matchMedia(`(max-width: ${CBX_SIDE_MIN}px)`);
      this._cbxMqFn = () => { this.cbxNarrow = this._cbxMq.matches; };
      this._cbxMq.addEventListener('change', this._cbxMqFn);
      this._cbxMqFn();
    }
    this.cb.charts.forEach((c, i) => { if (!(this.cbd[i] && this.cbd[i].built)) this.cbxRefresh(i); });
  }

  cbxPatch(i, patch) { this.cb = { ...this.cb, charts: this.cb.charts.map((c, j) => (j === i ? { ...c, ...patch } : c)) }; }
  cbxData(i, patch) { const d = [...(this.cbd || [])]; d[i] = { ...(d[i] || {}), ...patch }; this.cbd = d; }
  cbxRule(c) { return CBX_RULES[c.type]; }
  cbxDims(c) { return c.dims.filter(k => k !== CBX_NONE); }
  cbxMeasures(c) { return c.measures.filter(k => k !== CBX_NONE); }
  cbxHasConv(c) { return this.cbxMeasures(c).some(k => cbxMeas(k).conversion); }
  cbxHasCov(c) { return this.cbxMeasures(c).some(k => cbxMeas(k).coverage); }
  cbxShowGrain(c) { const t = this.cbxRule(c).timeGrain; return t === 'always' || (t === 'whenDateDim' && this.cbxDims(c).includes('date')); }
  cbxPeriods(c) { return cbxPeriodsBack(c.timeGrain, iso(this.meta.dataEnd)); }
  cbxUsesPeriod(c) { return !!this.cbxRule(c).period; }
  cbxPeriod(c) { return this.cbxPeriods(c).find(p => p.key === c.period) || null; }
  cbxApplied(c) { return c.filters.filter(r => r.field !== CBX_NONE && cbxFilterExpr(r) !== null); }
  cbxFilterable(c) { return Object.keys(CBX_FILTERABLE).filter(k => cbxDim(k).g.includes(c.grain)); }
  cbxOps(r) { return r.tooMany ? ['contains'] : CBX_FILTERABLE[r.field] || ['is', 'is_not']; }
  // Max measures right now (Line and Area allow fewer once a breakdown is set).
  cbxMaxMeasures(rule, dims) { return dims.some(k => k !== CBX_NONE) && rule.measures.maxWithBreakdown ? rule.measures.maxWithBreakdown : rule.measures.max; }
  cbxDimField(c, key) { const d = cbxDim(key); return f(d.date ? d.tf[c.timeGrain] : d.field); }
  cbxAllowedDims(c, rule = this.cbxRule(c)) { return CBX_DIMS.filter(d => d.g.includes(c.grain) && (rule.allowDateDim || d.key !== 'date')); }
  cbxAllowedMeasures(c, rule = this.cbxRule(c)) { return CBX_MEASURES.filter(m => cbxMeasOk(m, c.grain) && (!rule.additiveOnly || m.additive)); }
  // A date value that is a period not fully inside the dates (display only: hollow / lighter, "(partial)").
  cbxPartial(c, v) {
    if (c.timeGrain === 'day' || this.cbxUsesPeriod(c)) return false;
    const b = cbxBounds(c.timeGrain, v);
    return !!b && (b.from < c.s || b.to > c.e);
  }
  cbxDates(c) { const p = this.cbxUsesPeriod(c) ? this.cbxPeriod(c) : null; return p ? { from: p.from, to: p.to } : { from: c.s, to: c.e }; }

  // The chart's own filters: never the Pacing date range, comparison or conversion.
  cbxFilters(c, { custom = true, conv = true } = {}) {
    const fl = { ...(this.dashboardFilters || {}) };
    fl[f('client')] = lookerValue(DEFAULT_CLIENT); // belt and braces: the explore is Stokke-only
    fl[f('granularity')] = c.grain; // always: never mix data levels
    const { from, to } = this.cbxDates(c);
    fl[f('date_date')] = range(parse(from), parse(to));
    if (CBX_MEDIA[c.grain].length > 1 && c.media !== 'All') fl[f('media_channel')] = cbxEsc(c.media);
    // The same conversion filter as the other tabs: the exact Publisher / Conversion_Type keys of the chart's selection.
    if (conv && this.cbxHasConv(c)) fl[f('conversion_key_filter')] = convFilter(this.convKeysOf(c.conv));
    if (custom) this.cbxApplied(c).forEach(r => { fl[f(cbxDim(r.field).field)] = cbxFilterExpr(r); });
    return fl;
  }

  // A plan, or { invalid: what to pick }.
  cbxPlan(c) {
    const rule = this.cbxRule(c);
    const measures = this.cbxMeasures(c).map(cbxMeas);
    if (measures.length < rule.measures.min) return { invalid: rule.measures.labels ? `Pick a measure for both ${rule.measures.labels.join(' and ')}.` : 'Pick at least one measure to draw a chart.' };
    const missing = rule.dimSlots.find((s, i) => s.req && c.dims[i] === CBX_NONE);
    if (missing) return { invalid: `Pick a ${missing.l.replace(/ \(.*\)$/, '')} dimension.` };
    const dims = [...rule.fixedDims, ...this.cbxDims(c)].sort((a, b) => (a === 'date' ? -1 : b === 'date' ? 1 : 0)); // date first
    const dimFields = dims.map(k => this.cbxDimField(c, k));
    const measureFields = measures.map(m => f(m.field));
    const helpers = [];
    measures.forEach(m => { if (m.requires && !measureFields.includes(f(m.requires)) && !helpers.includes(f(m.requires))) helpers.push(f(m.requires)); });
    const hasDate = dims.includes('date');
    const filters = this.cbxFilters(c);
    const base = { dims, dimFields, measures, measureFields, helpers, hasDate, filters };
    if (c.type === 'scorecard') {
      const p = this.cbxPeriod(c);
      if (!p) return { invalid: 'Pick a period.' };
      return { ...base, kind: 'scorecard', period: p, query: { fields: [...measureFields, ...helpers], sorts: [], limit: '1' } };
    }
    if (c.type === 'table' || c.type === 'scatter') {
      return { ...base, kind: c.type, query: { fields: [...dimFields, ...measureFields, ...helpers], sorts: hasDate ? [`${dimFields[0]} asc`] : [`${measureFields[0]} desc`], limit: c.type === 'table' ? '1000' : '200' } };
    }
    // Line / area / bar / column (+ stacked), combo, pie / donut: a category axis and an optional series dimension.
    return { ...base, kind: 'xy', catField: dimFields[0], catKey: dims[0], seriesField: dimFields[1] || null, seriesKey: dims[1] || null,
      topN: rule.topN ? c.topN : null, maxSeries: rule.maxSeries || 10, categoryLimit: rule.categoryLimit || 25, otherBucket: !!rule.otherBucket };
  }

  async cbxFetchXY(plan) {
    const { catField, seriesField, measureFields, helpers } = plan;
    const m1 = measureFields[0];
    const filters = { ...plan.filters };
    const q = (fields, sorts, limit) => this.q(fields, { ...filters }, sorts, String(limit));
    let catOrder = null;
    let seriesVals = null;
    if (plan.topN && seriesField) {
      // Top N categories by the first measure, then the grouped rows for those categories only.
      const top = await q([catField, m1], [`${m1} desc`], plan.topN);
      catOrder = top.map(r => r[catField]);
      if (!catOrder.length) return { rows: [], catOrder: [], seriesVals: [] };
      filters[catField] = cbxList(catOrder);
    }
    if (seriesField) {
      const top = await q([seriesField, m1], [`${m1} desc`], plan.maxSeries);
      seriesVals = top.map(r => r[seriesField]);
      if (!seriesVals.length) return { rows: [], catOrder: catOrder || [], seriesVals: [] };
      filters[seriesField] = cbxList(seriesVals);
    }
    const fields = [catField, ...(seriesField ? [seriesField] : []), ...measureFields, ...helpers];
    const rows = await q(fields, plan.hasDate ? [`${catField} asc`] : [`${m1} desc`], seriesField ? 5000 : plan.hasDate ? 500 : (plan.topN || plan.categoryLimit));
    let otherRow = null;
    if (plan.otherBucket && rows.length >= plan.topN) {
      // "Other" = the same LookML measure for every value outside the Top N (a Looker query, no sums in JavaScript).
      const excl = rows.map(r => `-${r[catField] == null ? 'NULL' : cbxEsc(r[catField])}`).join(',');
      filters[catField] = filters[catField] ? `${filters[catField]},${excl}` : excl;
      const rest = await q([...measureFields], [], 1);
      otherRow = rest[0] || null;
    }
    return { rows, catOrder, seriesVals, otherRow };
  }

  cbxQueue(i) { clearTimeout(this._cbxT[i]); this._cbxT[i] = setTimeout(() => this.cbxRefresh(i), 150); }

  async cbxRefresh(i) {
    const c = this.cb && this.cb.charts[i];
    if (!c) return;
    const built = this.cbxPlan(c);
    const seq = (this._cbxSeq[i] = (this._cbxSeq[i] || 0) + 1);
    if (built.invalid) { this.cbxData(i, { built, rows: [], error: '', loading: false, roasNa: 0 }); return; }
    this.cbxData(i, { built, loading: true, error: '' });
    this.busy += 1;
    try {
      let raw;
      if (built.kind === 'xy') {
        const res = await this.cbxFetchXY(built);
        raw = res.rows;
        built.catOrder = res.catOrder;
        built.seriesVals = res.seriesVals;
        built.otherValue = res.otherRow ? num(res.otherRow[built.measureFields[0]]) : null;
      } else raw = await this.q(built.query.fields, built.filters, built.query.sorts, built.query.limit);
      if (seq !== this._cbxSeq[i]) return;
      // ROAS: n/a where filtered revenue is 0 or empty. Values come straight from LookML.
      let na = 0;
      const roas = built.measures.find(m => m.key === 'roas');
      const out = raw.map(r => {
        const row = { ...r };
        built.measureFields.forEach(fld => { row[fld] = num(row[fld]); });
        if (roas && !(num(r[f('total_revenue_filtered')]) > 0)) { row[f(roas.field)] = null; na += 1; }
        return row;
      });
      // Categories: keep the Looker sort, n/a values last.
      if (!built.hasDate && built.measureFields.length && !(built.kind === 'xy' && built.seriesField)) { const k = built.measureFields[0]; out.sort((x, y) => (x[k] === null) - (y[k] === null)); }
      this.cbxData(i, { built, rows: out, loading: false, roasNa: na });
    } catch (e) {
      if (seq === this._cbxSeq[i]) this.cbxData(i, { rows: [], loading: false, error: String((e && e.message) || e).slice(0, 300) });
    } finally { this.busy -= 1; }
  }

  // Keep the selections valid under `rule`; returns the labels of what was cleared.
  cbxFit(c, rule, candDims, candMeasures) {
    const cleared = [];
    const okDims = new Set(this.cbxAllowedDims(c, rule).map(d => d.key));
    const dims = rule.dimSlots.map(() => CBX_NONE);
    candDims.filter(k => k !== CBX_NONE && !rule.fixedDims.includes(k)).forEach(k => {
      const slot = dims.indexOf(CBX_NONE);
      if (okDims.has(k) && slot !== -1) dims[slot] = k; else cleared.push(cbxDim(k).l);
    });
    const max = this.cbxMaxMeasures(rule, dims);
    const okM = new Set(this.cbxAllowedMeasures(c, rule).map(m => m.key));
    const ratios = [];
    const active = [];
    candMeasures.filter(k => k !== CBX_NONE).forEach(k => {
      if (okM.has(k)) active.push(k);
      else if (rule.additiveOnly && !cbxMeas(k).additive) ratios.push(cbxLabel(cbxMeas(k)));
      else cleared.push(cbxLabel(cbxMeas(k)));
    });
    const measures = Array.from({ length: rule.measures.max }, (_, j) => (j < max && active[j] ? active[j] : CBX_NONE));
    active.slice(max).forEach(k => cleared.push(cbxLabel(cbxMeas(k))));
    return { dims, measures, cleared, ratios };
  }

  // The selected period if it still exists, else the latest complete one.
  cbxFixPeriod(c) {
    if (!CBX_RULES[c.type].period) return c.period;
    const list = this.cbxPeriods(c);
    return list.some(p => p.key === c.period) ? c.period : (list.find(p => p.complete) || list[0] || { key: '' }).key;
  }

  cbxPickType(i, t) {
    const c = this.cb.charts[i];
    if (!CBX_RULES[t] || t === c.type) return;
    const prev = this.cbxRule(c);
    const nr = CBX_RULES[t];
    const { dims, measures, cleared, ratios } = this.cbxFit(c, nr, [...prev.fixedDims, ...this.cbxDims(c)], c.measures);
    const parts = [];
    if (cleared.length) parts.push(`${cleared.join(', ')} (not allowed for this chart type)`);
    if (ratios.length) parts.push(`${ratios.join(', ')} (${ratios.length === 1 ? 'a ratio' : 'ratios'}: only additive measures can be stacked or sliced)`);
    const topN = nr.topN && (prev.topN?.options.join() !== nr.topN.options.join() || !nr.topN.options.includes(c.topN)) ? nr.topN.def : c.topN;
    const next = { ...c, type: t, dims, measures, topN, note: parts.length ? `Switched to ${nr.l}: cleared ${parts.join('; ')}.` : '' };
    next.period = this.cbxFixPeriod(next);
    this.cbxPatch(i, next);
    // Scorecard uses Period instead of the dates, so the filter value lists follow.
    if (!!prev.period !== !!nr.period) this.cbxContext(i); else this.cbxQueue(i);
  }

  // Data level, media channel or dates changed: reload the filter value lists and the chart.
  cbxContext(i) {
    this.cb.charts[i].filters.forEach(r => { if (r.field !== CBX_NONE) this.cbxLoadValues(i, r.id); });
    this.cbxQueue(i);
  }

  cbxSetGrain(i, g) {
    const c = this.cb.charts[i];
    if (!CBX_GRAINS.includes(g) || g === c.grain) return;
    const n = { ...c, grain: g };
    const dimOk = new Set(this.cbxAllowedDims(n).map(d => d.key));
    const mOk = new Set(this.cbxAllowedMeasures(n).map(m => m.key));
    const convOut = this.cbxMeasures(c).filter(k => cbxMeas(k).conversion && !mOk.has(k) && cbxMeas(k).g.includes(g));
    n.dims = c.dims.map(k => (k === CBX_NONE || dimOk.has(k) ? k : CBX_NONE));
    n.measures = c.measures.map(k => (k === CBX_NONE || mOk.has(k) ? k : CBX_NONE));
    if (!this.cbxMeasures(n).length) n.measures = n.measures.map((k, j) => (j === 0 ? 'cost' : CBX_NONE));
    n.media = CBX_MEDIA[g].length > 1 ? 'All' : CBX_MEDIA[g][0];
    const fOk = new Set(this.cbxFilterable(n));
    const dropped = c.filters.filter(r => r.field !== CBX_NONE && !fOk.has(r.field));
    n.filters = c.filters.filter(r => r.field === CBX_NONE || fOk.has(r.field));
    const notes = [];
    if (dropped.length) notes.push(`Data level changed to ${g}: cleared the filter on ${dropped.map(r => cbxDim(r.field).l).join(', ')} (not available at this level).`);
    if (convOut.length) notes.push(`${this.convLabel(c.conv)} can’t be split by keyword or search term, so conversion metrics are not available at this data level: cleared ${convOut.map(k => cbxLabel(cbxMeas(k))).join(', ')}.`);
    n.note = notes.join(' ');
    this.cbxPatch(i, n);
    this.cbxContext(i);
  }

  cbxSetMedia(i, v) { if (v === this.cb.charts[i].media) return; this.cbxPatch(i, { media: v }); this.cbxContext(i); }

  cbxSetDim(i, j, k) {
    const c = this.cb.charts[i];
    if (c.dims[j] === k) return;
    const dims = [...c.dims];
    dims[j] = k;
    if (k !== CBX_NONE) dims.forEach((x, n) => { if (n !== j && x === k) dims[n] = CBX_NONE; });
    const patch = { dims, note: '' };
    // Line and Area: a breakdown lowers the measure cap.
    const rule = this.cbxRule(c);
    const max = this.cbxMaxMeasures(rule, dims);
    const active = this.cbxMeasures(c);
    if (active.length > max) {
      patch.measures = c.measures.map((m, n) => (n < max ? m : CBX_NONE));
      patch.note = `${rule.l} with a breakdown allows ${max} ${max === 1 ? 'measure' : 'measures'}: cleared ${active.slice(max).map(m => cbxLabel(cbxMeas(m))).join(', ')}.`;
    }
    this.cbxPatch(i, patch);
    this.cbxQueue(i);
  }

  cbxSetMeasure(i, j, k) {
    const c = this.cb.charts[i];
    if (c.measures[j] === k) return;
    const measures = [...c.measures];
    measures[j] = k;
    if (k !== CBX_NONE) measures.forEach((x, n) => { if (n !== j && x === k) measures[n] = CBX_NONE; });
    this.cbxPatch(i, { measures, note: '' });
    this.cbxQueue(i);
  }

  cbxSetTimeGrain(i, g) {
    const c = this.cb.charts[i];
    if (g === c.timeGrain) return;
    const n = { ...c, timeGrain: g, period: '' };
    n.period = this.cbxFixPeriod(n);
    this.cbxPatch(i, n);
    if (this.cbxUsesPeriod(n)) this.cbxContext(i); else this.cbxQueue(i);
  }

  cbxSetPeriod(i, key) { if (key === this.cb.charts[i].period) return; this.cbxPatch(i, { period: key }); this.cbxContext(i); }

  cbxSetDates(i, s, e) {
    const c = this.cb.charts[i];
    const max = iso(this.meta.dataEnd);
    const min = iso(this.meta.dataMin);
    let a = s || c.s;
    let b = e || c.e;
    if (b > max) b = max;
    if (a < min) a = min;
    if (a > b) a = b;
    this.cbxPatch(i, { s: a, e: b });
    this.cbxContext(i);
  }

  cbxSetTopN(i, n) { if (n === this.cb.charts[i].topN) return; this.cbxPatch(i, { topN: n }); this.cbxQueue(i); }
  cbxSetConv(i, v) { this.cbxPatch(i, { conv: this.convSel(v) }); this.cbxQueue(i); }

  // ----- Chart Builder filters: one chip per filter, edited in a popover; values come from a Looker query.
  cbxPatchFilter(i, id, patch) { const c = this.cb.charts[i]; this.cbxPatch(i, { filters: c.filters.map(r => (r.id === id ? { ...r, ...patch } : r)) }); }
  cbxFilterRow(i, id) { const c = this.cb && this.cb.charts[i]; return c ? c.filters.find(r => r.id === id) : undefined; }

  cbxAddFilter(i) {
    const c = this.cb.charts[i];
    if (c.filters.length >= CBX_MAX_FILTERS) return;
    this._cbxFid += 1;
    this.cbxPatch(i, { filters: [...c.filters, { id: this._cbxFid, field: CBX_NONE, op: 'is', values: [], text: '', search: '', options: null, tooMany: false, loading: false, seq: 0 }] });
    this.cbxOpenFilter(i, this._cbxFid);
  }

  cbxOpenFilter(i, id) {
    this.convpick = null;
    this.cbxOpen = this.cbxOpen && this.cbxOpen.i === i && this.cbxOpen.id === id ? null : { i, id };
    if (!this.cbxOpen) return;
    this.updateComplete.then(() => {
      // Open toward the left when the panel would pass the right edge.
      const pop = this.querySelector('.ss-cbxpop');
      if (pop && this.cbxOpen && !this.cbxOpen.alignR && pop.getBoundingClientRect().right > document.documentElement.clientWidth - 8) this.cbxOpen = { ...this.cbxOpen, alignR: true };
    });
  }

  cbxRemoveFilter(i, id) {
    const r = this.cbxFilterRow(i, id);
    const was = r && r.field !== CBX_NONE && cbxFilterExpr(r) !== null;
    this.cbxPatch(i, { filters: this.cb.charts[i].filters.filter(x => x.id !== id) });
    if (this.cbxOpen && this.cbxOpen.id === id) this.cbxOpen = null;
    if (was) this.cbxQueue(i);
  }

  cbxSetFilterField(i, id, field) {
    const r = this.cbxFilterRow(i, id);
    if (!r || r.field === field) return;
    const was = r.field !== CBX_NONE && cbxFilterExpr(r) !== null;
    this.cbxPatchFilter(i, id, { field, op: field === CBX_NONE ? 'is' : CBX_FILTERABLE[field][0], values: [], text: '', search: '', options: null, tooMany: false });
    if (field !== CBX_NONE) this.cbxLoadValues(i, id);
    if (was) this.cbxQueue(i);
  }

  cbxSetFilterOp(i, id, op) {
    const r = this.cbxFilterRow(i, id);
    if (!r || r.op === op) return;
    const was = cbxFilterExpr(r) !== null;
    const patch = { op };
    if ((op === 'contains') !== (r.op === 'contains')) Object.assign(patch, { values: [], text: '' });
    this.cbxPatchFilter(i, id, patch);
    if (was || cbxFilterExpr({ ...r, ...patch }) !== null) this.cbxQueue(i);
  }

  cbxToggleValue(i, id, v) {
    const r = this.cbxFilterRow(i, id);
    if (!r) return;
    this.cbxPatchFilter(i, id, { values: r.values.some(x => x === v) ? r.values.filter(x => x !== v) : [...r.values, v] });
    this.cbxQueue(i);
  }

  cbxSetFilterText(i, id, text) { this.cbxPatchFilter(i, id, { text }); this.cbxQueue(i); }

  // Distinct values for a filter: the data level, media channel and dates only (no other filter, no conversion).
  async cbxLoadValues(i, id) {
    const r = this.cbxFilterRow(i, id);
    if (!r || r.field === CBX_NONE) return;
    const fld = f(cbxDim(r.field).field);
    const seq = (r.seq || 0) + 1;
    this.cbxPatchFilter(i, id, { loading: true, seq });
    try {
      const rows = await this.q([fld], this.cbxFilters(this.cb.charts[i], { custom: false, conv: false }), [`${fld} asc`], String(CBX_MAX_VALUES + 1));
      const cur = this.cbxFilterRow(i, id);
      if (!cur || cur.seq !== seq || cur.field !== r.field) return;
      const vals = rows.map(x => x[fld]);
      const tooMany = vals.length > CBX_MAX_VALUES;
      const patch = { loading: false, tooMany, options: tooMany ? [] : vals };
      const had = cur.op !== 'contains' && cur.values.length;
      if (tooMany && cur.op !== 'contains') Object.assign(patch, { op: 'contains', values: [] });
      this.cbxPatchFilter(i, id, patch);
      if (tooMany && had) this.cbxQueue(i);
    } catch (e) {
      const cur = this.cbxFilterRow(i, id);
      if (cur && cur.seq === seq) this.cbxPatchFilter(i, id, { loading: false, options: [], error: String((e && e.message) || e) });
    }
  }

  // "Campaign is 2 values", "Keyword contains 'brand'".
  cbxFilterSummary(r) {
    if (r.field === CBX_NONE) return 'New filter: pick a field';
    const label = cbxDim(r.field).l;
    const op = CBX_OPS[r.op];
    if (r.op === 'contains') return r.text.trim() ? `${label} contains '${r.text.trim()}'` : `${label} contains …`;
    if (!r.values.length) return `${label} ${op} … (no values yet)`;
    if (r.values.length === 1) { const v = r.values[0]; return `${label} ${op} ${v == null || v === '' ? '∅ (empty)' : v}`; }
    return `${label} ${op} ${r.values.length} values`;
  }

  // ----- Chart Builder: a second chart (up to CBX_MAX_CHARTS) and the layout. Each chart has its own settings, queries,
  // debounce and sequence numbers (index i), so a change to one chart never reloads the other.
  cbxAddChart() {
    if (!this.cb || this.cb.charts.length >= CBX_MAX_CHARTS) return;
    // Starts as a copy of chart 1's settings (new filter ids; filter values load again).
    const src = this.cbxChartState(this.cb.charts[0]);
    const c = { ...src, note: '', filters: src.filters.map(r => { this._cbxFid += 1; return { ...r, id: this._cbxFid, search: '', options: null, tooMany: false, loading: false, seq: 0 }; }) };
    const i = this.cb.charts.length;
    clearTimeout(this._cbxT[i]);
    this._cbxSeq[i] = (this._cbxSeq[i] || 0) + 1;
    this.cbd = this.cbd.slice(0, i);
    this.cb = { ...this.cb, charts: [...this.cb.charts, c] };
    c.filters.forEach(r => this.cbxLoadValues(i, r.id));
    this.cbxRefresh(i);
    this.updateComplete.then(() => this.querySelectorAll('.ss-cbxcol')[i]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  }

  cbxRemoveChart(i) {
    if (!this.cb || i === 0 || i >= this.cb.charts.length) return;
    clearTimeout(this._cbxT[i]);
    this._cbxSeq[i] = (this._cbxSeq[i] || 0) + 1; // answers still on their way are dropped
    if (this.cbxOpen && this.cbxOpen.i === i) this.cbxOpen = null;
    if (this.convpick && this.convpick.owner === `cbx${i}`) this.convpick = null;
    this.cb = { ...this.cb, charts: this.cb.charts.filter((_, j) => j !== i) };
    this.cbd = this.cbd.filter((_, j) => j !== i);
  }

  cbxSetLayout(l) { if (CBX_LAYOUTS.includes(l) && this.cb && l !== this.cb.layout) this.cb = { ...this.cb, layout: l }; }

  // ----- Chart Builder saved views. One JSON blob in the extension's context data, shared by everyone who uses the dashboard:
  // { version: 1, chartBuilderViews: [{ id, name, created, updated, state: { layout, charts } }], ...other keys kept as they are }.
  // Not available in the local preview, in a db:: Data App tile or when the SDK call fails: the controls are then hidden.
  cbxv(patch) { this.cbv = { ...this.cbv, ...patch }; }

  cbxExt() {
    try {
      const h = this.constructor.askHooks;
      const ext = h && typeof h.getExtensionSDK === 'function' ? h.getExtensionSDK() : null;
      return ext && typeof ext.refreshContextData === 'function' && typeof ext.saveContextData === 'function' ? ext : null;
    } catch (e) { return null; }
  }

  // The latest blob from Looker (never a cached copy). Anything but an object is refused, so it is never overwritten.
  async cbxViewsRead() {
    const ext = this.cbxExt();
    if (!ext) throw new Error('saved views are not available here');
    const blob = await ext.refreshContextData();
    if (blob != null && (typeof blob !== 'object' || Array.isArray(blob))) throw new Error('the saved data has an unexpected format');
    return blob || {};
  }

  cbxViewsOf(blob) {
    const l = blob && Array.isArray(blob.chartBuilderViews) ? blob.chartBuilderViews : [];
    return l.filter(v => v && typeof v.id === 'string' && typeof v.name === 'string' && v.state && typeof v.state === 'object');
  }

  async cbxViewsInit() {
    if (this._cbvInit) return;
    this._cbvInit = true;
    if (!this.cbxExt()) { this.cbxv({ avail: false }); return; }
    try { const blob = await this.cbxViewsRead(); this.cbxv({ avail: true, views: this.cbxViewsOf(blob) }); } catch (e) { this.cbxv({ avail: false }); }
  }

  async cbxViewsReload() {
    this.cbxv({ loading: true });
    try { const blob = await this.cbxViewsRead(); this.cbxv({ views: this.cbxViewsOf(blob), loading: false }); } catch (e) { this.cbxv({ loading: false, err: `Saved views could not load: ${errText(e)}.` }); }
  }

  // Every save, rename and delete: fetch the latest blob, apply the change by view id on that fresh copy, then save it.
  // Other people's views and other keys stay as they are; only two saves of the same view overwrite each other (last wins).
  async cbxViewsMutate(change) {
    const ext = this.cbxExt();
    const blob = await this.cbxViewsRead();
    this.cbxv({ views: this.cbxViewsOf(blob) });
    const raw = Array.isArray(blob.chartBuilderViews) ? blob.chartBuilderViews : [];
    const next = { ...blob, version: blob.version || 1, chartBuilderViews: change(raw) };
    await ext.saveContextData(next);
    this.cbxv({ views: this.cbxViewsOf(next) });
  }

  // Runs one change; on failure a short inline error, and the chart on screen is left as it is.
  async cbxViewsRun(fail, fn) {
    if (this.cbv.busy) return false;
    this.cbxv({ busy: true, err: '', info: '' });
    try { await fn(); this.cbxv({ busy: false }); return true; } catch (e) {
      this.cbxv(e === CBX_DUP ? { busy: false } : { busy: false, err: `${fail}: ${errText(e)}. Your chart settings are kept.` });
      return false;
    }
  }

  // What a view stores: the settings only (no loaded values, search text or notes).
  cbxChartState(c) {
    return { type: c.type, grain: c.grain, media: c.media, s: c.s, e: c.e, timeGrain: c.timeGrain, period: c.period, dims: [...c.dims], measures: [...c.measures],
      topN: c.topN, conv: [...c.conv], filters: c.filters.filter(r => r.field !== CBX_NONE).map(r => ({ id: r.id, field: r.field, op: r.op, values: [...r.values], text: r.text })) };
  }
  cbxState() { return { layout: this.cb.layout, charts: this.cb.charts.map(c => this.cbxChartState(c)) }; }
  cbxSnap() {
    if (this._cbxSnapOf !== this.cb) { this._cbxSnapOf = this.cb; this._cbxSnap = JSON.stringify(this.cbxState()); }
    return this._cbxSnap;
  }
  // Unsaved changes: the settings on screen differ from the open view's saved settings.
  cbxDirty() { return !!(this.cb && this.cbv.openId) && this.cbv.base !== this.cbxSnap(); }

  // A saved chart checked against what exists now: an unknown chart type, data level, dimension, measure, filter field or
  // conversion is cleared (the chart then says so); dates are kept inside the data's range.
  cbxCheckChart(raw) {
    const n = this.cbxNewChart();
    if (!raw || typeof raw !== 'object') return { ...n, note: CBX_CLEARED };
    let cleared = false;
    const drop = () => { cleared = true; };
    if (CBX_RULES[raw.type]) n.type = raw.type; else drop();
    const rule = CBX_RULES[n.type];
    if (CBX_GRAINS.includes(raw.grain)) n.grain = raw.grain; else drop();
    const mc = CBX_MEDIA[n.grain];
    if (raw.media === 'All' && mc.length > 1) n.media = 'All';
    else if (mc.includes(raw.media)) n.media = raw.media;
    else { n.media = mc.length > 1 ? 'All' : mc[0]; drop(); }
    const okD = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
    if (okD(raw.s) && okD(raw.e)) {
      const minD = iso(this.meta.dataMin);
      const maxD = iso(this.meta.dataEnd);
      let a = raw.s < minD ? minD : raw.s;
      let b = raw.e > maxD ? maxD : raw.e;
      if (b < minD) b = minD;
      if (a > b) a = b;
      n.s = a;
      n.e = b;
    } else drop();
    if (CBX_TIME_GRAINS.some(g => g.v === raw.timeGrain)) n.timeGrain = raw.timeGrain; else drop();
    const dimOk = new Set(this.cbxAllowedDims(n, rule).map(d => d.key));
    const rawDims = Array.isArray(raw.dims) ? raw.dims : [];
    n.dims = rule.dimSlots.map((_, j) => {
      const k = rawDims[j];
      if (k == null || k === CBX_NONE) return CBX_NONE;
      if (dimOk.has(k) && rawDims.indexOf(k) === j) return k;
      drop();
      return CBX_NONE;
    });
    const mOk = new Set(this.cbxAllowedMeasures(n, rule).map(m => m.key));
    const rawM = Array.isArray(raw.measures) ? raw.measures : [];
    const maxM = this.cbxMaxMeasures(rule, n.dims);
    n.measures = n.measures.map((_, j) => {
      const k = rawM[j];
      if (k == null || k === CBX_NONE) return CBX_NONE;
      if (j < maxM && mOk.has(k) && rawM.indexOf(k) === j) return k;
      drop();
      return CBX_NONE;
    });
    if (!this.cbxMeasures(n).length) n.measures[0] = mOk.has('cost') ? 'cost' : [...mOk][0] || CBX_NONE;
    if (!rule.topN) { if (Number.isFinite(raw.topN)) n.topN = raw.topN; }
    else if (rule.topN.options.includes(raw.topN)) n.topN = raw.topN;
    else { n.topN = rule.topN.def; if (raw.topN != null) drop(); }
    const rawConv = Array.isArray(raw.conv) ? raw.conv : raw.conv ? [raw.conv] : [];
    n.conv = this.convSel(rawConv);
    if (rawConv.some(v => !n.conv.includes(v))) drop();
    n.period = typeof raw.period === 'string' ? raw.period : '';
    n.period = this.cbxFixPeriod(n);
    const fOk = new Set(this.cbxFilterable(n));
    n.filters = [];
    (Array.isArray(raw.filters) ? raw.filters : []).forEach(r => {
      if (!r || typeof r !== 'object' || r.field === CBX_NONE) return;
      const ops = CBX_FILTERABLE[r.field];
      if (!fOk.has(r.field) || !ops || !(ops.includes(r.op) || r.op === 'contains') || n.filters.length >= CBX_MAX_FILTERS || n.filters.some(x => x.field === r.field)) { drop(); return; }
      this._cbxFid += 1;
      const values = r.op === 'contains' ? [] : (Array.isArray(r.values) ? r.values : []).filter(v => v === null || ['string', 'number', 'boolean'].includes(typeof v)).slice(0, CBX_MAX_VALUES);
      n.filters.push({ id: this._cbxFid, field: r.field, op: r.op, values, text: typeof r.text === 'string' ? r.text : '', search: '', options: null, tooMany: false, loading: false, seq: 0 });
    });
    n.note = cleared ? CBX_CLEARED : '';
    return n;
  }

  // Puts settings on screen: stale queries are dropped, then the filter values and the charts reload.
  cbxLoadState(cb) {
    this._cbxT.forEach(t => clearTimeout(t));
    this._cbxSeq = cb.charts.map((_, i) => (this._cbxSeq[i] || 0) + 1);
    this.cbxOpen = null;
    this.convpick = null;
    this.cb = cb;
    this.cbd = [];
    cb.charts.forEach((c, i) => { c.filters.forEach(r => this.cbxLoadValues(i, r.id)); this.cbxRefresh(i); });
  }

  cbxViewOpen(id) {
    const v = this.cbv.views.find(x => x.id === id);
    if (!v || this.cbv.busy) return;
    const st = v.state || {};
    const raw = Array.isArray(st.charts) && st.charts.length ? st.charts.slice(0, CBX_MAX_CHARTS) : [null];
    this.cbxLoadState({ layout: CBX_LAYOUTS.includes(st.layout) ? st.layout : 'stacked', charts: raw.map(c => this.cbxCheckChart(c)) });
    this.cbxv({ openId: v.id, openName: v.name, base: this.cbxSnap(), list: false, menu: false, mode: null, name: '', replaceId: null, err: '', info: '', q: '' });
  }

  cbxViewsToggle() {
    const open = !this.cbv.list;
    this.cbxv({ list: open, menu: false, q: '' });
    if (open) this.cbxViewsReload();
  }

  cbxViewFocusName() { this.updateComplete.then(() => { const el = this.querySelector('.ss-cbxvname'); if (el) { el.focus(); el.select(); } }); }

  cbxViewStart(mode) {
    const name = mode === 'rename' ? this.cbv.openName : '';
    this.cbxv({ mode, name, replaceId: null, err: '', info: '', list: false, menu: false });
    if (mode !== 'delete') this.cbxViewFocusName();
  }

  // Save: the open view gets the settings on screen. If someone deleted it meanwhile, it is saved again.
  async cbxViewSave() {
    const id = this.cbv.openId;
    if (!id) return;
    const name = this.cbv.openName;
    const state = this.cbxState();
    const snap = this.cbxSnap();
    const now = new Date().toISOString();
    let back = false;
    const ok = await this.cbxViewsRun('The view could not be saved', () => this.cbxViewsMutate(raw => {
      if (raw.some(x => x && x.id === id)) return raw.map(x => (x && x.id === id ? { ...x, state, updated: now } : x));
      back = true;
      return [...raw, { id, name, created: now, updated: now, state }];
    }));
    if (ok) this.cbxv({ base: snap, info: back ? 'Someone had deleted this view; it was saved again.' : '' });
  }

  // Save as new view; a name already in use asks first (replaceId = the view to replace, by id).
  async cbxViewSaveAs(replaceId = null) {
    const name = this.cbv.name.trim().replace(/\s+/g, ' ');
    if (!name) { this.cbxv({ err: 'Enter a name for the view.' }); this.cbxViewFocusName(); return; }
    const state = this.cbxState();
    const snap = this.cbxSnap();
    const now = new Date().toISOString();
    let id = replaceId;
    const ok = await this.cbxViewsRun('The view could not be saved', () => this.cbxViewsMutate(raw => {
      if (replaceId && raw.some(x => x && x.id === replaceId)) return raw.map(x => (x && x.id === replaceId ? { ...x, name, state, updated: now } : x));
      if (!replaceId) {
        const hit = raw.find(x => x && typeof x.name === 'string' && cbxSameName(x.name, name));
        if (hit) { this.cbxv({ mode: 'replace', replaceId: hit.id, name }); throw CBX_DUP; }
      }
      id = cbxNewId();
      return [...raw, { id, name, created: now, updated: now, state }];
    }));
    if (ok) this.cbxv({ mode: null, name: '', replaceId: null, openId: id, openName: name, base: snap });
  }

  async cbxViewRename() {
    const id = this.cbv.openId;
    const name = this.cbv.name.trim().replace(/\s+/g, ' ');
    if (!name) { this.cbxv({ err: 'Enter a name for the view.' }); this.cbxViewFocusName(); return; }
    if (name === this.cbv.openName) { this.cbxv({ mode: null, name: '', err: '' }); return; }
    const now = new Date().toISOString();
    let taken = false;
    const ok = await this.cbxViewsRun('The view could not be renamed', () => this.cbxViewsMutate(raw => {
      if (!raw.some(x => x && x.id === id)) throw new Error('someone has deleted this view');
      if (raw.some(x => x && x.id !== id && typeof x.name === 'string' && cbxSameName(x.name, name))) { taken = true; throw CBX_DUP; }
      return raw.map(x => (x && x.id === id ? { ...x, name, updated: now } : x));
    }));
    if (taken) { this.cbxv({ err: `Another view is already called “${name}”: pick another name.` }); this.cbxViewFocusName(); }
    if (ok) this.cbxv({ mode: null, name: '', openName: name });
  }

  // Delete for everyone; the settings stay on screen, no longer linked to a view.
  async cbxViewDelete() {
    const id = this.cbv.openId;
    const ok = await this.cbxViewsRun('The view could not be deleted', () => this.cbxViewsMutate(raw => raw.filter(x => !(x && x.id === id))));
    if (ok) this.cbxv({ mode: null, openId: null, openName: '', base: '', info: 'View deleted. The chart stays on screen until you change it.' });
  }

  cbxRenderViews() {
    const v = this.cbv;
    if (v.avail !== true) return nothing;
    const dirty = this.cbxDirty();
    const sorted = [...v.views].sort((a, b) => String(b.updated || '').localeCompare(String(a.updated || '')));
    const q = v.q.trim().toLowerCase();
    const shown = sorted.length > 8 && q ? sorted.filter(x => x.name.toLowerCase().includes(q)) : sorted;
    const list = html`<div class="ss-mcs-pop ss-cbxvpop" role="dialog" aria-label="Saved views">
        ${sorted.length > 8 ? html`<input type="search" class="ss-mcs-q" placeholder=${`Search ${sorted.length} views`} aria-label="Search saved views" .value=${v.q} @input=${e => this.cbxv({ q: e.target.value })} />` : nothing}
        ${sorted.length ? html`<ul class="ss-cbxvlist">${shown.length ? shown.map(x => html`<li><button type="button" class=${x.id === v.openId ? 'on' : ''} title=${x.name} ?disabled=${v.busy} @click=${() => this.cbxViewOpen(x.id)}>
              <span>${x.name}</span><small>${cbxWhen(x.updated) ? `Updated ${cbxWhen(x.updated)}` : ''}</small></button></li>`) : html`<li class="ss-mcs-none">No matching views</li>`}</ul>`
          : html`<p class="ss-mcs-note">${v.loading ? 'Loading views…' : 'No saved views yet. Set up a chart, then use Save as new view.'}</p>`}
        ${v.loading && sorted.length ? html`<p class="ss-mcs-note">Checking for new views…</p>` : nothing}
        <p class="ss-mcs-note">Shared with everyone who uses this dashboard.</p></div>`;
    return html`<div class="ss-cbxv" role="group" aria-label="Saved views">
      ${v.openId ? html`<span class="ss-cbxvcur" title=${dirty ? `${v.openName}: unsaved changes` : v.openName}><small>View</small><b>${v.openName}</b>${dirty ? html`<i class="ss-cbxvdot" role="img" aria-label="Unsaved changes"></i>` : nothing}</span>
        <button type="button" class="ss-btn ${dirty ? 'primary' : ''}" ?disabled=${v.busy || !dirty} title=${dirty ? 'Save the changes to this view' : 'No unsaved changes'} @click=${() => this.cbxViewSave()}>${v.busy && !v.mode ? 'Saving…' : 'Save'}</button>
        <span class="ss-cbxvwrap"><button type="button" class="ss-btn ss-cbxvmore" aria-label="More actions for this view" aria-haspopup="menu" aria-expanded=${v.menu ? 'true' : 'false'} ?disabled=${v.busy} @click=${() => this.cbxv({ menu: !v.menu, list: false })}>…</button>
          ${v.menu ? html`<div class="ss-cbxvmenu" role="menu"><button type="button" role="menuitem" @click=${() => this.cbxViewStart('rename')}>Rename</button><button type="button" role="menuitem" class="bad" @click=${() => this.cbxViewStart('delete')}>Delete</button></div>` : nothing}</span>` : nothing}
      <span class="ss-cbxvwrap"><button type="button" class="ss-dd-btn ss-cbxvbtn" aria-haspopup="dialog" aria-expanded=${v.list ? 'true' : 'false'} @click=${() => this.cbxViewsToggle()}>Saved views${v.views.length ? ` (${v.views.length})` : ''}</button>${v.list ? list : nothing}</span>
      <button type="button" class="ss-btn" ?disabled=${v.busy} @click=${() => this.cbxViewStart('saveas')}>Save as new view</button>
    </div>`;
  }

  // The inline steps: a name (Save as new view, Rename), replace-or-rename, the delete confirmation, and errors.
  cbxRenderViewBar() {
    const v = this.cbv;
    if (v.avail !== true) return nothing;
    const cancel = () => this.cbxv({ mode: null, name: '', replaceId: null, err: '' });
    let body = nothing;
    if (v.mode === 'saveas' || v.mode === 'rename') {
      const ok = () => (v.mode === 'saveas' ? this.cbxViewSaveAs() : this.cbxViewRename());
      body = html`<label class="ss-cbxvform"><span>${v.mode === 'saveas' ? 'New view name' : 'New name'}</span>
          <input type="text" class="ss-cbxvname" maxlength="80" placeholder="e.g. Weekly spend by channel" .value=${v.name} ?disabled=${v.busy}
            @input=${e => this.cbxv({ name: e.target.value, err: '' })} @keydown=${e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } else if (e.key === 'Escape') { e.stopPropagation(); cancel(); } }} /></label>
        <button type="button" class="ss-btn primary" ?disabled=${v.busy} @click=${ok}>${v.busy ? 'Saving…' : 'Save'}</button>
        <button type="button" class="ss-btn" ?disabled=${v.busy} @click=${cancel}>Cancel</button>`;
    } else if (v.mode === 'replace') {
      body = html`<span class="ss-cbxvmsg">A view called “${v.name.trim()}” already exists. Replace it with these settings?</span>
        <button type="button" class="ss-btn primary" ?disabled=${v.busy} @click=${() => this.cbxViewSaveAs(v.replaceId)}>${v.busy ? 'Saving…' : 'Replace it'}</button>
        <button type="button" class="ss-btn" ?disabled=${v.busy} @click=${() => { this.cbxv({ mode: 'saveas', replaceId: null }); this.cbxViewFocusName(); }}>Pick another name</button>`;
    } else if (v.mode === 'delete') {
      body = html`<span class="ss-cbxvmsg">Delete “${v.openName}” for everyone who uses this dashboard? This can’t be undone.</span>
        <button type="button" class="ss-btn ss-cbxvdel" ?disabled=${v.busy} @click=${() => this.cbxViewDelete()}>${v.busy ? 'Deleting…' : 'Delete'}</button>
        <button type="button" class="ss-btn" ?disabled=${v.busy} @click=${cancel}>Cancel</button>`;
    }
    const msg = v.err ? html`<p class="ss-cbxverr" role="alert">${v.err}</p>` : v.info ? html`<p class="ss-cbxvinfo" role="status">${v.info}</p>` : nothing;
    if (body === nothing && msg === nothing) return nothing;
    return html`<div class="ss-cbxvbar">${body}${msg}</div>`;
  }

  // ---------- Chart Builder: rendering (this app's tiles, dropdowns, pills and colours; Highcharts via <app-chart>)
  renderBuild() {
    if (!this.cb) return html`<div class="ss-sk">Loading the chart builder…</div>`;
    const side = this.cb.charts.length > 1 && this.cb.layout === 'side' && !this.cbxNarrow;
    return html`<div class="ss-vhead"><h1>Chart Builder</h1><p class="ss-q">What do you want to chart?</p><p>Pick a chart type, then the data level, dates, dimensions and measures. This tab has its own filters: the date range, comparison and conversion of the other tabs do not apply here.</p></div>
      ${this.cbxRenderTools()}
      <div class="ss-cbxlay ${side ? 'side' : ''}">${this.cb.charts.map((_, i) => html`<section class="ss-cbxcol" aria-label=${`Chart ${i + 1}`}><div class="ss-grid">${this.cbxRenderChart(i)}</div></section>`)}</div>`;
  }

  // Builder toolbar: Add chart and the layout on the left, saved views on the right (they save both charts and the layout).
  cbxRenderTools() {
    const n = this.cb.charts.length;
    const two = n > 1;
    const views = this.cbv.avail === true;
    return html`<div class="ss-tile ss-cbxtools" role="toolbar" aria-label="Chart Builder">
      <div class="ss-cbxtrow">
        <div class="ss-cbxtl">
          <button type="button" class="ss-btn" ?disabled=${n >= CBX_MAX_CHARTS} title=${n >= CBX_MAX_CHARTS ? `Up to ${CBX_MAX_CHARTS} charts.` : 'Add a second chart, starting as a copy of chart 1'} @click=${() => this.cbxAddChart()}>+ Add chart</button>
          ${two ? html`<div class="ss-cb ss-pg"><span>Layout</span>${this.seg([{ v: 'stacked', l: 'Stacked' }, { v: 'side', l: 'Side by side' }], this.cb.layout, l => this.cbxSetLayout(l), 'Layout')}</div>
            ${this.cb.layout === 'side' && this.cbxNarrow ? html`<span class="ss-cbxtnote" role="status">Side by side needs a window at least ${CBX_SIDE_MIN.toLocaleString('en-US')} px wide: showing stacked for now.</span>` : nothing}` : nothing}
        </div>
        ${views ? this.cbxRenderViews() : nothing}
      </div>
      ${views ? this.cbxRenderViewBar() : nothing}
    </div>`;
  }

  cbxRenderChart(i) {
    const c = this.cb.charts[i];
    const rule = this.cbxRule(c);
    const maxM = this.cbxMaxMeasures(rule, c.dims);
    const mcAll = CBX_MEDIA[c.grain];
    const minD = iso(this.meta.dataMin);
    const maxD = iso(this.meta.dataEnd);
    // Measures offered for this chart type at this data level; conversion measures stay listed but disabled at keyword and
    // search term level, with the reason.
    const mOpts = [{ v: CBX_NONE, l: 'None' }, ...CBX_MEASURES.filter(m => m.g.includes(c.grain) && (!rule.additiveOnly || m.additive))
      .map(m => ({ v: m.key, l: cbxLabel(m), dis: cbxMeasOk(m, c.grain) ? null : CONV_NA }))];
    const dimOpts = slot => [{ v: CBX_NONE, l: slot.req ? 'Select…' : 'None' }, ...this.cbxAllowedDims(c).map(d => ({ v: d.key, l: d.l }))];
    const mRange = rule.measures.min === maxM ? `${maxM}` : `${rule.measures.min}–${maxM}`;
    const mTip = [rule.measures.max > 1 ? `Measures: ${mRange}.` : '', rule.measures.maxWithBreakdown && maxM < rule.measures.max ? `Up to ${maxM} ${maxM === 1 ? 'measure' : 'measures'} with a breakdown.` : '',
      rule.additiveOnly ? 'Only sums: ratios such as CPC, CTR, CPA or impression share can’t be stacked or sliced.' : ''].filter(Boolean).join(' ');
    const grainTxt = 'Rows of one level only, so totals never mix: AdGroup (every publisher), Keyword (Google Ads and Microsoft Ads search) or Search Term (Google Ads search).';
    return html`<article class="ss-tile c12 ss-cbx" aria-label="Chart settings">
        <div class="ss-cbxhead"><h3>Chart ${i + 1}</h3>${i > 0 ? html`<button type="button" class="ss-link" aria-label=${`Remove chart ${i + 1}`} @click=${() => this.cbxRemoveChart(i)}>Remove</button>` : nothing}</div>
        <div class="ss-cbxrow"><div class="ss-cb ss-pg"><span>Chart type</span>${this.seg(Object.entries(CBX_RULES).map(([v, r]) => ({ v, l: r.l })), c.type, t => this.cbxPickType(i, t), 'Chart type')}</div></div>
        <div class="ss-cbxrow">
          ${this.cbSel('Data level', c.grain, CBX_GRAINS.map(g => ({ v: g, l: g })), v => this.cbxSetGrain(i, v), grainTxt)}
          ${mcAll.length > 1 ? this.cbSel('Media channel', c.media, [{ v: 'All', l: 'All channels' }, ...mcAll.map(m => ({ v: m, l: m }))], v => this.cbxSetMedia(i, v))
            : html`<div class="ss-cb"><span>Media channel${this.info(c.grain === 'AdGroup' ? `This client's ad group rows are ${mcAll[0]} only (${((this.opts.mcPubs || {})[mcAll[0]] || []).join(', ')}).` : `${c.grain} rows are Paid Search only (${c.grain === 'Keyword' ? 'Google Ads and Microsoft Ads' : 'Google Ads'}).`)}</span><span class="ss-cbxfixed">${mcAll[0]}</span></div>`}
          ${this.cbxUsesPeriod(c) ? nothing : html`<div class="ss-cb"><span>Dates</span><span class="ss-cbxdates">
            <input type="date" .value=${c.s} min=${minD} max=${c.e} aria-label="Start date" @change=${e => { if (e.target.value) this.cbxSetDates(i, e.target.value, null); }} />
            <input type="date" .value=${c.e} min=${c.s} max=${maxD} aria-label="End date" @change=${e => { if (e.target.value) this.cbxSetDates(i, null, e.target.value); }} /></span></div>`}
          ${this.cbxShowGrain(c) ? html`<div class="ss-cb ss-pg"><span>Time grain</span>${this.seg(CBX_TIME_GRAINS, c.timeGrain, g => this.cbxSetTimeGrain(i, g), 'Time grain')}</div>` : nothing}
          ${rule.period ? this.cbSel('Period', c.period, this.cbxPeriods(c).map(p => ({ v: p.key, l: p.label })), v => this.cbxSetPeriod(i, v), `The card shows the selected ${c.timeGrain} only (by default the latest complete ${c.timeGrain}).`) : nothing}
          ${rule.topN ? html`<div class="ss-cb ss-pg"><span>Top N${this.info(rule.otherBucket ? 'Largest slices first; the rest is grouped as Other.' : rule.stacking ? 'Sorted by the stack total, largest first.' : 'Sorted by the first measure, largest first.')}</span>${this.seg(rule.topN.options.map(n => ({ v: n, l: `Top ${n}` })), c.topN, n => this.cbxSetTopN(i, n), 'Top N')}</div>` : nothing}
        </div>
        <div class="ss-cbxrow">
          ${rule.fixedDims.includes('date') ? html`<div class="ss-cb"><span>X axis</span><span class="ss-cbxfixed">Date (by ${c.timeGrain})</span></div>` : nothing}
          ${rule.dimSlots.map((slot, j) => this.cbSel(slot.l.replace(/ \(.*\)$/, ''), c.dims[j], dimOpts(slot), v => this.cbxSetDim(i, j, v), slot.l !== slot.l.replace(/ \(.*\)$/, '') ? slot.l : ''))}
          ${Array.from({ length: maxM }, (_, j) => this.cbSel(rule.measures.labels?.[j] || (rule.measures.max === 1 ? 'Measure' : `Measure ${j + 1}`), c.measures[j], mOpts, v => this.cbxSetMeasure(i, j, v), mTip))}
          ${this.cbxHasConv(c) ? this.renderConvPick(c.conv, v => this.cbxSetConv(i, v), 'Conversion', `cbx${i}`) : nothing}
          ${this.cbxRenderFilters(i)}
        </div>
        ${this.cbxRenderNotes(i)}
      </article>
      <article class="ss-tile c12 ss-cbxcanvas ${this.cbd[i] && this.cbd[i].loading ? 'ss-upd' : ''}" aria-busy=${this.cbd[i] && this.cbd[i].loading ? 'true' : 'false'}>${this.cbxCanvas(i)}</article>`;
  }

  cbxRenderFilters(i) {
    const c = this.cb.charts[i];
    const avail = this.cbxFilterable(c);
    const n = this.cbxApplied(c).length;
    const open = this.cbxOpen && this.cbxOpen.i === i ? this.cbxOpen : null;
    return html`<div class="ss-cb ss-cbxf"><span>Filters${n ? ` (${n})` : ''}</span><span class="ss-cbxchips">
      ${c.filters.map(r => html`<span class="ss-cbxchip ${open && open.id === r.id ? 'open' : ''}">
        <button type="button" aria-expanded=${open && open.id === r.id ? 'true' : 'false'} title=${this.cbxFilterSummary(r)} @click=${() => this.cbxOpenFilter(i, r.id)}>${this.cbxFilterSummary(r)}</button>
        <button type="button" class="x" aria-label=${`Remove filter: ${this.cbxFilterSummary(r)}`} @click=${e => { e.stopPropagation(); this.cbxRemoveFilter(i, r.id); }}>×</button></span>`)}
      <button type="button" class="ss-cbxadd" ?disabled=${c.filters.length >= CBX_MAX_FILTERS || !avail.length} title=${c.filters.length >= CBX_MAX_FILTERS ? `Up to ${CBX_MAX_FILTERS} filters.` : 'Add a filter'} @click=${() => this.cbxAddFilter(i)}>+ Add filter</button></span>
      ${open ? this.cbxFilterPop(i, open) : nothing}</div>`;
  }

  // The filter editor: field, operator, then values (search + checkboxes) or a contains text. Changes apply at once.
  cbxFilterPop(i, open) {
    const c = this.cb.charts[i];
    const r = c.filters.find(x => x.id === open.id);
    if (!r) return nothing;
    const used = new Set(c.filters.filter(x => x.id !== r.id).map(x => x.field));
    const fieldOpts = [{ v: CBX_NONE, l: 'Select field…' }, ...this.cbxFilterable(c).filter(k => !used.has(k)).map(k => ({ v: k, l: cbxDim(k).l }))];
    const valueLabel = v => (v == null || v === '' ? '∅ (empty)' : String(v));
    const done = html`<button type="button" class="ss-btn primary" @click=${() => { this.cbxOpen = null; }}>Done</button>`;
    let editor = nothing;
    if (r.field !== CBX_NONE) {
      if (r.op === 'contains') {
        editor = html`<input type="search" class="ss-mcs-q" placeholder="Text to match…" aria-label="Text to match" .value=${r.text} @change=${e => this.cbxSetFilterText(i, r.id, e.target.value)} />
          ${r.tooMany ? html`<p class="ss-mcs-note">More than ${CBX_MAX_VALUES} values: only contains is available.</p>` : nothing}
          <div class="ss-mcs-foot"><span>Press Enter or leave the box to apply.</span><span class="ss-sp"></span>${done}</div>`;
      } else if (r.loading && !r.options) editor = html`<div class="ss-sk">Loading values…</div>`;
      else {
        const q = (r.search || '').toLowerCase();
        const opts = r.options || [];
        const list = [...r.values.filter(v => valueLabel(v).toLowerCase().includes(q)), ...opts.filter(v => !r.values.includes(v) && valueLabel(v).toLowerCase().includes(q))];
        editor = html`<input type="search" class="ss-mcs-q" placeholder=${`Search ${opts.length} values`} aria-label="Search values" .value=${r.search} @input=${e => this.cbxPatchFilter(i, r.id, { search: e.target.value })} />
          <ul class="ss-mcs-list" aria-label=${`${cbxDim(r.field).l} values`}>${list.length ? list.map(v => html`<li><label title=${valueLabel(v)}><input type="checkbox" .checked=${r.values.includes(v)} @change=${() => this.cbxToggleValue(i, r.id, v)} /><span>${valueLabel(v)}</span></label></li>`)
            : html`<li class="ss-mcs-none">${r.error ? `Values could not load: ${r.error}` : 'No matching values'}</li>`}</ul>
          <div class="ss-mcs-foot"><span>${r.values.length ? html`${r.values.length} selected · <button type="button" class="ss-link" @click=${() => { this.cbxPatchFilter(i, r.id, { values: [] }); this.cbxQueue(i); }}>Clear</button>` : 'Pick one or more values.'}</span><span class="ss-sp"></span>${done}</div>`;
      }
    }
    return html`<div class="ss-mcs-pop ss-cbxpop ${open.alignR ? 'r' : ''}" role="dialog" aria-label="Edit filter">
      <div class="ss-cbxrow">${this.cbSel('Field', r.field, fieldOpts, v => this.cbxSetFilterField(i, r.id, v))}
        ${r.field !== CBX_NONE ? this.cbSel('Operator', r.op, this.cbxOps(r).map(o => ({ v: o, l: CBX_OPS[o] })), v => this.cbxSetFilterOp(i, r.id, v)) : nothing}
        <span class="ss-sp"></span><button type="button" class="ss-link" @click=${() => this.cbxRemoveFilter(i, r.id)}>Remove</button></div>
      ${r.field !== CBX_NONE ? editor : html`<div class="ss-mcs-foot"><span>Pick a field to filter on.</span><span class="ss-sp"></span>${done}</div>`}
    </div>`;
  }

  cbxRenderNotes(i) {
    const c = this.cb.charts[i];
    const d = this.cbd[i] || {};
    const b = d.built;
    const notes = [];
    if (c.note) notes.push(['info', c.note]);
    if (this.cbxHasCov(c) && c.media !== 'Paid Search') notes.push(['warn', 'Impression share and lost IS are only meaningful for Paid Search (Google Ads, Microsoft Ads). Set Media channel to Paid Search.']);
    if (c.grain !== 'AdGroup') notes.push(['info', `${CONV_NA}: ${this.convLabel(c.conv)} can’t be split by keyword or search term, so conversion metrics are available at the AdGroup data level only.`]);
    if (d.roasNa > 0 && this.cbxMeasures(c).includes('roas')) notes.push(['info', `ROAS is n/a for ${d.roasNa} ${d.roasNa === 1 ? 'row' : 'rows'} with no revenue.`]);
    if (b && b.kind === 'xy' && b.seriesKey && b.seriesVals && b.seriesVals.length >= b.maxSeries) notes.push(['info', `Showing the top ${b.maxSeries} ${cbxDim(b.seriesKey).l} values by ${cbxLabel(b.measures[0])}.`]);
    const pk = this.cbxPartialKeys(i);
    if (pk.length) notes.push(['info', `${pk.map(v => (c.timeGrain === 'month' ? cbxDateText('month', v) : `the week of ${cbxShort(String(v).slice(0, 10))}`)).join(' and ')} ${pk.length === 1 ? 'is' : 'are'} only partly inside the dates (shown hollow or lighter, “(partial)” in tooltips). Values are not adjusted.`]);
    if (!notes.length) return nothing;
    return html`<div class="ss-cbxnotes" role="status">${notes.map(([k, t]) => html`<p class=${k === 'warn' ? 'warn' : ''}>${k === 'warn' ? '⚠ ' : ''}${t}</p>`)}</div>`;
  }

  // Date values of the result that are partial periods (first and last only).
  cbxPartialKeys(i) {
    const c = this.cb.charts[i];
    const d = this.cbd[i] || {};
    const b = d.built;
    if (!b || b.invalid || !b.hasDate || !d.rows || !d.rows.length || d.loading || !(b.kind === 'xy' || b.kind === 'table')) return [];
    const fld = this.cbxDimField(c, 'date');
    const vals = [...new Set(d.rows.map(r => r[fld]).filter(v => v != null))].sort();
    const ends = vals.length > 1 ? [vals[0], vals[vals.length - 1]] : vals;
    return [...new Set(ends)].filter(v => this.cbxPartial(c, v));
  }

  cbxTitle(c, b) {
    if (!b || b.invalid) return '';
    if (b.kind === 'scatter') return `${cbxLabel(b.measures[1])} vs ${cbxLabel(b.measures[0])} by ${cbxDim(b.dims[0]).l}`;
    const m = b.measures.map(cbxLabel).join(', ');
    const dm = b.dims.map(k => (k === 'date' ? c.timeGrain : cbxDim(k).l)).join(' × ');
    return dm ? `${b.kind === 'xy' && b.topN ? `Top ${b.topN} · ` : ''}${m} by ${dm}` : m;
  }

  cbxMeta(i) {
    const c = this.cb.charts[i];
    const d = this.cbd[i] || {};
    const dt = this.cbxDates(c);
    const n = this.cbxApplied(c).length;
    const conv = this.cbxHasConv(c) ? ` · ${this.convSummary(c.conv)}` : '';
    return `${c.grain} · ${rgText([parse(dt.from), parse(dt.to)])}${conv}${n ? ` · ${n} ${n === 1 ? 'filter' : 'filters'}` : ''}${d.loading ? ' · loading…' : d.rows && d.rows.length ? ` · ${d.rows.length} ${d.rows.length === 1 ? 'row' : 'rows'}` : ''}`;
  }

  cbxCanvas(i) {
    const c = this.cb.charts[i];
    const d = this.cbd[i] || {};
    const b = d.built;
    if (!b) return html`<div class="ss-sk">Loading…</div>`;
    if (b.invalid) return this.emptyState('Nothing to draw yet', b.invalid);
    const head = html`<div class="ss-th"><div class="ss-tt"><h3>${this.cbxTitle(c, b)}</h3><p>${this.cbxMeta(i)}</p></div></div>`;
    if (d.error) return html`${head}<div class="ss-empty" role="alert"><b>The query failed.</b><span>${d.error}</span></div>`;
    if (d.loading && !(d.rows && d.rows.length)) return html`${head}<div class="ss-sk">Loading…</div>`;
    if (!d.rows || !d.rows.length) return html`${head}${this.emptyState('No data for this selection', 'Try other dates, another data level or fewer filters.')}`;
    if (b.kind === 'scorecard') return html`${head}${this.cbxScorecard(i, b)}`;
    if (b.kind === 'table') return html`${head}${this.cbxTable(i, b)}`;
    if (b.kind === 'scatter') return html`${head}${this.cbxScatter(i, b)}`;
    return html`${head}${this.cbxXY(i, b)}`;
  }

  cbxScorecard(i, b) {
    const c = this.cb.charts[i];
    const row = this.cbd[i].rows[0] || {};
    const m = b.measures[0];
    const v = row[f(m.field)];
    const n = this.cbxApplied(c).length;
    return html`<div class="ss-kpi ss-cbxkpi"><div class="ss-kh"><h4>${cbxLabel(m)}${this.info(DEF[m.pk] || '')}</h4></div>
      <div class="ss-kv" title=${nz(v) ? '' : exactOf(m.pk, v)}>${cbxFmt(m)(v)}</div>
      <p class="ss-cap">${m.key === 'roas' && nz(v) ? 'n/a: no revenue · ' : ''}${b.period.label} · ${c.grain}${n ? ` · ${n} ${n === 1 ? 'filter' : 'filters'}` : ''}</p></div>`;
  }

  // Table in this app's table style: dimensions left, measures right, full value on hover.
  cbxTable(i, b) {
    const c = this.cb.charts[i];
    const rows = this.cbd[i].rows;
    const dimText = (k, v) => (k === 'date' ? `${cbxDateText(c.timeGrain, v, true)}${this.cbxPartial(c, v) ? ' (partial)' : ''}` : v == null || v === '' ? '∅' : String(v));
    return html`<div class="ss-tw ss-cbxtw"><table>
      <thead><tr>${b.dims.map(k => html`<th class="l">${k === 'date' ? `Date (${c.timeGrain})` : cbxDim(k).l}</th>`)}${b.measures.map(m => html`<th>${cbxLabel(m)}</th>`)}</tr></thead>
      <tbody class="num">${rows.map(r => html`<tr>${b.dims.map((k, j) => html`<td class="l name ${k === 'date' && this.cbxPartial(c, r[b.dimFields[j]]) ? 'ss-cbxpart' : ''}" title=${dimText(k, r[b.dimFields[j]])}>${dimText(k, r[b.dimFields[j]])}</td>`)}${b.measures.map(m => { const v = r[f(m.field)]; return html`<td title=${nz(v) ? '' : exactOf(m.pk, v)}>${cbxFmt(m)(v)}</td>`; })}</tr>`)}</tbody>
    </table></div>${rows.length >= 1000 ? html`<p class="ss-cap">Showing the first 1,000 rows.</p>` : nothing}`;
  }

  // Highcharts chrome in this app's tokens (Highcharts can't read CSS variables, so the hex values of the open theme).
  cbxTheme() {
    const u = this.dark ? BRAND.uiDark : BRAND.ui;
    const axisText = { color: u.mut, fontSize: '11px' };
    return {
      chart: { backgroundColor: 'transparent', spacing: [10, 10, 15, 10], style: { fontFamily: BRAND.font } },
      title: { text: null }, subtitle: { text: null }, credits: { enabled: false },
      legend: { align: 'left', verticalAlign: 'top', layout: 'horizontal', x: 0, margin: 16, symbolRadius: 2, itemStyle: { color: u.ink, fontSize: '12px', fontWeight: '600' }, itemHoverStyle: { color: u.ink }, itemHiddenStyle: { color: u.faint } },
      xAxis: { labels: { style: axisText }, lineColor: u.line, tickColor: u.line, gridLineColor: u.line, title: { style: axisText } },
      yAxis: { labels: { style: axisText }, gridLineColor: u.line, lineColor: u.line, title: { style: axisText } },
      tooltip: { backgroundColor: u.card, borderColor: u.line, borderWidth: 1, borderRadius: 12, shadow: false, padding: 10, style: { color: u.ink, fontSize: '12px' } },
    };
  }

  // Rows reshaped (no arithmetic) into one column per series: series = breakdown value × measure.
  cbxPivot(i, b) {
    const rows = this.cbd[i].rows;
    const cats = [];
    const seen = new Set();
    (b.catOrder && b.catOrder.length ? b.catOrder : rows.map(r => r[b.catField])).forEach(x => { const k = String(x); if (!seen.has(k)) { seen.add(k); cats.push(x); } });
    const series = [];
    (b.seriesField ? b.seriesVals || [] : [null]).forEach(g => b.measures.forEach((m, mi) => {
      series.push({ key: `s${series.length}`, group: g, measure: m, mi, name: b.seriesField ? (b.measures.length > 1 ? `${g ?? '∅'} · ${cbxLabel(m)}` : String(g ?? '∅')) : cbxLabel(m) });
    }));
    const byCat = new Map(cats.map(x => [String(x), { [b.catField]: x ?? '∅', ...Object.fromEntries(series.map(s => [s.key, null])) }]));
    rows.forEach(r => {
      const row = byCat.get(String(r[b.catField]));
      if (!row) return;
      series.forEach(s => { if (!b.seriesField || String(r[b.seriesField]) === String(s.group)) row[s.key] = r[f(s.measure.field)]; });
    });
    return { data: [...byCat.values()], series };
  }

  cbxXY(i, b) {
    const c = this.cb.charts[i];
    const rule = this.cbxRule(c);
    const ch = BRAND.charts[this.dark ? 'dark' : 'light'];
    const u = this.dark ? BRAND.uiDark : BRAND.ui;
    const type = rule.hc;
    const isPie = type === 'pie';
    const { data, series } = this.cbxPivot(i, b);
    if (isPie && b.otherValue > 0) data.push({ [b.catField]: 'Other', s0: b.otherValue });
    const fmts = series.map(s => cbxFmt(s.measure));
    const multiAxis = b.measures.length > 1;
    const lineLike = type === 'line' || type === 'area';
    // Colours: publishers and media channels keep their fixed colours (SERIES_BY_NAME); one series is the orange accent
    // (lines) or the light orange bar fill (bars), as on the other tabs; combos draw orange columns and an ink line.
    const byName = (name, j) => ch.series[name in SERIES_BY_NAME ? SERIES_BY_NAME[name] : j % SERIES_CYCLE];
    const platformCat = ['publisher', 'media_channel'].includes(b.catKey);
    const platformSeries = ['publisher', 'media_channel'].includes(b.seriesKey);
    const single = series.length === 1 && !rule.combo;
    const colorOf = (s, j) => (rule.combo ? (s.mi === 0 ? ch.bar : ch.series[0]) : single ? (lineLike ? ch.primary : ch.bar) : platformSeries ? byName(String(s.group), j) : ch.palette[j % (ch.palette.length - 1)]);
    // Partial first / last periods: the same values, drawn hollow (points) or lighter (columns).
    const partialAt = b.hasDate ? data.map(r => this.cbxPartial(c, r[b.catField])) : [];
    const anyPartial = partialAt.some(Boolean);
    const tip = (x, partial, name, y, fmt) => `<span style="font-size:11px">${b.hasDate ? cbxDateText(c.timeGrain, x, true) : esc(x)}${partial ? ' (partial)' : ''}</span><br/><b>${esc(name)}</b>: ${y == null ? 'n/a' : fmt(y)}`;
    const options = {
      legend: { enabled: series.length > 1 || isPie },
      tooltip: { formatter() { return tip(this.key ?? this.x, this.point?.options?.partial, this.series.name, this.y, fmts[this.series.index] || fmts[0]); } },
      series: series.map((s, j) => {
        const o = { name: s.name, yAxis: multiAxis ? s.mi : 0, color: colorOf(s, j) };
        o.data = data.map(r => r[s.key]);
        if (single && !lineLike && !isPie && platformCat) o.data = data.map((r, n) => ({ y: r[s.key], color: byName(String(r[b.catField]), n) }));
        if (lineLike && b.seriesField && multiAxis) o.dashStyle = CBX_DASH[s.mi];
        if (rule.combo) Object.assign(o, s.mi === 0 ? { type: 'column' } : { type: 'line', zIndex: 2 });
        if (anyPartial) {
          const asColumn = rule.combo ? s.mi === 0 : !lineLike;
          const base = o.data;
          o.data = data.map((r, n) => (!partialAt[n] ? base[n] : asColumn ? { y: r[s.key], partial: true } : { y: r[s.key], partial: true, marker: { enabled: true, symbol: 'circle', radius: 4 } }));
        }
        return o;
      }),
      plotOptions: {
        series: { ...(rule.stacking ? { stacking: rule.stacking } : {}) },
        line: { lineWidth: 2.5 }, area: { lineWidth: 2.5, fillOpacity: 0.14 },
        column: { borderRadius: 3, borderWidth: 0 }, bar: { borderRadius: 3, borderWidth: 0 },
      },
    };
    if (anyPartial) {
      const fade = x => (/^#[0-9a-f]{6}$/i.test(x) ? `rgba(${parseInt(x.slice(1, 3), 16)}, ${parseInt(x.slice(3, 5), 16)}, ${parseInt(x.slice(5, 7), 16)}, 0.35)` : x);
      const hollow = u.card;
      options.chart = { events: { render() {
        this.series.forEach(se => se.points.forEach(pt => {
          if (!pt.options?.partial || !pt.graphic) return;
          if (pt.shapeType === 'rect') pt.graphic.attr({ fill: fade(se.color), stroke: se.color, 'stroke-width': 1 });
          else pt.graphic.attr({ fill: hollow, stroke: se.color, 'stroke-width': 2 });
        }));
      } } };
    }
    if (isPie) {
      const other = ch.palette[ch.palette.length - 1];
      const colors = data.map((r, n) => (b.otherValue > 0 && n === data.length - 1 ? other : platformCat ? byName(String(r[b.catField]), n) : ch.palette[n % (ch.palette.length - 1)]));
      options.series[0].data = data.map((r, n) => ({ name: String(r[b.catField] ?? '∅'), y: r.s0, color: colors[n] }));
      // The runtime draws every pie with a 70% hole by default: Pie sets 0% (a full pie), Donut its own 62%.
      options.plotOptions.pie = { colors, borderColor: u.card, borderWidth: 2, innerSize: rule.donut ? '62%' : '0%',
        dataLabels: { style: { color: u.ink, fontSize: '11px', fontWeight: '600', textOutline: 'none' }, connectorColor: u.line } };
      options.tooltip = { formatter() { return `<b>${esc(this.key)}</b>: ${fmts[0](this.y)} · ${pct(this.percentage / 100)}`; } };
    }
    const theme = this.cbxTheme();
    if (!isPie) {
      const axis = (m, n) => cbxMerge(theme.yAxis, { title: { text: multiAxis ? (rule.measures.labels ? `${rule.measures.labels[n]}: ${cbxLabel(m)}` : cbxLabel(m)) : null }, opposite: n > 0, gridLineWidth: n === 0 ? 1 : 0, labels: { formatter() { return cbxAxis(m)(this.value); } } });
      options.yAxis = multiAxis ? b.measures.map(axis) : axis(b.measures[0], 0);
    }
    if (b.hasDate && !isPie) {
      // Date axis: horizontal labels, about 14 at most (every Nth period; values and points unchanged).
      const grain = c.timeGrain;
      options.xAxis = { labels: { rotation: 0, autoRotation: false, staggerLines: 1, step: Math.max(1, Math.ceil(data.length / 14)), style: { whiteSpace: 'nowrap', textOverflow: 'none' }, formatter() { return cbxDateText(grain, this.value); } } };
    }
    const themed = cbxMerge(theme, options);
    const fmt = cbxRtFmt(b.measures[0]);
    // Light and dark use separate templates, so a theme switch re-creates the chart with the other colours.
    return html`<div class="ss-cbxchart">${this.dark
      ? html`<app-chart bare theme="dark" type=${rule.donut ? 'donut' : type} value-format=${fmt} height="100%" .data=${data} .options=${themed}></app-chart>`
      : html`<app-chart bare theme="light" type=${rule.donut ? 'donut' : type} value-format=${fmt} height="100%" .data=${data} .options=${themed}></app-chart>`}</div>`;
  }

  cbxScatter(i, b) {
    const ch = BRAND.charts[this.dark ? 'dark' : 'light'];
    const [mx, my] = b.measures;
    const dimF = b.dimFields[0];
    const rows = this.cbd[i].rows;
    const points = rows.filter(r => r[f(mx.field)] != null && r[f(my.field)] != null).map(r => ({ x: r[f(mx.field)], y: r[f(my.field)], name: String(r[dimF] ?? '∅') }));
    const fx = cbxFmt(mx);
    const fy = cbxFmt(my);
    const options = {
      legend: { enabled: false },
      xAxis: { type: 'linear', categories: null, title: { text: `X axis: ${cbxLabel(mx)}` }, labels: { rotation: 0, formatter() { return cbxAxis(mx)(this.value); } } },
      yAxis: { title: { text: `Y axis: ${cbxLabel(my)}` }, labels: { formatter() { return cbxAxis(my)(this.value); } } },
      tooltip: { formatter() { return `<b>${esc(this.point.name)}</b><br/>${cbxLabel(mx)}: ${fx(this.point.x)}<br/>${cbxLabel(my)}: ${fy(this.point.y)}`; } },
      // series merge by index onto the runtime's generated series: replace #0, blank #1.
      series: [
        { type: 'scatter', name: `${cbxLabel(my)} vs ${cbxLabel(mx)}`, data: points, color: ch.primary, marker: { radius: 5, lineWidth: 0 }, yAxis: 0 },
        { type: 'scatter', data: [], visible: false, showInLegend: false, enableMouseTracking: false },
      ],
    };
    const data = rows.map(r => ({ [dimF]: r[dimF], [f(mx.field)]: r[f(mx.field)], [f(my.field)]: r[f(my.field)] }));
    const themed = cbxMerge(this.cbxTheme(), options);
    return html`<div class="ss-cbxchart">${this.dark
      ? html`<app-chart bare theme="dark" type="scatter" height="100%" .data=${data} .options=${themed}></app-chart>`
      : html`<app-chart bare theme="light" type="scatter" height="100%" .data=${data} .options=${themed}></app-chart>`}</div>`;
  }

  // ---------- chrome
  // Strategic keeps three inputs: date range, comparison and conversion. They apply on change, and only these keys
  // are applied, so an unapplied Account or Campaign edit made on Campaign Deep Dive does not ride along.
  async applyHeader(patch = {}) {
    this.pending = { ...this.pending, ...patch };
    const next = { ...this.applied };
    ['range', 's', 'e', 'compare', 'conv'].forEach(k => { next[k] = this.pending[k]; });
    this.applied = next;
    await this.refresh();
  }

  // The sticky, compact header of Strategic: period, resolved comparison window and conversion, always on screen.
  // Strategic shows its segment strip (Segment by, Delimiter, Metric Set) as a second row inside the same sticky bar
  // (Reid, 2026-12-01). Campaign Deep Dive and Ask the data pass `row2` (Account, Campaign type, Campaign, focus and
  // cross-filter pills) as that second row instead, and no strip.
  renderStrategicBar(p, strip = this.renderSegStrip(), row2 = nothing) {
    const w = this.win;
    const av = this.compareAvail(p);
    const presets = this.presets(this.meta.dataEnd);
    // Date presets and Compare as pill groups (Pulse style). 28D stays the default, so the numbers do not change.
    const RANGE_PILLS = [['l7', '7D'], ['l28', '28D'], ['l30', '30D'], ['l90', '90D'], ['mtd', 'MTD'], ['qtd', 'QTD'], ['ytd', 'YTD'], ['lm', 'Last month'], ['custom', 'Custom']];
    const rangePills = RANGE_PILLS.map(([v, l]) => ({ v, l, title: v === 'custom' ? 'Pick a start and an end date' : (presets[v] || {}).label }));
    const cmpPills = [{ v: 'prev', l: 'vs previous', dis: av.prev }, { v: 'yoy', l: 'vs last year', dis: av.yoy }, { v: 'none', l: 'none' }];
    const win = !w ? 'Loading…' : html`<b>${rgText([w.s, w.e])}</b> ${w.cmp.g ? html`<i>vs</i> <b class="cmp">${rgText(w.cmp.g)}</b>` : html`<i>${this.applied.compare === 'none' ? 'no comparison' : w.cmp.why}</i>`}`;
    const dateIn = (which, label) => html`<input type="date" .value=${iso(p[which])} min=${iso(this.meta.dataMin)} max=${iso(this.meta.dataEnd)} aria-label=${label}
      @change=${e => { if (e.target.value) { this.setCustom(which, e.target.value); this.applyHeader(); } }} />`;
    return html`<section class="ss-sticky${row2 === nothing ? '' : ' ss-sticky2'}" aria-label=${row2 !== nothing ? 'Period, conversion and campaign filters' : strip !== nothing ? 'Period, conversion and segmentation' : 'Period and conversion'}>
      <div class="ss-cb ss-pg"><span>Date range${this.info(INFO.range)}</span>${this.seg(rangePills, p.range, v => { this.setRange(v); if (v !== 'custom') this.applyHeader(); }, 'Date range')}</div>
      ${p.range === 'custom' ? html`<span class="ss-dates">${dateIn('s', 'From')}${dateIn('e', 'To')}</span>` : nothing}
      <div class="ss-cb ss-pg"><span>Compare${this.info(INFO.compare)}</span>${this.seg(cmpPills, p.compare, v => this.applyHeader({ compare: v }), 'Compare')}</div>
      <div class="ss-cwin" role="status" aria-live="polite" title="The period every tile of this tab shows">${win}</div>
      <span class="ss-sp"></span>
      ${this.renderConvPick(p.conv, v => this.applyHeader({ conv: v }))}
      ${strip}${row2}
    </section>`;
  }

  // Campaign Deep Dive and Ask the data: the second row of the sticky header (Account / Campaign type / Campaign and the pills),
  // so every control that filters the tiles stays on screen. Account and Campaign type apply on change, Campaign on Apply.
  // Those three are read by these two tabs only (filtersFor ignores them elsewhere), and the chat context is built from them.
  renderDeepRow(p) {
    const o = this.opts;
    const fx = this.tab === 'why' ? this.fx : null; // the focus and cross-filter pills belong to Deep Dive
    const anyOpts = (list, any) => [{ v: '', l: any }, ...list.map(x => ({ v: x, l: x }))];
    const change = patch => { this.patchPending(patch); this.applyFilters(); };
    return html`<div class="ss-srow2" role="group" aria-label="Campaign filters">
      ${this.cbSel('Account', p.account, anyOpts(o.accounts, 'Any'), v => change({ account: v }), TIPS.account)}
      ${this.cbSel('Campaign type', p.channel, anyOpts(o.channels, 'Any'), v => change({ channel: v }), TIPS.ctype)}
      ${this.renderCampPick(p, v => change({ campaign: v }))}
      ${fx || (this.tab === 'why' && this.xf.length) ? html`<div class="ss-xfbar" aria-live="polite">${fx ? html`<span class="ss-xfpill">${fx.type === 'segment' ? html`Segment: <b>${fx.name} (${fx.position})</b> · ${fx.campaigns.length} campaign${fx.campaigns.length === 1 ? '' : 's'}` : html`Campaign: <b>${fx.name}</b>`}<button aria-label="Clear the focus" @click=${() => this.setFocus(null)}>×</button></span>` : nothing}${this.xf.map(x => html`<span class="ss-xfpill">Cross-filter <b>${PORT_DIMS[x.field]}: ${x.value}</b><button aria-label="Remove cross-filter" @click=${() => this.setXf(x.field, x.value)}>×</button></span>`)}</div>` : nothing}
    </div>`;
  }

  // Campaign filter of Campaign Deep Dive and Ask the data: several campaigns, found by a case-insensitive "contains" search
  // on the list already loaded. Ticks stay a draft until Apply, so the tiles reload once; Cancel, Esc or a click outside discard them.
  renderCampPick(p, onApply) {
    const all = this.opts.campaigns;
    const sel = campList(p.campaign);
    const cp = this.cpick;
    const label = !sel.length ? 'Any' : sel.length === 1 ? sel[0] : `${sel.length} campaigns`;
    const tip = TIPS.camp;
    let pop = nothing;
    if (cp) {
      const q = cp.q.trim().toLowerCase();
      // Campaigns selected when the panel opened come first, in their own group; the rest follow alphabetically.
      // The groups are fixed while the panel is open, so a row does not jump when it is ticked. The search filters both.
      const first = new Set(cp.first);
      const byName = (a, b) => String(a).localeCompare(String(b), undefined, { sensitivity: 'base' });
      const hit = c => !q || String(c).toLowerCase().includes(q);
      const top = [...first].filter(hit).sort(byName);
      const rest = all.filter(c => !first.has(c) && hit(c)).sort(byName);
      const matches = [...top, ...rest];
      const shownTop = top.slice(0, 300);
      const shownRest = rest.slice(0, 300 - shownTop.length);
      const shown = [...shownTop, ...shownRest];
      const draft = new Set(cp.draft);
      const set = list => { this.cpick = { ...this.cpick, draft: list }; };
      const toggle = (c, on) => set(on ? [...cp.draft.filter(x => x !== c), c] : cp.draft.filter(x => x !== c));
      const changed = JSON.stringify([...cp.draft].sort()) !== JSON.stringify([...sel].sort());
      const item = c => html`<li><label title=${c}><input type="checkbox" .checked=${draft.has(c)} @change=${e => toggle(c, e.target.checked)} /><span>${c}</span></label></li>`;
      pop = html`<div class="ss-mcs-pop ${cp.alignR ? 'r' : ''}" role="dialog" aria-label="Choose campaigns">
        <input type="search" class="ss-mcs-q" placeholder="Search campaigns (contains)" aria-label="Search campaigns" .value=${cp.q}
          @input=${e => { this.cpick = { ...this.cpick, q: e.target.value }; }} />
        <div class="ss-mcs-acts">
          <button type="button" class="ss-link" ?disabled=${!matches.length} @click=${() => set([...new Set([...cp.draft, ...matches])])}>Select all matches (${matches.length})</button>
          <button type="button" class="ss-link" ?disabled=${!cp.draft.length} @click=${() => set([])}>Clear</button>
        </div>
        ${this.opts.campTrunc ? html`<p class="ss-mcs-note" role="note">List truncated, refine Account / Campaign type</p>` : nothing}
        <ul class="ss-mcs-list">${shown.length ? html`${shownTop.length ? html`<li class="ss-mcs-grp" role="presentation">Selected (${top.length})</li>${shownTop.map(item)}` : nothing}${shownTop.length && shownRest.length ? html`<li class="ss-mcs-grp" role="presentation">All campaigns</li>` : nothing}${shownRest.map(item)}`
          : html`<li class="ss-mcs-none">${all.length ? `No campaign contains “${cp.q.trim()}”` : 'No campaigns for these filters'}</li>`}</ul>
        ${matches.length > shown.length ? html`<p class="ss-mcs-note">Showing ${shown.length} of ${matches.length} matches; type more to narrow. Select all matches takes every match.</p>` : nothing}
        <div class="ss-mcs-foot"><span>${cp.draft.length ? `${cp.draft.length} selected` : 'Any campaign'}</span><span class="ss-sp"></span>
          <button type="button" class="ss-btn" @click=${() => { this.cpick = null; }}>Cancel</button>
          <button type="button" class="ss-btn primary" ?disabled=${!changed} @click=${() => { const v = [...cp.draft]; this.cpick = null; onApply(v); }}>Apply</button></div>
      </div>`;
    }
    return html`<div class="ss-cb ss-mcs ${sel.length ? 'on' : ''}"><span>Campaign${this.info(tip)}</span>
      <button type="button" class="ss-mcs-btn" aria-haspopup="dialog" aria-expanded=${cp ? 'true' : 'false'} title=${sel.length ? sel.join('\n') : ''} @click=${() => this.toggleCampPick(sel)}>${label}</button>${pop}</div>`;
  }

  toggleCampPick(sel) {
    if (this.cpick) { this.cpick = null; return; }
    this.convpick = null;
    this.cpick = { q: '', draft: [...sel], first: [...sel] };
    this.updateComplete.then(() => {
      this.querySelector('.ss-mcs:not(.ss-cpk) .ss-mcs-q')?.focus();
      // Open toward the left when the panel would pass the right edge (the Campaign control can sit far right in the bar).
      const pop = this.querySelector('.ss-mcs:not(.ss-cpk) .ss-mcs-pop');
      if (pop && this.cpick && pop.getBoundingClientRect().right > document.documentElement.clientWidth - 8) this.cpick = { ...this.cpick, alignR: true };
    });
  }

  // Conversion picker (Reid, 2026-12-01): one component for the Overview filter bar and the Strategic / Deep Dive sticky bar.
  // Type to filter, tick several, Select all / Clear. Ticks stay a draft until Apply, so the tiles reload once; Cancel, Esc or
  // a click outside discard them. Apply needs at least one tick. onApply gets the list (applied.conv, shared by every tab).
  // owner: which picker is open when there are several (the Chart Builder has one per chart; '' elsewhere).
  renderConvPick(value, onApply, label = 'Conversion', owner = '') {
    const sel = this.convSel(value);
    const cp = this.convpick && (this.convpick.owner || '') === owner ? this.convpick : null;
    let pop = nothing;
    if (cp) {
      const q = cp.q.trim().toLowerCase();
      const types = this.opts.types || [];
      const vol = this.convVol || new Map();
      // the counts' period: the applied window (a period picked in the bar counts after Update)
      const per = this.win ? rgText([this.win.s, this.win.e]) : 'the applied period';
      const matches = types.filter(o => !q || o.v.toLowerCase().includes(q));
      const draft = new Set(cp.draft);
      const set = list => { this.convpick = { ...this.convpick, draft: types.map(o => o.v).filter(v => list.includes(v)) }; };
      const toggle = (v, on) => set(on ? [...cp.draft, v] : cp.draft.filter(x => x !== v));
      const changed = cp.draft.length > 0 && JSON.stringify(cp.draft) !== JSON.stringify(sel);
      const item = o => html`<li><label title=${`${o.v} (${o.pubs.join(', ')})`}><input type="checkbox" .checked=${draft.has(o.v)} @change=${e => toggle(o.v, e.target.checked)} /><span>${o.v}</span><em class="ss-cpk-n" title=${`Conversions in ${per}`}>${convVolTxt(vol.get(o.v) || 0)}</em></label></li>`;
      pop = html`<div class="ss-mcs-pop ${cp.alignR ? 'r' : ''}" role="dialog" aria-label="Choose conversions">
        <input type="search" class="ss-mcs-q" placeholder="Search conversions" aria-label="Search conversions" .value=${cp.q}
          @input=${e => { this.convpick = { ...this.convpick, q: e.target.value }; }} />
        <div class="ss-mcs-acts">
          <button type="button" class="ss-link" ?disabled=${!matches.length || matches.every(o => draft.has(o.v))} @click=${() => set([...cp.draft, ...matches.map(o => o.v)])}>${q ? `Select all matches (${matches.length})` : 'Select all'}</button>
          <button type="button" class="ss-link" ?disabled=${!cp.draft.length} @click=${() => set([])}>Clear</button>
        </div>
        <p class="ss-mcs-note">Conversions in ${per}</p>
        <ul class="ss-mcs-list">${matches.length ? matches.map(item) : html`<li class="ss-mcs-none">No conversion contains “${cp.q.trim()}”</li>`}</ul>
        ${cp.draft.length > 1 ? html`<p class="ss-mcs-note" role="note">${CONV_OVERLAP}</p>` : nothing}
        <div class="ss-mcs-foot"><span role="status" class=${cp.draft.length ? '' : 'ss-cpk-need'}>${cp.draft.length ? `${cp.draft.length} selected` : 'Pick at least one conversion'}</span><span class="ss-sp"></span>
          <button type="button" class="ss-btn" @click=${() => { this.convpick = null; }}>Cancel</button>
          <button type="button" class="ss-btn primary" ?disabled=${!changed} @click=${() => { const v = this.convSel(cp.draft); this.convpick = null; onApply(v); }}>Apply</button></div>
      </div>`;
    }
    return html`<div class="ss-cb ss-mcs ss-cpk" data-cpk=${owner}><span>${label}${this.info(INFO.conv)}</span>
      <button type="button" class="ss-mcs-btn" aria-haspopup="dialog" aria-expanded=${cp ? 'true' : 'false'} title=${sel.join('\n')} @click=${() => this.toggleConvPick(sel, owner)}>${this.convSummary(sel)}</button>${pop}</div>`;
  }

  toggleConvPick(sel, owner = '') {
    const was = this.convpick && (this.convpick.owner || '') === owner;
    if (was) { this.convpick = null; return; }
    this.cpick = null;
    this.cbxOpen = null;
    this.convpick = { q: '', draft: [...sel], owner };
    this.updateComplete.then(() => {
      this.querySelector(`.ss-cpk[data-cpk="${owner}"] .ss-mcs-q`)?.focus();
      // Open toward the left when the panel would pass the right edge (the picker sits at the right end of the sticky bar).
      const pop = this.querySelector(`.ss-cpk[data-cpk="${owner}"] .ss-mcs-pop`);
      if (pop && this.convpick && pop.getBoundingClientRect().right > document.documentElement.clientWidth - 8) this.convpick = { ...this.convpick, alignR: true };
    });
  }

  renderFilters() {
    const p = this.pending;
    if (!p) return nothing;
    const o = this.opts;
    // The Overview is written for client partners and executives: it always shows
    // the current month to date, so the only control that belongs there is the
    // conversion that defines the primary KPI. It applies on change, because
    // there is no Update button to press.
    if (this.tab === 'track') {
      return html`<section class="ss-fbar ss-fbar-slim" aria-label="Filters">
        ${this.renderConvPick(p.conv, v => { this.patchPending({ conv: v }); this.applyFilters(); }, 'Selected conversion')}
        <span class="ss-sp"></span>
        <span class="ss-live">${this.liveDot()}${this.overviewDates()}</span></section>`;
    }
    if (this.tab === 'problem') return this.renderStrategicBar(p);
    if (this.tab === 'build') return nothing; // the Chart Builder has its own controls; the Pacing filters don't apply
    if (this.tab === 'why' || this.tab === 'ask') return this.renderStrategicBar(p, nothing, this.renderDeepRow(p));
    const onPacing = false;
    const av = this.compareAvail(p);
    const presets = this.presets(this.meta.dataEnd);
    const anyOpts = (list, any) => [{ v: '', l: any }, ...list.map(x => ({ v: x, l: x }))];
    const rangeOpts = [...Object.entries(presets).map(([k, v]) => ({ v: k, l: v.label })), { v: 'custom', l: 'Custom range' }];
    const cmpOpts = [{ v: 'prev', l: 'Previous period', dis: av.prev }, { v: 'yoy', l: 'Same period last year', dis: av.yoy }, { v: 'none', l: 'No comparison' }];
    const dirty = this.dirty;
    return html`<section class="ss-fbar" aria-label="Filters">
      ${this.sel('Date range', INFO.range, p.range, rangeOpts, v => this.setRange(v), '', onPacing)}
      ${p.range === 'custom' && !onPacing ? html`<label class="ss-pill"><span class="l">From → to</span><span class="ss-dates"><input type="date" .value=${iso(p.s)} min=${iso(this.meta.dataMin)} max=${iso(this.meta.dataEnd)} @change=${e => this.setCustom('s', e.target.value)} aria-label="From" /><input type="date" .value=${iso(p.e)} min=${iso(this.meta.dataMin)} max=${iso(this.meta.dataEnd)} @change=${e => this.setCustom('e', e.target.value)} aria-label="To" /></span></label>` : nothing}
      ${this.sel('Compare', INFO.compare, p.compare, cmpOpts, v => this.patchPending({ compare: v }), '', onPacing)}
      ${this.sel('Account', 'Show one ad account only.', p.account, anyOpts(o.accounts, 'Any'), v => this.patchPending({ account: v }))}
      ${this.sel('Campaign type', 'Show one campaign type only, as each platform names it (for example Search, Performance Max or Paid Social).', p.channel, anyOpts(o.channels, 'Any'), v => this.patchPending({ channel: v }))}
      ${this.renderConvPick(p.conv, v => this.patchPending({ conv: v }), 'Selected conversion')}
      <span class="ss-sp"></span>
      <span class="ss-unapplied ${dirty ? 'on' : ''}" role="status">Unapplied changes</span>
      <button type="button" class="ss-btn" @click=${() => this.resetFilters()}>Reset</button>
      <button type="button" class="ss-btn primary" ?disabled=${!dirty} @click=${() => this.applyFilters()}>Update</button></section>
      ${this.xf.length ? html`<div class="ss-xfbar" aria-live="polite">${this.xf.map(x => html`<span class="ss-xfpill">Cross-filter <b>${PORT_DIMS[x.field]}: ${x.value}</b><button aria-label="Remove cross-filter" @click=${() => this.setXf(x.field, x.value)}>×</button></span>`)}</div>` : nothing}`;
  }

  renderMenu() {
    const m = this.menu;
    if (!m) return nothing;
    return html`<div class="ss-menu" role="menu" style="left:${m.x}px;top:${m.y}px"><h4 .innerHTML=${m.head}></h4>
      ${m.acts.map(a => (a.sep ? html`<div class="sep"></div>` : html`<button role="menuitem" ?disabled=${a.disabled} @click=${() => { this.menu = null; a.run && a.run(); }}>${a.label}${a.note ? html`<small>${a.note}</small>` : nothing}</button>`))}</div>`;
  }

  renderModal() {
    const dd0 = mm => DRILLS[mm.dim].gran;
    const m = this.modal;
    if (!m) return nothing;
    const keys = ['spend', 'imps', 'clicks', 'ctr', 'cpc', 'conv', 'cvr', 'cpa', 'rev', 'roas', ...(m.hasCov ? ['is'] : [])];
    const hv = m.rows.some(r => r.m.rev > 0);
    const noConv = this.hasSel && dd0(m) !== GRAN;
    const cols = keys.filter(k => showMetric(k) && (hv || !METRICS[k].value) && !(noConv && CONV_KEYS.includes(k)));
    const dd = DRILLS[m.dim];
    return html`<div class="ss-modal" @click=${e => { if (e.target.classList.contains('ss-modal')) this.modal = null; }}><div class="ss-mbox" role="dialog" aria-modal="true" aria-label=${m.title}>
      <div class="ss-mhead"><div><h3>${m.title}</h3><p>Values respect every filter, cross-filter and the clicked value.${dd.gran !== GRAN ? ` ${dd.l[0].toUpperCase()}${dd.l.slice(1)} data cover search ads only, so totals can differ from campaign totals.${this.hasSel ? ` ${this.convLabel()} can’t be split this way, so conversion metrics are left out.` : ''}` : ''}</p></div><button class="ss-x" aria-label="Close" @click=${() => { this.modal = null; }}>×</button></div>
      <div class="ss-mctx"><span>Period <b>${rgText(m.ctx.g)}</b></span><span>Client <b>${this.applied.client}</b></span>${dd.gran === GRAN ? html`<span>Conversion <b>${this.convLabel()}</b></span>` : nothing}${this.xf.map(x => html`<span class="click">Cross-filter <b>${x.value}</b></span>`)}</div>
      <div class="ss-mbody">${m.loading ? html`<div class="ss-sk">Loading…</div>` : m.error ? html`<div class="ss-empty" role="alert"><b>Could not load.</b><span>${m.error}</span></div>` : !m.rows.length ? this.emptyState('No results', 'Nothing matches this selection at this level of detail.')
        : html`<app-grid bare class="ss-modal-grid" height="420px" .data=${m.rows.map(r => ({ name: r.name, __conv: r.m.conv, ...Object.fromEntries(cols.map(k => [k, r.m[k]])) }))} .columnDefs=${this.modalCols(dd, cols)}></app-grid>`}</div>
      <div class="ss-mfoot"><span>${m.rows.length} row${m.rows.length === 1 ? '' : 's'}${m.note ? ` · ${m.note}` : ''}</span><span class="grow"></span><button class="ss-btn" ?disabled=${!m.rows.length} @click=${() => this.copyCsv()}>Copy CSV</button><button class="ss-btn primary" ?disabled=${!m.rows.length} @click=${() => this.downloadCsv()}>Download CSV</button></div></div></div>`;
  }


  // Data & definitions: only what the open tab shows, one line per item, in the same words as the tooltips
  // (DEF, INFO, STORY_INFO, TIPS and the column tips), so the two stay in sync.
  renderFootnote() {
    const t = this.tab;
    const li = (b, txt) => html`<li><b>${b}</b>: ${txt}</li>`;
    const metric = k => li(METRICS[k].l, k === 'is' ? `${DEF[k]} ${IS_WEIGHT_NOTE}` : DEF[k]);
    const lead = this.convLabel();
    const period = html`<h4>Period and comparison</h4><ul>
      ${li('Date range', `${INFO.range} Presets: 7D, 28D (default), 30D, 90D, month to date (MTD), quarter to date (QTD), year to date (YTD), last month, or a custom start and end date.`)}
      ${li('Compare', INFO.compare)}</ul>`;
    const conversions = html`<h4>Conversions</h4><ul>
      ${li('Conversion', INFO.conv)}
      ${li('Conversion types', `Every conversion type in the data that has conversions (${(this.opts.types || []).length} now), the same list as in Campaign Deep Dive. Static, Keyword and Search Term Metrics rows carry spend, not conversions, and are left out. Each type counts on every publisher that reports it. ${CONV_DEFAULT_TXT} ${CONV_OVERLAP}`)}
      ${li('Selected now', `${this.convSel().join(', ') || 'none'}: ${this.convKeysOf().map(k => k.replace(' / ', ': ')).join('; ') || 'no conversion in the data'}.`)}</ul>`;
    const colours = html`
      ${li('Increase / Decrease / Stable', 'Coloured only when the change is 10% or more (5 points for shares): green when the change is good, red when it is bad. Smaller changes stay grey, and so do spend, impressions and clicks, which have no good or bad direction.')}
      ${li('▲ / ▼ changes', 'Green when the change is good and red when it is bad, at any size; a change that rounds to zero reads 0%. Spend, impressions and clicks stay grey.')}
      ${li('Low volume', `CPA and conversion rate based on fewer than ${LOW_VOL} conversions are shown in grey with a Low volume tag (a small grey dot in tables) and are never marked good or bad; with no conversions they read —.`)}`;
    const searchOnly = li('Paid Search only', `Search impression share, lost impression share and click share apply to search ads on Google Ads and Microsoft Ads and show n/a elsewhere. ${IS_WEIGHT_NOTE}`);
    let body = nothing;
    if (t === 'track') {
      const k = this.so.kpi;
      body = html`
        <h4>Period</h4><ul>${li('Month to date', `The Overview always shows the current month to date; until the new month has ${OVERVIEW_MIN_DAYS} days of data it shows the previous complete month.`)}</ul>
        <h4>Budget pacing</h4><ul>
          ${li('Spend to date', `${DEF.spend} Added up from the first day of the month.`)}
          ${li('Monthly budget', `${BS_INFO} Each sheet row overlapping the month adds its amount × overlap days ÷ row days. Without one, pacing, status and the projection are not shown.`)}
          ${li('Spend vs previous month', STORY_INFO.budgetNone)}
          ${li('Pacing status', 'Once a budget is set: within ±5% of the expected spend is on track, 5–15% watch, over 15% off track.')}
          ${li('Conversions goal', `When the main KPI is Conversions, the goal comes from the budget sheet (Goal Metric = Conversions) and is compared against the selected conversion(s). It is prorated the same way and paced like the budget: at or above 95% of the conversions expected by today is on track, 85–95% watch, below 85% off track.`)}</ul>
        ${conversions}
        <h4>Main KPI</h4><ul>
          ${li(`${METRICS[k].l} (main KPI)`, DEF[k])}
          ${li('Same days last month', 'The main KPI on the same days of the previous month; it is the baseline while no target is set.')}
          ${li('% change', 'The change against the same days last month: green when it is good, red when it is bad.')}
          ${li('Projected month', 'Where the KPI lands at month end at the current pace (for counts such as conversions, while the month is in progress).')}
          ${li('Status', 'Above previous, In line with previous or Below previous; with a target, Above, On or Below target.')}</ul>
        <h4>Trend lines</h4><ul>
          ${li('This period', STORY_INFO.kpi)}
          ${li('Previous period', 'The same days of the previous month, added up (Previous month once the month is complete).')}
          ${li('Last year', 'The same days a year earlier, added up, when a year of history exists.')}
          ${li('Budget chart', `${STORY_INFO.budget} ${BS_INFO}`)}
          ${li('Tooltips', 'Hover a point to see every line on that day and the change against the previous period.')}</ul>
        <h4>Data through</h4><ul>${li('Data through', TIPS.dataThrough)}</ul>`;
    } else if (t === 'problem') {
      const keys = [...new Set(METRIC_SETS.flatMap(s => s.keys))];
      body = html`${period}
        <h4>Segments</h4><ul>
          ${li('Segment by', TIPS.segBy)}
          ${li('Delimiter', `${TIPS.delim} Shown when you segment by a part of the campaign name.`)}
          ${li('Segment rows', 'The 10 largest segments by spend, with their share of spend and number of campaigns; click a scorecard to open that metric for the segment.')}
          ${li('Metric detail', INFO.sdetail)}</ul>
        <h4>Metric Sets</h4><ul>${METRIC_SETS.map(s => li(s.l, s.keys.map(x => METRICS[x].l).join(', ')))}</ul>
        <h4>Metrics</h4><ul>${keys.map(metric)}</ul>
        ${conversions}
        <h4>Reading the colours</h4><ul>${colours}${searchOnly}</ul>
        <h4>Charts</h4><ul>
          ${li('Pacing snapshot', INFO.pkpi)}
          ${li('Weekly mini charts', 'Each segment scorecard shows the metric for the last 12 complete weeks; hover a point to see the week and the value.')}</ul>`;
    } else if (t === 'why') {
      body = html`${period}
        <h4>Filters</h4><ul>
          ${li('Account', TIPS.account)}
          ${li('Campaign type', TIPS.ctype)}
          ${li('Campaign', TIPS.camp)}
          ${li('Focus on this campaign', 'From a row of the campaign table: shows just that campaign on every tile of this tab.')}
          ${li('Cross-filter', INFO.xf)}</ul>
        ${conversions}
        <h4>Campaign table</h4><ul>
          ${li('Channel', `${mcList(this.opts.mcPubs).join(', ') || 'The channel group of each publisher'}.`)}
          ${li(this.vsLabel('spend'), this.vsTip('spend'))}
          ${li(this.leadsLabel(), this.leadsTip())}
          ${li('Change', this.changeTip())}
          ${metric('cpa')}${metric('cvr')}${metric('is')}
          ${li('Rows', 'Tables show 25 rows; choose 10, 25, 50 or All under each table. Click a column header to sort, or drag its edge to widen it.')}</ul>
        <h4>Keywords and search terms</h4><ul>
          ${li('Search ads only', 'Keyword data cover search ads on Google Ads and Microsoft Ads, search terms Google Ads only, so their totals can differ from campaign totals.')}
          ${li(lead, `${lead} can’t be split by keyword or search term, so conversion metrics are hidden in those tables and their Change reads the measure instead.`)}
          ${li('Keyword search', 'Filters the keyword table only, to keywords that contain the text you type.')}
          ${li('Drill by keyword or search term', 'Offered for Search campaigns only.')}</ul>
        <h4>Trend, explorer and other tiles</h4><ul>
          ${li('Campaign performance trend', `${INFO.trend} ${TIPS.trendCmp}`)}
          ${li('Explore by dimension', `${TIPS.xplr} Rows with no ${lead.toLowerCase()} in either period read “No ${lead.toLowerCase()}” instead of a CPA or conversion rate.`)}
          ${li('Search coverage', INFO.coverage)}
          ${li('Impression share by segment', 'Search impression share for each segment, this period against the comparison period. Paid Search only.')}
          ${li('Device performance', 'How devices compare on the selected measure. Performance Max campaigns report their device as Unknown.')}
          ${li('Ad group performance', 'Spend and results by ad group against the comparison period. Ad groups add up to the campaign totals.')}
          ${li('Query intent mix', 'What share of the measure each kind of search takes, such as brand searches. Search ads on Google Ads only.')}
          ${li('Match type performance', 'How exact, phrase and broad match keywords compare on the selected measure. Search ads only.')}
          ${li('Drill', 'Click a row or a bar to see it by day, week, campaign, ad group, keyword, search term, media channel, publisher or device.')}</ul>
        <h4>Metrics</h4><ul>${['spend', 'imps', 'clicks', 'conv', 'ctr', 'cpc', 'cvr', 'cpa', 'rl', 'bl'].map(metric)}</ul>
        <h4>Reading the colours</h4><ul>${colours}${searchOnly}</ul>`;
    } else if (t === 'build') {
      body = html`<h4>Chart Builder</h4><ul>
          ${li('Independent', 'This tab has its own data level, media channel, dates, time grain, dimensions, measures, filters and conversion. The date range, comparison and conversion of the other tabs do not apply here.')}
          ${li('Chart type', 'Chosen first: it decides which dimensions, measures and time controls are offered. Stacked charts, Pie and Donut take sums only, because ratios can’t be stacked or sliced.')}
          ${li('Data level', 'Each chart reads one level only, so totals never mix: AdGroup (every publisher), Keyword (Google Ads and Microsoft Ads search) or Search Term (Google Ads search). Keyword, match type, search term and query intent exist only at their levels; impression share and lost IS at AdGroup only.')}
          ${li('Media channel', `All channels, or one of ${mcList(this.opts.mcPubs).join(', ') || 'the channels in the data'}. Keyword and Search Term rows are Paid Search only.`)}
          ${li('Dates and time grain', 'A start and an end date, up to the last full day of data; day, week or month on time charts. A first or last week or month only partly inside the dates is drawn hollow or lighter and marked (partial); its value is not adjusted.')}
          ${li('Scorecard period', 'A Scorecard shows one day, week or month, by default the latest complete one, instead of the dates.')}
          ${li('Top N and series', 'Bar and Column show the top 10 or 25 values by the first measure, Pie and Donut the top 5 or 10 with the rest grouped as Other; a breakdown shows at most 10 series.')}
          ${li('Filters', `Up to ${CBX_MAX_FILTERS}. Pick values (is / is not) or type text (contains); a field with more than ${CBX_MAX_VALUES} values offers contains only.`)}
          ${li('Conversion', `${INFO.conv} Shown when a conversion measure is picked; conversion measures are available at the AdGroup level only.`)}
          ${li('Rates', 'CTR, CPC, CPM, CPA, conversion rate and impression share are calculated by Looker from the totals behind each point, never averaged.')}
          ${li('Two charts', `Add chart adds a second chart, starting as a copy of chart 1, with its own settings; Layout shows the two charts stacked or side by side (stacked in windows under ${CBX_SIDE_MIN.toLocaleString('en-US')} px).`)}</ul>
        <h4>Metrics</h4><ul>${[...new Set(CBX_MEASURES.map(m => m.pk))].map(metric)}</ul>
        <h4>Reading the colours</h4><ul>${li('Colours', 'Publishers and media channels keep the colours they have on the other tabs; a single series is drawn in orange.')}${searchOnly}</ul>
        ${this.cbv.avail === true ? html`<h4>Saved views</h4><ul>${li('Saved views', 'Save as new view keeps the chart settings under a name; open them again from Saved views. Views are shared with everyone who uses this dashboard, so anyone can open, update, rename or delete them. A dot next to the view name means unsaved changes. A setting that no longer exists is cleared when the view opens.')}</ul>` : nothing}`;
    }
    return html`<footer class="ss-foot">
      <details><summary>Data &amp; definitions</summary>
        ${body}
        <h4>About the data</h4><ul>
          ${li('Platforms', `${this.pubsText()}, grouped by media channel: ${mcDesc(this.opts.mcPubs) || 'as in the data'}.`)}
          ${li('Latest data', 'Data runs to the last full day.')}
          ${li('Large numbers', 'Numbers from 1,000 are shortened to K, M and B; hover a value to see it in full.')}
          ${li('Rates', `Rates such as CPA, CTR${SHOW_REVENUE ? ' and ROAS' : ' and conversion rate'} are calculated from the period totals, never averaged.`)}
          ${li('Spend, clicks and impressions', 'Always include every conversion type; only conversion metrics follow the Conversion selector.')}</ul>
      </details>
      <p>Data through ${labY(this.meta.dataEnd)} · ${this.pubsText()}</p></footer>`;
  }


  // Light/dark switch, the same mechanism as the DEPT suite: a data-theme attribute on the host that the token sets key off.
  // The tile sandbox forbids browser storage, so the choice lives in the component and a ?theme=dark link opens dark.
  toggleTheme() {
    this.dark = !this.dark;
    this.setAttribute('data-theme', this.dark ? 'dark' : 'light'); // set before isDark, so the runtime dark class never shows its own colours
    this.isDark = this.dark; // the runtime widgets follow
  }

  styles() {
    return html`<style>
      reporting-suite-stokke-app { display: block; min-height: 100vh; position: relative; overflow: clip; isolation: isolate; box-sizing: border-box;
        ${brandTokens()} ${chartTokens('light')}
        color: var(--ink); font-family: ${BRAND.font}; font-size: 14px; --app-primary: #BF451C;
        background: var(--page-bg); }
      reporting-suite-stokke-app[data-theme="dark"] { color-scheme: dark; ${brandTokens('dark')} ${chartTokens('dark')}
        --app-bg: #1A1B1C; --app-card-bg: #232426; --app-border: #3A3B3E; --app-text: #F1F1F2; --app-muted: #B4B7BA; --app-input-bg: #232426; --app-primary: #F3875C; background-color: #161718; }
      reporting-suite-stokke-app * { box-sizing: border-box; }
      reporting-suite-stokke-app .ss-bg { display: none; position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
      reporting-suite-stokke-app .ss-bg i { position: absolute; border-radius: 50%; filter: blur(70px); opacity: .75; }
      reporting-suite-stokke-app .ss-bg i:nth-child(1) { width: 560px; height: 560px; left: -140px; top: -120px; background: var(--blob-1); opacity: .30; }
      reporting-suite-stokke-app .ss-bg i:nth-child(2) { width: 620px; height: 620px; right: -200px; top: 120px; background: var(--blob-2); opacity: .22; }
      reporting-suite-stokke-app .ss-bg i:nth-child(3) { width: 520px; height: 520px; left: 30%; bottom: -260px; background: var(--blob-3); opacity: .18; }
      reporting-suite-stokke-app .ss-bg i:nth-child(4) { width: 700px; height: 300px; left: -300px; top: 42%; background: var(--blob-4); opacity: .20; border-radius: 40%; transform: rotate(-12deg); }
      reporting-suite-stokke-app .ss-shell { max-width: 1480px; margin: 0 auto; padding: 18px 18px 28px; display: flex; flex-direction: column; gap: 14px; min-width: 0; }
      reporting-suite-stokke-app button { font-family: inherit; }
      reporting-suite-stokke-app .nc { color: var(--mut); }
      reporting-suite-stokke-app .ss-tile, reporting-suite-stokke-app .ss-kpi, reporting-suite-stokke-app .ss-top, reporting-suite-stokke-app .ss-fbar {
        background: var(--glass); border: 1px solid var(--line); border-radius: 18px;
        box-shadow: none; }
      reporting-suite-stokke-app .ss-top { display: flex; align-items: center; gap: 18px; padding: 12px 18px; flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-mark { width: 30px; height: 30px; border-radius: 10px; background: var(--ind); box-shadow: none; flex: none; }
      reporting-suite-stokke-app .ss-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
      reporting-suite-stokke-app .ss-brand h1 { font-size: 16px; font-weight: 700; margin: 0; letter-spacing: -.01em; }
      reporting-suite-stokke-app .ss-brand p { margin: 1px 0 0; font-size: 11.5px; color: var(--mut); }
      reporting-suite-stokke-app .ss-tabs { display: flex; gap: 4px; padding: 4px; border-radius: 14px; background: var(--bg); border: 1px solid var(--line); }
      reporting-suite-stokke-app .ss-tabs button { border: 0; background: transparent; padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 600; color: var(--ink2); cursor: pointer; }
      reporting-suite-stokke-app .ss-tabs button[aria-selected="true"] { background: var(--card); color: var(--ind); box-shadow: inset 0 -3px 0 var(--accent), inset 0 0 0 1px var(--line); }
      reporting-suite-stokke-app .ss-live { margin-left: auto; display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: var(--ink2); padding: 5px 11px; border-radius: 99px; background: var(--card); border: 1px solid var(--line); }
      reporting-suite-stokke-app .ss-live i { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); }
      reporting-suite-stokke-app .ss-fbar { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; padding: 12px 14px; }
      reporting-suite-stokke-app .ss-pill, reporting-suite-stokke-app .ss-vcs { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
      reporting-suite-stokke-app .ss-pill.off { opacity: .5; }
      reporting-suite-stokke-app .ss-pill .l, reporting-suite-stokke-app .ss-vcs > span { font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); display: flex; align-items: center; gap: 5px; }
      reporting-suite-stokke-app select, reporting-suite-stokke-app input[type=date] { font: inherit; font-size: 13px; color: var(--ink); color-scheme: light; background: var(--card); border: 1px solid var(--rule); border-radius: 12px; padding: 7px 28px 7px 11px; min-width: 130px; max-width: 220px; outline: none; }
      reporting-suite-stokke-app select:disabled { cursor: not-allowed; }
      reporting-suite-stokke-app input[type=date] { padding-right: 8px; min-width: 0; }
      reporting-suite-stokke-app .ss-pill.wide select { max-width: 250px; }
      reporting-suite-stokke-app select:focus-visible, reporting-suite-stokke-app button:focus-visible, reporting-suite-stokke-app [tabindex]:focus-visible, reporting-suite-stokke-app input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
      reporting-suite-stokke-app .ss-dates { display: flex; gap: 6px; }
      reporting-suite-stokke-app .ss-sp { flex: 1; }
      reporting-suite-stokke-app .ss-btn { border: 1px solid var(--rule); background: var(--card); color: var(--ink2); border-radius: 12px; padding: 8px 15px; font-weight: 600; font-size: 13px; cursor: pointer; }
      reporting-suite-stokke-app .ss-btn.primary { background: var(--ind); border-color: transparent; color: var(--card); box-shadow: none; }
      reporting-suite-stokke-app .ss-btn:disabled { opacity: .45; cursor: not-allowed; box-shadow: none; }
      reporting-suite-stokke-app .ss-unapplied { font-size: 11.5px; color: var(--amber); font-weight: 600; opacity: 0; transition: opacity .2s; }
      reporting-suite-stokke-app .ss-unapplied.on { opacity: 1; }
      reporting-suite-stokke-app .ss-xfbar { display: flex; gap: 8px; flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-xfpill { display: inline-flex; gap: 6px; align-items: center; padding: 5px 6px 5px 12px; border-radius: 99px; background: var(--navy-tint); border: 1px solid var(--ind); font-size: 12px; color: var(--ink2); }
      reporting-suite-stokke-app .ss-xfpill button { border: 0; background: var(--chip); width: 20px; height: 20px; border-radius: 50%; cursor: pointer; color: var(--ind); }
      reporting-suite-stokke-app .ss-vhead h1 { margin: 2px 0 2px; font-size: 22px; letter-spacing: -.02em; }
      reporting-suite-stokke-app .ss-vhead p { margin: 0; color: var(--ink2); font-size: 13px; }
      reporting-suite-stokke-app .ss-vhead p.ss-q { color: var(--ind); font-size: 15px; font-weight: 600; margin-bottom: 2px; }
      reporting-suite-stokke-app .ss-score { justify-content: flex-start; padding-bottom: 14px; }
      reporting-suite-stokke-app .ss-kpi.ss-score .ss-kc { white-space: normal; overflow: visible; text-overflow: clip; line-height: 1.4; align-items: flex-start; }
      reporting-suite-stokke-app .ss-score .ss-kv { font-size: 34px; }
      reporting-suite-stokke-app .ss-scorelist { margin-top: auto; padding-top: 12px; row-gap: 5px; }
      reporting-suite-stokke-app .ss-score .ss-kc { margin-top: 10px; }
      reporting-suite-stokke-app .ss-score .ss-kh { margin-bottom: 12px; }
      reporting-suite-stokke-app .ss-bar { margin-top: 14px; }
      reporting-suite-stokke-app .ss-bar-h { font-size: 12px; font-weight: 600; color: var(--ink2); margin-bottom: 8px; }
      reporting-suite-stokke-app .ss-bar-t { position: relative; height: 10px; border-radius: 99px; background: var(--chip); }
      reporting-suite-stokke-app .ss-bar-f { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 99px; min-width: 2px; }
      reporting-suite-stokke-app .ss-bar-m { position: absolute; top: -5px; bottom: -5px; width: 0; border-left: 2px dashed var(--ink); transform: translateX(-1px); }
      reporting-suite-stokke-app .ss-bar-s { display: flex; justify-content: space-between; gap: 8px; margin-top: 7px; font-size: 11px; color: var(--mut); font-variant-numeric: tabular-nums; }
      reporting-suite-stokke-app .ss-bar-l { display: flex; align-items: center; gap: 6px; margin-top: 4px; font-size: 11px; color: var(--mut); }
      reporting-suite-stokke-app .ss-bar-l i { display: inline-block; width: 0; height: 12px; border-left: 2px dashed var(--ink); }
      reporting-suite-stokke-app .ss-fbar-slim { justify-content: flex-start; }
      reporting-suite-stokke-app .ss-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 14px; align-items: stretch; }
      reporting-suite-stokke-app .ss-grid > .c12 { grid-column: span 12; } reporting-suite-stokke-app .ss-grid > .c7 { grid-column: span 7; } reporting-suite-stokke-app .ss-grid > .c6 { grid-column: span 6; } reporting-suite-stokke-app .ss-grid > .c5 { grid-column: span 5; }
      reporting-suite-stokke-app .ss-tile { padding: 16px 18px; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
      reporting-suite-stokke-app .ss-th { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-tt h3 { margin: 0; font-size: 16px; font-weight: 700; letter-spacing: -.01em; display: flex; align-items: center; gap: 7px; }
      reporting-suite-stokke-app .ss-tt p { margin: 3px 0 0; font-size: 12px; color: var(--mut); }
      reporting-suite-stokke-app .ss-tr { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-vc { display: flex; gap: 10px; flex-wrap: wrap; align-items: flex-end; }
      reporting-suite-stokke-app .ss-vcs select { min-width: 120px; padding: 5px 26px 5px 10px; font-size: 12.5px; border-radius: 10px; }
      reporting-suite-stokke-app .ss-xf { display: inline-flex; gap: 6px; align-items: center; font-size: 11.5px; color: var(--ink2); cursor: pointer; padding-bottom: 5px; }
      reporting-suite-stokke-app .ss-xf input { accent-color: var(--ind); }
      reporting-suite-stokke-app .ss-info { display: inline-grid; place-items: center; width: 15px; height: 15px; border-radius: 50%; font-size: 10px; font-weight: 700; font-style: normal; text-transform: none; letter-spacing: 0; color: var(--ind); background: var(--navy-tint); cursor: help; position: relative; flex: none; }
      reporting-suite-stokke-app .ss-info:focus-visible, reporting-suite-stokke-app .ss-convinfo:focus-visible { outline: 2px solid var(--ind); outline-offset: 2px; }
      reporting-suite-stokke-app .ss-tipfloat { display: none; position: fixed; z-index: 2147483647; left: 0; top: 0; width: max-content; max-width: min(280px, calc(100vw - 16px)); pointer-events: none; padding: 9px 11px; border-radius: 12px; background: var(--tip); color: var(--card); font-size: 12px; font-weight: 400; line-height: 1.4; text-align: left; white-space: normal; overflow-wrap: break-word; box-shadow: 0 12px 26px -10px var(--shd); }
      reporting-suite-stokke-app .ss-tipfloat.on { display: block; }
      reporting-suite-stokke-app .ss-sect { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
      reporting-suite-stokke-app .ss-sect h2 { margin: 0; font-size: 16px; display: flex; align-items: center; gap: 7px; }
      reporting-suite-stokke-app .ss-sect-r { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-seg { display: inline-flex; padding: 3px; gap: 2px; border-radius: 12px; background: var(--bg); border: 1px solid var(--line); flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-seg button { border: 0; background: transparent; padding: 5px 11px; border-radius: 9px; font-size: 12.5px; font-weight: 600; color: var(--ink2); cursor: pointer; }
      reporting-suite-stokke-app .ss-seg button[aria-pressed="true"] { background: var(--card); color: var(--ink); box-shadow: inset 0 -2px 0 var(--accent), inset 0 0 0 1px var(--line); }
      reporting-suite-stokke-app .ss-seg button:disabled { opacity: .4; cursor: not-allowed; }
      reporting-suite-stokke-app .ss-pwin { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
      reporting-suite-stokke-app .ss-kgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(185px, 100%), 1fr)); gap: 14px; }
      reporting-suite-stokke-app .ss-kpi { padding: 14px 16px 0; display: flex; flex-direction: column; gap: 2px; min-width: 0; overflow: hidden; }
      reporting-suite-stokke-app .ss-kh { display: flex; justify-content: space-between; align-items: center; }
      reporting-suite-stokke-app .ss-kh h4 { margin: 0; font-size: 13.5px; font-weight: 650; color: var(--ink2); }
      reporting-suite-stokke-app .ss-kebab { border: 0; background: transparent; font-size: 17px; color: var(--mut); cursor: pointer; border-radius: 8px; width: 24px; height: 24px; }
      reporting-suite-stokke-app .ss-kv { font-size: 27px; font-weight: 750; letter-spacing: -.02em; line-height: 1.15; }
      reporting-suite-stokke-app .ss-kd { font-size: 12px; font-weight: 600; } reporting-suite-stokke-app .ss-kd.good { color: var(--good); } reporting-suite-stokke-app .ss-kd.bad { color: var(--bad); } reporting-suite-stokke-app .ss-kd .nc { font-weight: 400; }
      reporting-suite-stokke-app .ss-kc { font-size: 11.5px; color: var(--mut); display: flex; gap: 6px; align-items: center; flex-wrap: wrap; min-height: 22px; }
      reporting-suite-stokke-app .ss-kdl { display: grid; grid-template-columns: auto 1fr; gap: 1px 12px; margin: 4px 0 2px; font-size: 12px; } reporting-suite-stokke-app .ss-kdl dt { color: var(--mut); } reporting-suite-stokke-app .ss-kdl dd { margin: 0; text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; } reporting-suite-stokke-app .ss-kdl dd.good { color: var(--good); } reporting-suite-stokke-app .ss-kdl dd.bad { color: var(--bad); }
      reporting-suite-stokke-app .ss-mini { margin: 6px -16px 0; height: 66px; } reporting-suite-stokke-app .ss-mini svg { width: 100%; height: 100%; display: block; }
      reporting-suite-stokke-app .ss-nospark { font-size: 11px; color: var(--mut); padding: 22px 16px; }
      reporting-suite-stokke-app .ss-kpi.ss-ph { padding-bottom: 14px; gap: 6px; border-style: dashed; background: var(--bg); }
      reporting-suite-stokke-app .ss-kpi.ss-ph .ss-kv { color: var(--mut); }
      reporting-suite-stokke-app .ss-pillbadge { display: inline-block; padding: 3px 10px; border-radius: 99px; font-size: 11px; font-weight: 700; color: var(--amber); background: var(--warm-tint); border: 1px solid var(--warm-line); align-self: flex-start; }
      reporting-suite-stokke-app .ss-fbar .ss-pillbadge { align-self: center; }
      reporting-suite-stokke-app .ss-needs { margin: 0; font-size: 11.5px; color: var(--mut); line-height: 1.4; }
      reporting-suite-stokke-app .ss-tile.ss-ph { border-style: dashed; background: var(--bg); }
      reporting-suite-stokke-app .ss-skel { height: 130px; border-radius: 14px; background: var(--bg); padding: 10px; } reporting-suite-stokke-app .ss-skel svg { width: 100%; height: 100%; }
      reporting-suite-stokke-app .ss-sig { display: inline-flex; gap: 6px; align-items: center; font-size: 11px; font-weight: 650; padding: 2px 9px; border-radius: 99px; white-space: nowrap; }
      reporting-suite-stokke-app .ss-sig i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
      reporting-suite-stokke-app .ss-sig.watch { color: var(--amber); background: var(--warm-tint); } reporting-suite-stokke-app .ss-sig.good { color: var(--good); background: var(--green-tint); } reporting-suite-stokke-app .ss-sig.bad { color: var(--bad); background: var(--rose-tint); } reporting-suite-stokke-app .ss-sig.neutral { color: var(--ind); background: var(--navy-tint); } reporting-suite-stokke-app .ss-sig.stable { color: var(--mut); background: var(--stone-tint); }
      reporting-suite-stokke-app .ss-lg { display: flex; gap: 16px; flex-wrap: wrap; font-size: 12px; color: var(--ink2); }
      reporting-suite-stokke-app .ss-lg i { display: inline-block; width: 11px; height: 11px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
      reporting-suite-stokke-app .ss-lg i.c1 { background: var(--ind); } reporting-suite-stokke-app .ss-lg i.c2 { background: var(--sky); } reporting-suite-stokke-app .ss-lg i.c3 { background: var(--teal); height: 3px; vertical-align: 3px; } reporting-suite-stokke-app .ss-lg i.c4 { background: var(--sky); height: 3px; vertical-align: 3px; }
      reporting-suite-stokke-app .ss-svg { min-width: 0; } reporting-suite-stokke-app .ss-svg svg { width: 100%; height: auto; display: block; overflow: visible; }
      reporting-suite-stokke-app .ss-svg .gl line { stroke: var(--line); } reporting-suite-stokke-app .ss-svg .ax { font-size: 11px; fill: var(--mut); }
      reporting-suite-stokke-app .ss-svg .b-cur { fill: url(#cb); cursor: pointer; } reporting-suite-stokke-app .ss-svg .b-cmp { fill: var(--sky); } reporting-suite-stokke-app .ss-svg .b-cur:hover { filter: brightness(1.12); }
      reporting-suite-stokke-app .ss-svg .l-cur { stroke: var(--teal); stroke-width: 2.4; stroke-linejoin: round; } reporting-suite-stokke-app .ss-svg .l-cmp { stroke: var(--sky); stroke-width: 1.8; stroke-dasharray: 5 4; }
      reporting-suite-stokke-app .ss-svg .pt { cursor: pointer; } reporting-suite-stokke-app .ss-svg .pt:hover { r: 5; }
      reporting-suite-stokke-app .ss-svg .dn { cursor: pointer; } reporting-suite-stokke-app .ss-svg .dn:hover { filter: brightness(1.1); } reporting-suite-stokke-app .dn-v { font-size: 20px; font-weight: 750; fill: var(--ink); } reporting-suite-stokke-app .dn-l { font-size: 10.5px; fill: var(--mut); }
      reporting-suite-stokke-app .g-v { font-size: 26px; font-weight: 750; fill: var(--ink); } reporting-suite-stokke-app .g-l { font-size: 11px; fill: var(--mut); }
      reporting-suite-stokke-app .hx-c { font-size: 24px; font-weight: 750; fill: var(--ink); } reporting-suite-stokke-app .hx-cl { font-size: 9.5px; fill: var(--mut); }
      reporting-suite-stokke-app .ss-pchart .ss-svg { max-width: 560px; }
      reporting-suite-stokke-app .ss-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; padding: 0; }
      reporting-suite-stokke-app .ss-sortb { border: 0; background: transparent; font: inherit; letter-spacing: inherit; text-transform: inherit; color: inherit; cursor: pointer; padding: 0; display: inline-flex; gap: 4px; align-items: center; } reporting-suite-stokke-app .ss-sortb:hover { color: var(--ind); } reporting-suite-stokke-app .ss-sortb i { font-style: normal; font-size: 8px; color: var(--ind); }
      reporting-suite-stokke-app .ss-lbl { font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); display: inline-flex; align-items: center; gap: 5px; }
      reporting-suite-stokke-app .ss-kh h4 { display: flex; align-items: center; gap: 6px; }
      reporting-suite-stokke-app .ss-xf + .ss-info { margin-bottom: 5px; }
      reporting-suite-stokke-app .ss-tile.c6 td.name { max-width: 130px; } reporting-suite-stokke-app .ss-tile.c6 th, reporting-suite-stokke-app .ss-tile.c6 td { padding-left: 7px; padding-right: 7px; } reporting-suite-stokke-app .ss-tile.c6 .cell { width: 34px; margin-right: 6px; }
      reporting-suite-stokke-app .ss-modal-grid { min-height: 420px; }
      reporting-suite-stokke-app .ss-review { margin: 6px 0; padding-left: 20px; line-height: 1.55; } reporting-suite-stokke-app .ss-review li { margin: 4px 0; }
      reporting-suite-stokke-app .ss-warn { margin: 2px 0 0; font-size: 11.5px; font-weight: 600; color: var(--amber); }
      reporting-suite-stokke-app .ss-convwarn { font-size: 11.5px; font-weight: 600; color: var(--amber); white-space: nowrap; cursor: help; align-self: center; }
      reporting-suite-stokke-app .ss-convinfo { font-size: 12px; color: var(--mut); cursor: help; align-self: center; }
      reporting-suite-stokke-app .ss-grid > .ss-layer { grid-column: span 12; padding: 6px 4px 0; } reporting-suite-stokke-app .ss-layer h2 { margin: 6px 0 0; font-size: 15px; letter-spacing: -.01em; } reporting-suite-stokke-app .ss-layer p { margin: 2px 0 0; font-size: 12px; color: var(--mut); }
      reporting-suite-stokke-app .ss-camphead { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; } reporting-suite-stokke-app .ss-camphead div { display: flex; flex-direction: column; gap: 2px; } reporting-suite-stokke-app .ss-camphead b { font-size: 12px; color: var(--mut); font-weight: 600; } reporting-suite-stokke-app .ss-camphead span { font-size: 22px; font-weight: 750; letter-spacing: -.02em; } reporting-suite-stokke-app .ss-camphead em { font-style: normal; font-size: 12px; font-weight: 600; } reporting-suite-stokke-app .ss-camphead em.good { color: var(--good); } reporting-suite-stokke-app .ss-camphead em.bad { color: var(--bad); }
      reporting-suite-stokke-app .ss-bubwrap { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; align-items: center; } reporting-suite-stokke-app .ss-bub { max-width: 380px; } reporting-suite-stokke-app .bb { cursor: pointer; } reporting-suite-stokke-app .bb:hover circle { stroke: var(--ink); } reporting-suite-stokke-app .bb-v { font-size: 17px; font-weight: 800; fill: var(--on); } reporting-suite-stokke-app .bb-l { font-size: 14px; font-weight: 700; fill: var(--on); }
      reporting-suite-stokke-app .ss-dleg li { cursor: pointer; } reporting-suite-stokke-app .ss-dleg small { font-size: 10.5px; margin-left: 4px; } reporting-suite-stokke-app .ss-dleg small.good { color: var(--good); } reporting-suite-stokke-app .ss-dleg small.bad { color: var(--bad); }
      reporting-suite-stokke-app .ss-split2 { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); gap: 14px; align-items: center; }
      reporting-suite-stokke-app .ss-cap { margin: 0; font-size: 11.5px; color: var(--mut); }
      reporting-suite-stokke-app .ss-split { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 18px; align-items: start; }
      reporting-suite-stokke-app .ss-donut { display: grid; grid-template-columns: minmax(150px, 220px) minmax(0, 1fr); gap: 16px; align-items: center; }
      reporting-suite-stokke-app .ss-dleg { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }
      reporting-suite-stokke-app .ss-dleg li { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto 52px; gap: 8px; align-items: center; font-size: 12.5px; }
      reporting-suite-stokke-app .ss-dleg i { width: 10px; height: 10px; border-radius: 50%; } reporting-suite-stokke-app .ss-dleg .n { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } reporting-suite-stokke-app .ss-dleg em { font-style: normal; color: var(--mut); text-align: right; }
      reporting-suite-stokke-app .ss-tw { overflow: auto; max-height: 360px; border-radius: 12px; min-width: 0; }
      reporting-suite-stokke-app table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
      reporting-suite-stokke-app th { position: sticky; top: 0; background: var(--bg); font-size: 10.5px; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); padding: 8px 10px; text-align: right; white-space: nowrap; z-index: 1; }
      reporting-suite-stokke-app td { padding: 8px 10px; text-align: right; border-top: 1px solid var(--rule); white-space: nowrap; }
      reporting-suite-stokke-app th.l, reporting-suite-stokke-app td.l { text-align: left; } reporting-suite-stokke-app td.name { max-width: 210px; overflow: hidden; text-overflow: ellipsis; font-weight: 600; }
      reporting-suite-stokke-app td.good { color: var(--good); font-weight: 600; } reporting-suite-stokke-app td.bad { color: var(--bad); font-weight: 600; }
      reporting-suite-stokke-app tr.hit { cursor: pointer; } reporting-suite-stokke-app tr.hit:hover td { background: var(--bg); } reporting-suite-stokke-app tr.sel td { background: var(--navy-tint); }
      reporting-suite-stokke-app .ss-dual { display: flex; align-items: center; gap: 12px; min-width: 330px; }
      reporting-suite-stokke-app .ss-dlab { order: -1; flex: none; min-width: 9.5em; text-align: left; white-space: nowrap; font-variant-numeric: tabular-nums; }
      reporting-suite-stokke-app .ss-dlab em { font-style: normal; color: var(--mut); }
      reporting-suite-stokke-app .ss-dbars { position: relative; flex: 1 1 60%; min-width: 160px; height: 14px; }
      reporting-suite-stokke-app .ss-dbars i { position: absolute; left: 0; display: block; height: 6px; min-width: 3px; border-radius: 3px; }
      reporting-suite-stokke-app .ss-dbars i[style*="width:0.0%"] { min-width: 0; }
      reporting-suite-stokke-app .ss-dcur { top: 0; background: var(--ind); }
      reporting-suite-stokke-app .ss-dcmp { top: 8px; background: var(--sky); }
      reporting-suite-stokke-app .ss-xt td.selm, reporting-suite-stokke-app .ss-xt th.selm { min-width: 390px; text-align: left; }
      reporting-suite-stokke-app .ss-xt .ss-dual { min-width: 370px; }
      reporting-suite-stokke-app .ss-xt .ss-dbars { flex: 0 0 200px; min-width: 200px; }
      reporting-suite-stokke-app .cell { display: inline-block; width: 54px; height: 6px; border-radius: 4px; background: var(--track); margin-right: 8px; vertical-align: middle; overflow: hidden; } reporting-suite-stokke-app .cell b { display: block; height: 100%; background: var(--ind); }
      reporting-suite-stokke-app td.spark { padding: 2px 10px; }
      reporting-suite-stokke-app .ss-fsteps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; text-align: left; }
      reporting-suite-stokke-app .ss-fsteps div { display: flex; flex-direction: column; gap: 2px; } reporting-suite-stokke-app .ss-fsteps span { font-size: 12px; color: var(--ink2); } reporting-suite-stokke-app .ss-fsteps b { font-size: 22px; letter-spacing: -.02em; } reporting-suite-stokke-app .ss-fsteps em { font-style: normal; font-size: 11.5px; color: var(--mut); border: 1px solid var(--rule); border-radius: 8px; padding: 1px 8px; align-self: flex-start; }
      reporting-suite-stokke-app .ss-fshape { height: 150px; } reporting-suite-stokke-app .ss-fshape svg { height: 100%; }
      reporting-suite-stokke-app .ss-fbar { display: flex; justify-content: space-between; gap: 10px; padding: 9px 14px; border-radius: 12px; background: var(--bg); border: 1px solid var(--line); font-size: 12.5px; } reporting-suite-stokke-app .ss-fbar b { color: var(--good); }
      reporting-suite-stokke-app .ss-insight { background: var(--card); }
      reporting-suite-stokke-app .ss-insight-b { display: grid; grid-template-columns: minmax(0, 1fr) 110px; gap: 12px; align-items: center; flex: 1; }
      reporting-suite-stokke-app .ss-iline { margin: 0 0 8px; font-size: 15px; line-height: 1.45; font-weight: 600; color: var(--ink); } reporting-suite-stokke-app .ss-isub { margin: 0; font-size: 12px; color: var(--ink2); }
      reporting-suite-stokke-app .ss-spark { color: var(--vio); }
      reporting-suite-stokke-app .ss-ring { width: 100px; height: 100px; border-radius: 50%; background: var(--ind); -webkit-mask: radial-gradient(circle, transparent 46%, #000 48%); mask: radial-gradient(circle, transparent 46%, #000 48%); box-shadow: none; justify-self: center; }
      reporting-suite-stokke-app .ss-feed { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
      reporting-suite-stokke-app .ss-feed li { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 9px 4px; border-top: 1px solid var(--rule); } reporting-suite-stokke-app .ss-feed li:first-child { border-top: 0; }
      reporting-suite-stokke-app .ss-feed i { width: 9px; height: 9px; border-radius: 50%; background: var(--ind); } reporting-suite-stokke-app .ss-feed i.good { background: var(--good); } reporting-suite-stokke-app .ss-feed i.bad { background: var(--bad); }
      reporting-suite-stokke-app .ss-feed b { display: block; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } reporting-suite-stokke-app .ss-feed span { font-size: 11.5px; color: var(--mut); }
      reporting-suite-stokke-app .ss-cov { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 3fr) minmax(0, 6fr); gap: 16px; align-items: start; }
      reporting-suite-stokke-app .ss-covv { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; } reporting-suite-stokke-app .ss-covv .ss-svg { max-width: 320px; width: 100%; }
      reporting-suite-stokke-app .ss-hexleg { list-style: none; margin: 4px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; text-align: left; } reporting-suite-stokke-app .ss-hexleg li { display: grid; grid-template-columns: 12px minmax(0, 1fr) auto; gap: 8px; align-items: center; } reporting-suite-stokke-app .ss-hexleg i { width: 12px; height: 12px; border-radius: 2px; box-shadow: inset 0 0 0 1.5px var(--ind); } reporting-suite-stokke-app .ss-hexleg b { font-weight: 800; font-variant-numeric: tabular-nums; }
      reporting-suite-stokke-app .ss-empty, reporting-suite-stokke-app .ss-sk { display: flex; flex-direction: column; gap: 4px; align-items: center; justify-content: center; text-align: center; padding: 28px 16px; border-radius: 14px; background: var(--bg); color: var(--mut); font-size: 13px; min-height: 90px; }
      reporting-suite-stokke-app .ss-empty b { color: var(--ink2); }
      reporting-suite-stokke-app .ss-foot { font-size: 12px; color: var(--mut); } reporting-suite-stokke-app .ss-foot summary { cursor: pointer; font-weight: 600; color: var(--ink2); padding: 4px 0; } reporting-suite-stokke-app .ss-foot ul { margin: 8px 0; padding-left: 18px; line-height: 1.6; }
      reporting-suite-stokke-app .ss-foot details[open] { background: var(--bg); border: 1px solid var(--line); border-radius: 14px; padding: 8px 16px 12px; margin: 6px 0; } reporting-suite-stokke-app .ss-foot h4 { margin: 12px 0 4px; font-size: 12.5px; color: var(--ink2); } reporting-suite-stokke-app .ss-foot p { line-height: 1.55; margin: 4px 0; } reporting-suite-stokke-app .ss-foot code { font-size: 11px; background: var(--hov); padding: 1px 5px; border-radius: 5px; color: var(--ink2); }
      reporting-suite-stokke-app .ss-def { max-width: 760px; margin: 6px 0; } reporting-suite-stokke-app .ss-def td, reporting-suite-stokke-app .ss-def th { white-space: normal; padding: 5px 10px; font-size: 11.5px; } reporting-suite-stokke-app .ss-def th { position: static; }
      reporting-suite-stokke-app .ss-menu { position: fixed; z-index: 100; min-width: 230px; max-width: 280px; padding: 8px; border-radius: 14px; background: var(--card); border: 1px solid var(--line); box-shadow: 0 8px 24px -12px var(--shd); }
      reporting-suite-stokke-app .ss-menu h4 { margin: 4px 8px 8px; font-size: 12px; color: var(--ink2); font-weight: 500; } reporting-suite-stokke-app .ss-menu .sep { height: 1px; background: var(--rule); margin: 6px 0; }
      reporting-suite-stokke-app .ss-menu button { display: flex; flex-direction: column; align-items: flex-start; width: 100%; text-align: left; border: 0; background: transparent; padding: 7px 10px; border-radius: 9px; cursor: pointer; font-size: 13px; color: var(--ink); } reporting-suite-stokke-app .ss-menu button:hover:not(:disabled) { background: var(--hov); } reporting-suite-stokke-app .ss-menu button:disabled { opacity: .5; cursor: not-allowed; } reporting-suite-stokke-app .ss-menu small { font-size: 11px; color: var(--mut); }
      reporting-suite-stokke-app .ss-modal { position: fixed; inset: 0; z-index: 120; background: var(--ov); display: grid; place-items: center; padding: 16px; }
      reporting-suite-stokke-app .ss-mbox { width: min(1000px, 100%); max-height: calc(100vh - 32px); display: flex; flex-direction: column; border-radius: 20px; background: var(--card); border: 1px solid var(--line); box-shadow: 0 12px 40px -20px var(--shd); overflow: hidden; }
      reporting-suite-stokke-app .ss-mhead { display: flex; justify-content: space-between; gap: 12px; padding: 16px 20px 8px; } reporting-suite-stokke-app .ss-mhead h3 { margin: 0; font-size: 17px; } reporting-suite-stokke-app .ss-mhead p { margin: 4px 0 0; font-size: 12px; color: var(--mut); } reporting-suite-stokke-app .ss-x { border: 0; background: var(--hov); width: 30px; height: 30px; border-radius: 50%; font-size: 18px; cursor: pointer; color: var(--ind); }
      reporting-suite-stokke-app .ss-mctx { display: flex; gap: 8px; flex-wrap: wrap; padding: 0 20px 10px; } reporting-suite-stokke-app .ss-mctx span { font-size: 11.5px; padding: 3px 10px; border-radius: 99px; background: var(--stone-tint); color: var(--ink2); } reporting-suite-stokke-app .ss-mctx span.click { background: var(--hov2); }
      reporting-suite-stokke-app .ss-mbody { padding: 0 20px; overflow: auto; min-height: 120px; flex: 1; } reporting-suite-stokke-app .ss-mbody .ss-tw { max-height: none; }
      reporting-suite-stokke-app .ss-mfoot { display: flex; gap: 10px; align-items: center; padding: 12px 20px; font-size: 12px; color: var(--mut); border-top: 1px solid var(--rule); } reporting-suite-stokke-app .ss-mfoot .grow { flex: 1; }
      @media (max-width: 1100px) {
        reporting-suite-stokke-app .ss-grid > .c7, reporting-suite-stokke-app .ss-grid > .c6, reporting-suite-stokke-app .ss-grid > .c5 { grid-column: span 12; }
        reporting-suite-stokke-app .ss-split { grid-template-columns: minmax(0, 1fr); } reporting-suite-stokke-app .ss-cov { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } reporting-suite-stokke-app .ss-cov .ss-covl { grid-column: span 2; }
        reporting-suite-stokke-app th.ctx:nth-last-child(-n+3), reporting-suite-stokke-app td.ctx:nth-last-child(-n+3) { display: none; }
      }
      @media (max-width: 800px) {
        reporting-suite-stokke-app .ss-shell { padding: 10px; } reporting-suite-stokke-app th.sparkh, reporting-suite-stokke-app td.spark { display: none; } reporting-suite-stokke-app td.name { max-width: 130px; } reporting-suite-stokke-app td.ex { max-width: 110px; overflow: hidden; text-overflow: ellipsis; } reporting-suite-stokke-app .ss-cov { grid-template-columns: minmax(0, 1fr); } reporting-suite-stokke-app .ss-cov .ss-covl { grid-column: auto; }
        reporting-suite-stokke-app .ss-bubwrap, reporting-suite-stokke-app .ss-split2 { grid-template-columns: minmax(0, 1fr); }
        reporting-suite-stokke-app .ss-donut { grid-template-columns: minmax(0, 1fr); } reporting-suite-stokke-app .ss-insight-b { grid-template-columns: minmax(0, 1fr); } reporting-suite-stokke-app .ss-ring { display: none; }
        reporting-suite-stokke-app .ss-live { margin-left: 0; } reporting-suite-stokke-app th.ctx, reporting-suite-stokke-app td.ctx { display: none; } reporting-suite-stokke-app .ss-tabs { width: 100%; } reporting-suite-stokke-app .ss-tabs button { flex: 1; padding: 8px 6px; font-size: 12px; }
        reporting-suite-stokke-app .ss-fsteps b { font-size: 18px; } reporting-suite-stokke-app select { max-width: 100%; min-width: 0; } reporting-suite-stokke-app .ss-pill { flex: 1 1 140px; min-width: 150px; }
      }
      reporting-suite-stokke-app .ss-segcfg { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; }
      reporting-suite-stokke-app .ss-preview { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 12.5px; color: var(--mut); padding-bottom: 6px; }
      reporting-suite-stokke-app .ss-preview .pl { text-transform: uppercase; font-size: 11px; letter-spacing: .06em; font-weight: 700; }
      reporting-suite-stokke-app .ss-preview code { background: var(--bg); border: 1px solid var(--line); border-radius: 6px; padding: 3px 8px; color: var(--ink); }
      reporting-suite-stokke-app .ss-preview b { font-weight: 400; } reporting-suite-stokke-app .ss-preview b.hit { font-weight: 700; color: var(--ind); text-decoration: underline; }
      reporting-suite-stokke-app .ss-hm { display: flex; flex-direction: column; min-width: 0; }
      reporting-suite-stokke-app .ss-hrow { display: grid; grid-template-columns: minmax(150px, 190px) minmax(0, 1fr); gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--rule); align-items: stretch; }
      reporting-suite-stokke-app .ss-hrow:first-child { padding-top: 0; }
      reporting-suite-stokke-app .ss-hname .t { font-weight: 700; font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      reporting-suite-stokke-app .ss-hname .m { color: var(--mut); font-size: 12px; margin-top: 2px; }
      reporting-suite-stokke-app .ss-hcells { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 8px; }
      reporting-suite-stokke-app .ss-hcell { border: 1px solid var(--line); border-radius: 12px; padding: 8px 10px; cursor: pointer; background: var(--card); display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      reporting-suite-stokke-app .ss-hcell:hover { box-shadow: 0 0 0 1px var(--ind); } reporting-suite-stokke-app .ss-hcell.sel { box-shadow: 0 0 0 2px var(--ind); }
      reporting-suite-stokke-app .ss-hcell.good { background: var(--green-tint); border-color: var(--good); } reporting-suite-stokke-app .ss-hcell.bad { background: var(--rose-tint); border-color: var(--bad); }
      reporting-suite-stokke-app .ss-hcell .hl { font-size: 11.5px; font-weight: 700; color: var(--ink2); }
      reporting-suite-stokke-app .ss-hcell .hv { font-size: 18px; font-weight: 750; letter-spacing: -.02em; line-height: 1.2; }
      reporting-suite-stokke-app .ss-hcell .hd { font-size: 12px; font-weight: 600; color: var(--ink2); } reporting-suite-stokke-app .ss-hcell .hd.good { color: var(--good); } reporting-suite-stokke-app .ss-hcell .hd.bad { color: var(--bad); }
      reporting-suite-stokke-app .ss-hcell .hs svg { width: 96px; max-width: 100%; height: 26px; display: block; }
      reporting-suite-stokke-app .ss-celldrill { border-color: var(--ind); }
      reporting-suite-stokke-app .ss-cdhead { display: flex; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-cdhead > div:first-child { flex: 1; min-width: 220px; } reporting-suite-stokke-app .ss-cdhead h3 { margin: 0; font-size: 16px; }
      reporting-suite-stokke-app .ss-kpi.ss-kpick { cursor: pointer; } reporting-suite-stokke-app .ss-kpi.ss-kpick:hover { box-shadow: 0 0 0 1px var(--ind); } reporting-suite-stokke-app .ss-kpi.ss-kpick.sel { box-shadow: 0 0 0 2px var(--ind); }
      reporting-suite-stokke-app .ss-celldrill .ss-sub { display: block; font-size: 11px; font-weight: 400; color: var(--mut); overflow: hidden; text-overflow: ellipsis; }
      reporting-suite-stokke-app .ss-svg .hb-cur { fill: var(--c-bar); } reporting-suite-stokke-app .ss-svg .hbl { font-size: 12px; fill: var(--ink2); }
      reporting-suite-stokke-app .ss-celldrill tfoot td { border-top: 2px solid var(--line); font-weight: 700; }
      reporting-suite-stokke-app .ss-cdhead .ss-cb select { max-width: 240px; }
      reporting-suite-stokke-app .ss-close { border: none; background: none; font-size: 24px; line-height: 1; cursor: pointer; color: var(--mut); padding: 0 4px 6px; }
      reporting-suite-stokke-app .ss-cdgrid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(380px, 100%), 1fr)); align-items: center; }
      @media (max-width: 800px) { reporting-suite-stokke-app .ss-hrow { grid-template-columns: minmax(0, 1fr); } }
      reporting-suite-stokke-app .ss-link { background: none; border: none; color: var(--ind); cursor: pointer; padding: 0; margin-top: 6px; font: inherit; font-size: 13px; font-weight: 600; }
      reporting-suite-stokke-app .ss-link:hover { text-decoration: underline; }
      reporting-suite-stokke-app a.ss-srclink { display: inline-block; margin-top: 8px; text-decoration: none; }
      reporting-suite-stokke-app .ss-xgrid1 { min-width: 0; }
      reporting-suite-stokke-app .ss-xgrid { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); align-items: start; }
      reporting-suite-stokke-app .ss-svg .b-cur.sel { stroke: var(--accent); stroke-width: 2.5; }
      @media (max-width: 1100px) { reporting-suite-stokke-app .ss-xgrid { grid-template-columns: minmax(0, 1fr); } }
      reporting-suite-stokke-app .ss-tw { max-height: none; }
      reporting-suite-stokke-app .ss-tw table th:first-child, reporting-suite-stokke-app .ss-tw table td:first-child { position: sticky; left: 0; z-index: 2; background: var(--card); box-shadow: inset -1px 0 0 var(--line); }
      reporting-suite-stokke-app .ss-tw table th:first-child { background: var(--bg); z-index: 3; }
      reporting-suite-stokke-app .ss-tw tr.hit:hover td:first-child { background: var(--bg); } reporting-suite-stokke-app .ss-tw tr.sel td:first-child { background: var(--navy-tint); }
      reporting-suite-stokke-app main > .ss-vhead { margin-bottom: 14px; }
      reporting-suite-stokke-app .ss-snap > .ss-cap { margin-top: 10px; }
      reporting-suite-stokke-app .ss-flat .ss-kc { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      reporting-suite-stokke-app .ss-kgrid { grid-template-columns: repeat(6, minmax(0, 1fr)); }
      reporting-suite-stokke-app .ss-kgrid.ss-k5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }
      reporting-suite-stokke-app .ss-hcells { grid-template-columns: repeat(var(--hc, 8), minmax(0, 1fr)); }
      @media (max-width: 1100px) {
        reporting-suite-stokke-app .ss-kgrid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        reporting-suite-stokke-app .ss-kgrid.ss-k5 { grid-template-columns: repeat(6, minmax(0, 1fr)); }
        reporting-suite-stokke-app .ss-kgrid.ss-k5 > :nth-child(-n+3) { grid-column: span 2; }
        reporting-suite-stokke-app .ss-kgrid.ss-k5 > :nth-child(n+4) { grid-column: span 3; }
        reporting-suite-stokke-app .ss-hcells { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      }
      @media (max-width: 560px) {
        reporting-suite-stokke-app .ss-kgrid, reporting-suite-stokke-app .ss-kgrid.ss-k5 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        reporting-suite-stokke-app .ss-kgrid.ss-k5 > :nth-child(n) { grid-column: auto; }
        reporting-suite-stokke-app .ss-kgrid.ss-k5 > :last-child { grid-column: span 2; }
        reporting-suite-stokke-app .ss-hcells { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      reporting-suite-stokke-app .ss-kpi.ss-flat { padding-bottom: 14px; gap: 4px; }
      reporting-suite-stokke-app .ss-stat.good { background: var(--green-tint); border-color: var(--good); }
      reporting-suite-stokke-app .ss-stat.warn { background: var(--warm-tint); border-color: var(--amber); }
      reporting-suite-stokke-app .ss-stat.bad { background: var(--rose-tint); border-color: var(--bad); }
      reporting-suite-stokke-app .ss-kd.warn { color: var(--amber); }
      reporting-suite-stokke-app .ss-bshead { margin: 16px 0 4px; font-size: 14px; }
      reporting-suite-stokke-app .ss-bstab { width: 100%; border-collapse: collapse; font-size: 12.5px; }
      reporting-suite-stokke-app .ss-bstab th, reporting-suite-stokke-app .ss-bstab td { padding: 6px 8px; border-bottom: 1px solid var(--line); text-align: left; white-space: nowrap; }
      reporting-suite-stokke-app .ss-bstab .r { text-align: right; font-variant-numeric: tabular-nums; }
      reporting-suite-stokke-app .ss-bstab small { color: var(--mut); }
      reporting-suite-stokke-app .ss-owner summary { cursor: pointer; font-weight: 700; font-size: 16px; padding: 2px 0; }
      reporting-suite-stokke-app .ss-owner .ss-config { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; margin: 12px 0 8px; }
      reporting-suite-stokke-app .ss-owner input[type=number] { font: inherit; font-size: 13px; color: var(--ink); background: var(--card); border: 1px solid var(--rule); border-radius: 12px; padding: 7px 11px; width: 200px; max-width: 100%; outline: none; }
      reporting-suite-stokke-app .ss-chat { display: flex; flex-direction: column; gap: 10px; }
      reporting-suite-stokke-app .ss-chat-bar { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-chat-bar code { display: block; margin-top: 6px; font-size: 11px; color: var(--mut); background: var(--bg); border: 1px solid var(--line); border-radius: 6px; padding: 4px 8px; overflow-wrap: anywhere; } reporting-suite-stokke-app .ss-chat-ctx { flex: 1; min-width: 0; font-size: 12.5px; color: var(--ink2); } reporting-suite-stokke-app .ss-chat-ctx details { margin-top: 2px; } reporting-suite-stokke-app .ss-chat-ctx summary { cursor: pointer; font-size: 11.5px; color: var(--mut); width: fit-content; }
      reporting-suite-stokke-app .ss-chat-input { display: flex; gap: 8px; }
      reporting-suite-stokke-app .ss-chat-input textarea { flex: 1; resize: vertical; border: 1px solid var(--rule); border-radius: 10px; padding: 10px; font: inherit; font-size: 13px; color: var(--ink); background: var(--card); }
      reporting-suite-stokke-app .ss-chat-input button { border: none; border-radius: 10px; background: var(--ind); color: var(--card); padding: 0 20px; font-weight: 600; cursor: pointer; }
      reporting-suite-stokke-app .ss-chat-input button:disabled { opacity: .45; cursor: default; }
      reporting-suite-stokke-app .ss-chat-log { border: 1px solid var(--line); border-radius: 10px; padding: 14px; min-height: 360px; max-height: 680px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; background: var(--card); }
      reporting-suite-stokke-app .ss-chat-empty { color: var(--mut); font-size: 13px; display: flex; flex-direction: column; gap: 10px; }
      reporting-suite-stokke-app .ss-chat-sugg { display: flex; flex-wrap: wrap; gap: 8px; }
      reporting-suite-stokke-app .ss-chip-btn { border: 1px solid var(--rule); background: var(--card); color: var(--ink2); border-radius: 99px; padding: 6px 12px; font-size: 12.5px; cursor: pointer; }
      reporting-suite-stokke-app .ss-msg { display: flex; } reporting-suite-stokke-app .ss-msg.user { justify-content: flex-end; }
      reporting-suite-stokke-app .ss-msg > div { border-radius: 12px; padding: 10px 12px; font-size: 13px; max-width: 85%; }
      reporting-suite-stokke-app .ss-msg.user > div { background: var(--navy-tint); color: var(--ink); }
      reporting-suite-stokke-app .ss-msg.agent > div { background: var(--bg); width: 85%; }
      reporting-suite-stokke-app .ss-msg.error > div { background: var(--rose-tint); color: var(--bad); }
      reporting-suite-stokke-app .ss-typing { color: var(--mut); font-style: italic; }
      reporting-suite-stokke-app .ss-md p { margin: 0 0 6px; } reporting-suite-stokke-app .ss-md h4 { margin: 8px 0 4px; font-size: 13px; }
      reporting-suite-stokke-app .ss-md table, reporting-suite-stokke-app .ss-table-wrap table { border-collapse: collapse; font-size: 12px; margin: 6px 0; }
      reporting-suite-stokke-app .ss-md th, reporting-suite-stokke-app .ss-md td, reporting-suite-stokke-app .ss-table-wrap th, reporting-suite-stokke-app .ss-table-wrap td { border: 1px solid var(--line); padding: 4px 8px; text-align: left; position: static; background: none; }
      reporting-suite-stokke-app .ss-vega { width: 100%; min-height: 240px; margin-top: 8px; }
      reporting-suite-stokke-app .ss-data summary { cursor: pointer; font-size: 12px; color: var(--mut); margin-top: 6px; }
      reporting-suite-stokke-app .ss-table-wrap { overflow: auto; max-height: 260px; }
      /* ---- Strategic: sticky period bar, segment strip, Metric Set ---- */
      reporting-suite-stokke-app .ss-sticky { position: sticky; top: 6px; z-index: 30; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; min-height: 44px; padding: 6px 14px; border-radius: 12px; background: color-mix(in srgb, var(--card) 94%, transparent); border: 1px solid var(--line); box-shadow: 0 6px 18px -10px var(--shd); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); }
      reporting-suite-stokke-app .ss-cb { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
      reporting-suite-stokke-app .ss-cb > span, reporting-suite-stokke-app .ss-ms > .l { font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); white-space: nowrap; }
      reporting-suite-stokke-app .ss-cb > span { display: inline-flex; align-items: center; gap: 5px; }
      reporting-suite-stokke-app .lowv, reporting-suite-stokke-app .lowv .ss-dlab, reporting-suite-stokke-app .ss-hcell .hv.lowv { color: var(--mut) !important; }
      reporting-suite-stokke-app .ss-lowv { display: inline-block; margin-left: 6px; padding: 1px 6px; border-radius: 99px; border: 1px solid var(--line); background: var(--soft); color: var(--mut); font-size: 10px; font-weight: 600; font-style: normal; letter-spacing: 0; text-transform: none; line-height: 1.4; vertical-align: middle; white-space: nowrap; cursor: help; }
      reporting-suite-stokke-app .ss-lowv:focus-visible { outline: 2px solid var(--ind); outline-offset: 2px; }
      reporting-suite-stokke-app .ss-lowv.ss-lowdot { width: 6px; height: 6px; padding: 0; margin-left: 4px; border: 0; border-radius: 50%; background: var(--mut); vertical-align: 2px; line-height: 0; }
      reporting-suite-stokke-app .ss-rowsel { display: flex; align-items: center; gap: 8px; margin-top: 8px; font-size: 12px; color: var(--mut); }
      reporting-suite-stokke-app .ss-cb select, reporting-suite-stokke-app .ss-sticky input[type=date] { font-size: 12.5px; padding: 4px 26px 4px 9px; border-radius: 10px; min-width: 0; }
      reporting-suite-stokke-app .ss-sticky input[type=date] { padding-right: 6px; }
      reporting-suite-stokke-app .ss-cwin { font-size: 12.5px; color: var(--ink2); white-space: nowrap; } reporting-suite-stokke-app .ss-cwin b { color: var(--ink); } reporting-suite-stokke-app .ss-cwin b.cmp { color: var(--mut); } reporting-suite-stokke-app .ss-cwin i { font-style: normal; color: var(--mut); }
      reporting-suite-stokke-app .ss-sticky .ss-cb select { width: auto; max-width: 150px; text-overflow: ellipsis; }
      reporting-suite-stokke-app .ss-sticky .ss-cb:last-of-type select { max-width: 160px; }
      reporting-suite-stokke-app .ss-sticky .ss-sp { flex: 1 1 0; min-width: 0; }
      @media (min-width: 1200px) { reporting-suite-stokke-app .ss-sticky { gap: 6px 12px; padding: 6px 12px; } reporting-suite-stokke-app .ss-sticky .ss-cb { gap: 5px; flex: 0 0 auto; } reporting-suite-stokke-app .ss-sticky .ss-cb > span { font-size: 9.5px; letter-spacing: .04em; } reporting-suite-stokke-app .ss-sticky .ss-cwin { font-size: 12px; } }
      reporting-suite-stokke-app .ss-segstrip .ss-preview { padding-bottom: 0; margin-left: auto; min-width: 0; }
      /* Campaign Deep Dive / Ask the data: second row of the sticky bar (Account, Campaign type, Campaign, pills). Wraps; never overflows. */
      reporting-suite-stokke-app .ss-srow2 { flex: 1 0 100%; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; padding-top: 6px; border-top: 1px solid var(--line); }
      reporting-suite-stokke-app .ss-srow2 .ss-cb select { width: auto; max-width: 260px; text-overflow: ellipsis; }
      reporting-suite-stokke-app .ss-srow2 .ss-xfbar { margin-left: auto; min-width: 0; }
      reporting-suite-stokke-app .ss-ms { display: flex; align-items: center; gap: 8px; min-width: 0; }
      reporting-suite-stokke-app .ss-hcell.na .hv { color: var(--mut); font-weight: 600; }
      reporting-suite-stokke-app .ss-hcell.na .hd, reporting-suite-stokke-app .ss-hcell.na .hs { visibility: hidden; }
      reporting-suite-stokke-app .ss-celldrill { scroll-margin-top: calc(var(--ss-stick-h, 56px) + 14px); }
      reporting-suite-stokke-app .ss-logo { display: inline-flex; flex: none; } reporting-suite-stokke-app .ss-logo-dark { display: none; }
      reporting-suite-stokke-app[data-theme="dark"] .ss-logo-light { display: none; } reporting-suite-stokke-app[data-theme="dark"] .ss-logo-dark { display: inline-flex; }
      reporting-suite-stokke-app .ss-theme { display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 99px; border: 1px solid var(--line); background: var(--card); color: var(--ink2); cursor: pointer; padding: 0; flex: none; }
      reporting-suite-stokke-app .ss-theme:hover { background: var(--hov); color: var(--ink); } reporting-suite-stokke-app .ss-theme:focus-visible { outline: 2px solid var(--ind); outline-offset: 2px; }
      /* ---- Theme: Yelp Paid Media AI App. Component rules copied from apps/yelp-reference (renderStyles), mapped onto
         the app classes; every colour is a BRAND token, so the dark theme follows. Yelp class in brackets. ---- */
      reporting-suite-stokke-app { background: var(--page-bg); background-attachment: fixed; line-height: 1.45; -webkit-font-smoothing: antialiased; }
      /* Fluid width (John 1): the full window up to 1920px, 32px side gutters */
      reporting-suite-stokke-app .ss-shell { max-width: 1920px; padding: 24px 32px 48px; gap: 16px; }
      /* Header [.yl-head .yl-brand .yl-title .yl-subtitle]: on the page, no card; a divider between the logo and the name */
      reporting-suite-stokke-app .ss-top { background: none; border: 0; border-radius: 0; box-shadow: none; padding: 0 0 2px; gap: 20px; }
      reporting-suite-stokke-app .ss-brand { gap: 18px; }
      reporting-suite-stokke-app .ss-brand > div { border-left: 1px solid var(--line); padding-left: 18px; min-width: 0; }
      reporting-suite-stokke-app .ss-brand h1 { font-size: 20px; font-weight: 700; letter-spacing: -.2px; }
      reporting-suite-stokke-app .ss-brand p { margin: 0; font-size: 13px; color: var(--mut); }
      reporting-suite-stokke-app .ss-live { background: none; border: 0; padding: 4px 0; font-size: 13px; color: var(--mut); }
      reporting-suite-stokke-app .ss-live i { background: var(--fresh); } reporting-suite-stokke-app .ss-live i.stale { background: var(--stale); }
      reporting-suite-stokke-app .ss-theme { width: 32px; height: 32px; border: 1px solid var(--line); background: var(--card); color: var(--mut); }
      reporting-suite-stokke-app .ss-theme:hover { border-color: var(--ink); background: var(--card); color: var(--ink); }
      /* Tabs [.yl-tabs]: soft rounded track; the active tab is white with a small shadow, not red */
      reporting-suite-stokke-app .ss-tabs { gap: 4px; padding: 4px; border-radius: 999px; background: var(--soft); border: 0; flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-tabs button { padding: 8px 18px; border-radius: 999px; font-size: 14px; font-weight: 600; color: var(--mut); }
      reporting-suite-stokke-app .ss-tabs button:hover { color: var(--ink); }
      /* Selected state (Group 3): a light orange pill, dark orange text and a 1px orange border; inactive = plain text */
      reporting-suite-stokke-app .ss-tabs button[aria-selected="true"], reporting-suite-stokke-app .ss-tabs button[aria-selected="true"]:hover { background: var(--pill-on-bg); color: var(--pill-on-ink); box-shadow: inset 0 0 0 1px var(--pill-on-line); }
      /* Cards [.yl-card]: 16px radius, 1px line, faint double shadow, 20px 22px padding, 16px gaps */
      reporting-suite-stokke-app .ss-tile, reporting-suite-stokke-app .ss-kpi { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); }
      reporting-suite-stokke-app .ss-tile { padding: 20px 22px; }
      reporting-suite-stokke-app .ss-kpi { padding: 20px 22px 0; gap: 4px; }
      reporting-suite-stokke-app .ss-kpi.ss-flat, reporting-suite-stokke-app .ss-kpi.ss-ph, reporting-suite-stokke-app .ss-score { padding-bottom: 20px; }
      reporting-suite-stokke-app .ss-mini { margin: 6px -22px 0; }
      reporting-suite-stokke-app .ss-grid, reporting-suite-stokke-app .ss-kgrid, reporting-suite-stokke-app .ss-cdgrid, reporting-suite-stokke-app .ss-xgrid, reporting-suite-stokke-app .ss-split2 { gap: 16px; }
      reporting-suite-stokke-app .ss-tile.ss-ph, reporting-suite-stokke-app .ss-kpi.ss-ph { background: var(--card); border-style: dashed; box-shadow: none; }
      /* Section and card headings [.yl-sec h2 / p, .yl-card-head h3 / p, .yl-note] */
      reporting-suite-stokke-app .ss-vhead h1 { font-size: 20px; font-weight: 700; letter-spacing: -.2px; }
      reporting-suite-stokke-app .ss-vhead p { color: var(--mut); font-size: 13px; }
      reporting-suite-stokke-app .ss-vhead p.ss-q { color: var(--q-ink); font-size: 15px; font-weight: 700; }
      reporting-suite-stokke-app .ss-sect h2, reporting-suite-stokke-app .ss-layer h2 { font-size: 18px; font-weight: 700; letter-spacing: -.2px; }
      reporting-suite-stokke-app .ss-layer p { font-size: 13px; color: var(--mut); }
      reporting-suite-stokke-app .ss-tt h3, reporting-suite-stokke-app .ss-cdhead h3 { font-size: 15px; font-weight: 700; letter-spacing: 0; }
      reporting-suite-stokke-app .ss-tt p { font-size: 12px; color: var(--mut); margin-top: 2px; }
      reporting-suite-stokke-app .ss-cap, reporting-suite-stokke-app .ss-needs, reporting-suite-stokke-app .ss-nospark { font-size: 12px; color: var(--faint); }
      /* Filter bar [.yl-filterbar]: translucent white with blur; labels in the Yelp small uppercase heading [.yl-info-h] */
      reporting-suite-stokke-app .ss-fbar { display: flex; flex-wrap: wrap; justify-content: flex-start; align-items: flex-end; gap: 10px; padding: 14px 22px; border-radius: var(--radius); background: var(--bar-bg); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border: 1px solid var(--line); box-shadow: var(--shadow); font-size: 14px; }
      reporting-suite-stokke-app .ss-sticky { background: var(--bar-bg); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); padding: 8px 16px; }
      reporting-suite-stokke-app .ss-pill .l, reporting-suite-stokke-app .ss-vcs > span, reporting-suite-stokke-app .ss-cb > span, reporting-suite-stokke-app .ss-ms > .l, reporting-suite-stokke-app .ss-lbl, reporting-suite-stokke-app .ss-preview .pl { font-size: 11px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; color: var(--faint); }
      /* Filter pills [.yl-f-btn]: white, 1px line, fully rounded; hover #CFCFCF; open = ink border; active filter tinted [.yl-f.on] */
      reporting-suite-stokke-app select, reporting-suite-stokke-app input[type=date], reporting-suite-stokke-app .ss-owner input[type=number] { font-size: 13px; font-weight: 600; color: var(--ink); background-color: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 7px 28px 7px 14px; transition: border-color .15s, background .15s; }
      reporting-suite-stokke-app input[type=date], reporting-suite-stokke-app .ss-owner input[type=number] { padding-right: 12px; }
      reporting-suite-stokke-app select:hover:not(:disabled), reporting-suite-stokke-app input[type=date]:hover { border-color: var(--line-hov); }
      reporting-suite-stokke-app select:focus, reporting-suite-stokke-app input[type=date]:focus { border-color: var(--ink); }
      reporting-suite-stokke-app .ss-cb select, reporting-suite-stokke-app .ss-sticky input[type=date], reporting-suite-stokke-app .ss-vcs select { font-size: 12.5px; padding: 5px 26px 5px 12px; border-radius: 999px; }
      reporting-suite-stokke-app .ss-sticky input[type=date] { padding-right: 8px; }
      reporting-suite-stokke-app .ss-pill.on select, reporting-suite-stokke-app .ss-vcs.on select, reporting-suite-stokke-app .ss-cb.on select { background-color: var(--red-bg); border-color: var(--red-line); color: var(--red-ink); }
      reporting-suite-stokke-app[data-theme="dark"] select, reporting-suite-stokke-app[data-theme="dark"] input[type=date] { color-scheme: dark; }
      /* Applied-filter chips [.yl-tag]: soft, fully rounded, 12px, name in sub 600, a white 20px remove circle */
      reporting-suite-stokke-app .ss-xfpill { gap: 6px; padding: 3px 4px 3px 12px; border-radius: 999px; background: var(--soft); border: 0; font-size: 12px; color: var(--ink); max-width: 100%; overflow-wrap: anywhere; }
      reporting-suite-stokke-app .ss-xfpill b { font-weight: 600; color: var(--mut); }
      reporting-suite-stokke-app .ss-xfpill button { border: 0; background: var(--card); width: 20px; height: 20px; border-radius: 50%; font-size: 10px; padding: 0; color: var(--ink); flex: none; }
      /* Segmented controls [.yl-seg]: soft track, 12px 600 buttons, the active one white with a small shadow */
      reporting-suite-stokke-app .ss-seg { gap: 4px; padding: 3px; border-radius: 999px; background: var(--soft); border: 0; }
      reporting-suite-stokke-app .ss-seg button { padding: 5px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; color: var(--mut); }
      reporting-suite-stokke-app .ss-seg button:hover:not(:disabled) { color: var(--ink); }
      reporting-suite-stokke-app .ss-seg button[aria-pressed="true"], reporting-suite-stokke-app .ss-seg button[aria-pressed="true"]:hover:not(:disabled) { background: var(--pill-on-bg); color: var(--pill-on-ink); box-shadow: inset 0 0 0 1px var(--pill-on-line); }
      /* Badges [.yl-chip]: fully rounded, 2px 10px, 12px 600; good / bad / warn tints; neutral and stable are the soft grey chip */
      reporting-suite-stokke-app .ss-sig, reporting-suite-stokke-app .ss-chip, reporting-suite-stokke-app .ss-pillbadge { display: inline-flex; align-items: center; align-self: flex-start; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; border: 0; background: var(--soft); color: var(--mut); }
      reporting-suite-stokke-app .ss-sig i { display: none; }
      reporting-suite-stokke-app .ss-sig.good, reporting-suite-stokke-app .ss-chip.good { background: var(--good-bg); color: var(--good); }
      reporting-suite-stokke-app .ss-sig.bad, reporting-suite-stokke-app .ss-chip.bad { background: var(--bad-bg); color: var(--bad); }
      reporting-suite-stokke-app .ss-sig.watch, reporting-suite-stokke-app .ss-chip.warn, reporting-suite-stokke-app .ss-pillbadge { background: var(--warn-bg); color: var(--amber); }
      reporting-suite-stokke-app .ss-sig.neutral, reporting-suite-stokke-app .ss-sig.stable { background: var(--neu-bg); color: var(--neu); }
      /* Change chips (Group 3): ▲/▼ values coloured by meaning; grey for spend, impressions, clicks and low volume */
      reporting-suite-stokke-app .ss-chg { display: inline-flex; align-items: center; padding: 1px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; line-height: 1.5; white-space: nowrap; font-style: normal; background: var(--neu-bg); color: var(--neu); font-variant-numeric: tabular-nums; }
      reporting-suite-stokke-app .ss-chg.good { background: var(--good-bg); color: var(--good); } reporting-suite-stokke-app .ss-chg.bad { background: var(--bad-bg); color: var(--bad); }
      reporting-suite-stokke-app .ss-kdl dd .ss-chg { font-size: 11.5px; }
      reporting-suite-stokke-app .ss-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
      /* Info button [.yl-info-btn]: white circle, 1px line, italic serif "i" */
      reporting-suite-stokke-app .ss-info { width: 22px; height: 22px; border: 1px solid var(--line); background: var(--card); color: var(--mut); font-size: 12px; font-weight: 700; font-style: italic; font-family: Georgia, serif; line-height: 20px; }
      reporting-suite-stokke-app .ss-info:hover, reporting-suite-stokke-app .ss-info:focus-visible { border-color: var(--ink); color: var(--ink); }
      /* Tooltips, menus and the modal [.yl-pop]: white popover, 1px line, 14px radius, 0 12px 32px shadow */
      reporting-suite-stokke-app .ss-tipfloat { background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 14px; box-shadow: var(--shadow-pop); padding: 10px 12px; font-size: 13px; }
      reporting-suite-stokke-app .ss-menu { border-radius: 14px; box-shadow: var(--shadow-pop); padding: 8px; }
      reporting-suite-stokke-app .ss-menu button { border-radius: 8px; } reporting-suite-stokke-app .ss-menu button:hover:not(:disabled) { background: var(--soft); }
      reporting-suite-stokke-app .ss-mbox { border-radius: var(--radius); box-shadow: var(--shadow-pop); }
      reporting-suite-stokke-app .ss-x { width: 28px; height: 28px; border: 0; background: var(--soft); color: var(--mut); font-size: 16px; }
      reporting-suite-stokke-app .ss-mctx span { background: var(--soft); color: var(--ink); } reporting-suite-stokke-app .ss-mctx span.click { background: var(--red-bg); color: var(--red-ink); }
      /* Buttons: primary [.yl-done] ink fill; secondary [.yl-btn] white with a line border; link [.yl-link] red-ink */
      reporting-suite-stokke-app .ss-btn { border: 1px solid var(--line); background: var(--card); color: var(--ink); border-radius: 999px; padding: 7px 16px; font-size: 13px; font-weight: 600; }
      reporting-suite-stokke-app .ss-btn:hover:not(:disabled) { border-color: var(--ink); }
      reporting-suite-stokke-app .ss-btn.primary { background: var(--ink); border-color: var(--ink); color: var(--card); }
      reporting-suite-stokke-app .ss-chip-btn { border: 1px solid var(--line); background: var(--card); color: var(--ink); border-radius: 16px; padding: 5px 12px; font-size: 13px; text-align: left; }
      reporting-suite-stokke-app .ss-chip-btn:hover { border-color: var(--ink); }
      reporting-suite-stokke-app .ss-link, reporting-suite-stokke-app .ss-preview b.hit { color: var(--red-ink); }
      reporting-suite-stokke-app .ss-sortb:hover, reporting-suite-stokke-app .ss-sortb i, reporting-suite-stokke-app th[aria-sort="ascending"] .ss-sortb, reporting-suite-stokke-app th[aria-sort="descending"] .ss-sortb { color: var(--accent-ink); }
      reporting-suite-stokke-app .ss-close { color: var(--mut); }
      reporting-suite-stokke-app .ss-unapplied { color: var(--red-ink); }
      reporting-suite-stokke-app .ss-xf input, reporting-suite-stokke-app input[type=checkbox] { accent-color: var(--accent-fill); }
      reporting-suite-stokke-app select:focus-visible, reporting-suite-stokke-app button:focus-visible, reporting-suite-stokke-app [tabindex]:focus-visible, reporting-suite-stokke-app input:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
      /* KPI text [.yl-kpi-label / -value / -chg] */
      reporting-suite-stokke-app .ss-kh h4 { font-size: 13px; font-weight: 600; color: var(--mut); }
      reporting-suite-stokke-app .ss-kv, reporting-suite-stokke-app .ss-score .ss-kv { font-size: 30px; font-weight: 700; letter-spacing: -.5px; line-height: 1.15; }
      reporting-suite-stokke-app .ss-kd { font-size: 13px; font-weight: 600; } reporting-suite-stokke-app .ss-kd .nc { color: var(--mut); font-weight: 400; }
      reporting-suite-stokke-app .ss-kc { font-size: 12px; color: var(--mut); }
      reporting-suite-stokke-app .ss-camphead span { font-size: 22px; font-weight: 700; } reporting-suite-stokke-app .ss-camphead b { font-size: 13px; color: var(--mut); }
      reporting-suite-stokke-app .ss-hcell .hv { font-weight: 700; }
      /* Status cards keep the Yelp good / warn / bad tints */
      reporting-suite-stokke-app .ss-stat.good { background: var(--good-bg); border-color: var(--line); } reporting-suite-stokke-app .ss-stat.warn { background: var(--warn-bg); border-color: var(--line); } reporting-suite-stokke-app .ss-stat.bad { background: var(--bad-bg); border-color: var(--line); }
      /* Main KPI card (Group 3): a white card with a thin orange top accent and the value in ink; status and change chips
         keep their own colours. No fill, no gradient. */
      reporting-suite-stokke-app .ss-kpi.ss-hero, reporting-suite-stokke-app .ss-kpi.ss-hero.ss-stat { background: var(--card); border: 1px solid var(--line); border-top: 3px solid var(--accent); color: var(--ink); box-shadow: var(--shadow); }
      reporting-suite-stokke-app .ss-kpi.ss-hero .ss-kv { color: var(--ink); }
      /* Progress bars [.yl-pace-track / -mark]: soft 8px track, solid 2px ink marker */
      reporting-suite-stokke-app .ss-bar-t { height: 8px; background: var(--soft); }
      reporting-suite-stokke-app .ss-bar-m { border-left-style: solid; top: -5px; bottom: -5px; }
      reporting-suite-stokke-app .ss-bar-l i { border-left-style: solid; }
      /* Share bars [.yl-share-track]: 6px soft track, accent fill; comparison bars in the comparison grey */
      reporting-suite-stokke-app .cell { height: 6px; border-radius: 999px; background: var(--soft); } reporting-suite-stokke-app .cell b { background: var(--c-bar); border-radius: 999px; }
      reporting-suite-stokke-app .ss-dcur { background: var(--c-bar); } reporting-suite-stokke-app .ss-dcmp { background: var(--sky); }
      reporting-suite-stokke-app .ss-lg i.c1 { background: var(--c-bar); } reporting-suite-stokke-app .ss-lg i.c3 { background: var(--c-primary); } reporting-suite-stokke-app .ss-hexleg i { box-shadow: inset 0 0 0 1.5px var(--ind); }
      /* Selects size to the selected text (min 180px, max 360px); the full option name is in the title tooltip */
      reporting-suite-stokke-app .ss-fbar select, reporting-suite-stokke-app .ss-sticky select, reporting-suite-stokke-app .ss-srow2 select, reporting-suite-stokke-app .ss-segstrip select { field-sizing: content; width: auto; min-width: 180px; max-width: 360px; text-overflow: ellipsis; }
      reporting-suite-stokke-app .ss-pill.wide select, reporting-suite-stokke-app .ss-sticky .ss-cb select, reporting-suite-stokke-app .ss-sticky .ss-cb:last-of-type select, reporting-suite-stokke-app .ss-srow2 .ss-cb select { max-width: 360px; }
      reporting-suite-stokke-app .ss-sticky { flex-wrap: wrap; }
      @media (max-width: 560px) { reporting-suite-stokke-app .ss-fbar select, reporting-suite-stokke-app .ss-sticky select, reporting-suite-stokke-app .ss-srow2 select, reporting-suite-stokke-app .ss-segstrip select { min-width: 0; max-width: 100%; } }
      /* Tables [.yl-table]: header 12px 600 sub on the card, no fill; 1px line rows; hover soft; selected red-bg; total row ink rule */
      reporting-suite-stokke-app table { font-size: 13px; }
      reporting-suite-stokke-app th { background: var(--card); font-size: 12px; font-weight: 600; letter-spacing: 0; text-transform: none; color: var(--mut); padding: 10px 12px; border-bottom: 1px solid var(--line); }
      reporting-suite-stokke-app td { padding: 12px; border-top: 1px solid var(--line); }
      reporting-suite-stokke-app thead + tbody tr:first-child td { border-top: 0; }
      reporting-suite-stokke-app tr.hit:hover td, reporting-suite-stokke-app .ss-tw tr.hit:hover td:first-child { background: var(--soft); }
      reporting-suite-stokke-app tr.sel td, reporting-suite-stokke-app .ss-tw tr.sel td:first-child { background: var(--red-bg); } reporting-suite-stokke-app tr.sel td.name { color: var(--red-ink); }
      reporting-suite-stokke-app .ss-tw table th:first-child { background: var(--card); }
      reporting-suite-stokke-app .ss-celldrill tfoot td, reporting-suite-stokke-app tr.total td { border-top: 1px solid var(--ink); font-weight: 700; }
      reporting-suite-stokke-app .ss-def th { background: none; }
      /* Strategic heat cells and the metric detail [.yl-drill]: hover line, selected = accent ring, the detail card has a 3px accent top rule */
      reporting-suite-stokke-app .ss-hcell { border-radius: 12px; }
      reporting-suite-stokke-app .ss-hcell:hover, reporting-suite-stokke-app .ss-kpi.ss-kpick:hover { box-shadow: 0 0 0 1px var(--line-hov); }
      reporting-suite-stokke-app .ss-hcell.sel, reporting-suite-stokke-app .ss-kpi.ss-kpick.sel { box-shadow: 0 0 0 2px var(--red); }
      /* Strategic cells (Group 3): white card; wrong way = 1px red border, right way = 1px green border, the change as a chip */
      reporting-suite-stokke-app .ss-hcell.good, reporting-suite-stokke-app .ss-hcell.bad { background: var(--card); }
      reporting-suite-stokke-app .ss-hcell.good { border-color: var(--good); } reporting-suite-stokke-app .ss-hcell.bad { border-color: var(--bad); }
      reporting-suite-stokke-app .ss-hcell .hd { margin-top: 1px; }
      reporting-suite-stokke-app .ss-celldrill { border-color: var(--line); border-top: 3px solid var(--red); }
      reporting-suite-stokke-app .ss-svg .b-cur.sel { stroke: var(--ink); }
      /* Lines over bars: the same width and round points as the Overview line charts */
      reporting-suite-stokke-app .ss-svg .l-cur { stroke-width: 2.2; stroke-linecap: round; }
      reporting-suite-stokke-app .ss-svg .l-cur.alt { stroke: var(--l-alt); }
      reporting-suite-stokke-app .ss-svg .l-cmp { stroke: var(--l-cmp-ink); }
      reporting-suite-stokke-app .ss-svg .l-pt { fill: var(--teal); pointer-events: none; } reporting-suite-stokke-app .ss-svg .l-pt.cmp { fill: var(--l-cmp-ink); } reporting-suite-stokke-app .ss-svg .l-pt.alt { fill: var(--l-alt); }
      reporting-suite-stokke-app .ss-lg i.c4 { background: none; height: 0; border-top: 2px dashed var(--l-cmp-ink); vertical-align: 3px; } reporting-suite-stokke-app .ss-lg i.c5 { background: var(--l-alt); height: 3px; vertical-align: 3px; }
      reporting-suite-stokke-app .ss-preview code { background: var(--card); border-color: var(--line); border-radius: 6px; }
      /* Empty / loading / error [.yl-empty, .yl-error] */
      reporting-suite-stokke-app .ss-empty, reporting-suite-stokke-app .ss-sk { background: var(--soft); border-radius: 12px; color: var(--mut); padding: 28px; }
      reporting-suite-stokke-app .ss-empty[role="alert"] { background: var(--bad-bg); color: var(--bad); } reporting-suite-stokke-app .ss-empty[role="alert"] b { color: var(--bad); }
      reporting-suite-stokke-app .ss-skel { background: var(--soft); border-radius: 12px; }
      reporting-suite-stokke-app .ss-foot details[open] { background: var(--card); border-radius: var(--radius); box-shadow: var(--shadow); }
      reporting-suite-stokke-app .ss-foot code { background: var(--soft); }
      /* Ask the data [.yl-chat-*, .yl-msg]: white log with 10px radius; user bubble ink with white text; agent soft; error #FBDADA;
         send button in the accent with white text */
      reporting-suite-stokke-app .ss-chat-log { background: var(--card); border: 1px solid var(--line); border-radius: 10px; }
      reporting-suite-stokke-app .ss-chat-bar code { background: var(--card); border-color: var(--line); }
      reporting-suite-stokke-app .ss-chat-input textarea { border: 1px solid var(--line); border-radius: 10px; }
      reporting-suite-stokke-app .ss-chat-input button { background: var(--accent-fill); color: var(--accent-on); border-radius: 10px; padding: 0 18px; }
      reporting-suite-stokke-app .ss-msg > div { border-radius: 12px; padding: 10px 14px; line-height: 1.45; }
      reporting-suite-stokke-app .ss-msg.user > div { background: var(--ink); color: var(--card); white-space: pre-wrap; }
      reporting-suite-stokke-app .ss-msg.agent > div { background: var(--soft); }
      reporting-suite-stokke-app .ss-msg.error > div { background: var(--err-bg); color: var(--err-ink); }
      reporting-suite-stokke-app .ss-md th, reporting-suite-stokke-app .ss-md td, reporting-suite-stokke-app .ss-table-wrap th, reporting-suite-stokke-app .ss-table-wrap td { border: 0; border-bottom: 1px solid var(--line); padding: 4px 8px; }
      /* ---- Campaign multi-select (Campaign Deep Dive / Ask the data): existing theme tokens only ---- */
      reporting-suite-stokke-app .ss-mcs { position: relative; }
      reporting-suite-stokke-app .ss-mcs-btn { font: inherit; font-size: 12.5px; font-weight: 600; color: var(--ink); background: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 5px 26px 5px 12px; min-width: 180px; max-width: 360px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; cursor: pointer; position: relative; }
      reporting-suite-stokke-app .ss-mcs-btn::after { content: ''; position: absolute; right: 11px; top: 50%; width: 6px; height: 6px; margin-top: -5px; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor; transform: rotate(45deg); opacity: .7; }
      reporting-suite-stokke-app .ss-mcs-btn:hover { border-color: var(--line-hov); }
      reporting-suite-stokke-app .ss-mcs.on .ss-mcs-btn { background-color: var(--red-bg); border-color: var(--red-line); color: var(--red-ink); }
      reporting-suite-stokke-app .ss-mcs-pop { position: absolute; top: calc(100% + 6px); left: 0; z-index: 40; width: min(440px, calc(100vw - 32px)); display: flex; flex-direction: column; gap: 8px; padding: 12px; background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow-pop); text-transform: none; letter-spacing: normal; font-weight: 400; }
      reporting-suite-stokke-app .ss-mcs-q { font: inherit; font-size: 13px; color: var(--ink); background: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 7px 12px; width: 100%; box-sizing: border-box; }
      reporting-suite-stokke-app .ss-mcs-acts { display: flex; gap: 16px; }
      reporting-suite-stokke-app .ss-mcs-acts .ss-link { margin-top: 0; font-size: 12.5px; }
      reporting-suite-stokke-app .ss-mcs-acts .ss-link:disabled { opacity: .45; cursor: not-allowed; text-decoration: none; }
      reporting-suite-stokke-app .ss-mcs-note { margin: 0; font-size: 12px; color: var(--mut); }
      reporting-suite-stokke-app .ss-mcs-list { list-style: none; margin: 0; padding: 0; max-height: 280px; overflow: auto; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
      reporting-suite-stokke-app .ss-mcs-list li label { display: flex; align-items: center; gap: 8px; padding: 5px 4px; font-size: 13px; cursor: pointer; }
      reporting-suite-stokke-app .ss-mcs-list li label:hover { background: var(--soft); }
      reporting-suite-stokke-app .ss-mcs-list li label span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      reporting-suite-stokke-app .ss-mcs-list input { accent-color: var(--ink); flex: 0 0 auto; }
      reporting-suite-stokke-app .ss-mcs-pop.r { left: auto; right: 0; }
      /* Conversion picker (Reid 2026-12-01): the Campaign picker panel, narrower; a short list, so no truncation notes */
      reporting-suite-stokke-app .ss-cpk .ss-mcs-btn { min-width: 150px; }
      reporting-suite-stokke-app .ss-cpk .ss-mcs-pop { width: min(320px, calc(100vw - 32px)); }
      reporting-suite-stokke-app .ss-cpk-n { margin-left: auto; padding-left: 10px; font-style: normal; font-size: 11.5px; color: var(--mut); font-variant-numeric: tabular-nums; }
      reporting-suite-stokke-app .ss-cpk-need { color: var(--red-ink); font-weight: 600; }
      /* Chart Builder (2026-12-03): settings tile, filter chips and popover, chart area */
      reporting-suite-stokke-app .ss-cbx { gap: 12px; overflow: visible; position: relative; z-index: 10; }
      reporting-suite-stokke-app .ss-cbxrow { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; min-width: 0; }
      reporting-suite-stokke-app .ss-cbx > .ss-cbxrow + .ss-cbxrow { padding-top: 12px; border-top: 1px solid var(--line); }
      reporting-suite-stokke-app .ss-cbx .ss-pg { max-width: 100%; min-width: 0; }
      reporting-suite-stokke-app .ss-cbxfixed { font-size: 12.5px; padding: 5px 12px; border-radius: 999px; border: 1px dashed var(--line-hov); color: var(--mut); white-space: nowrap; }
      reporting-suite-stokke-app .ss-cbxdates { display: inline-flex; gap: 6px; align-items: center; flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-cbx input[type=date] { font: inherit; font-size: 12.5px; padding: 4px 8px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink); }
      reporting-suite-stokke-app .ss-cbxf { position: relative; flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-cbxchips { display: inline-flex; flex-wrap: wrap; gap: 6px; align-items: center; min-width: 0; }
      reporting-suite-stokke-app .ss-cbxchip { display: inline-flex; align-items: center; border: 1px solid var(--line); border-radius: 999px; background: var(--card); font-size: 12.5px; max-width: 300px; min-width: 0; }
      reporting-suite-stokke-app .ss-cbxchip.open { border-color: var(--pill-on-line); background: var(--pill-on-bg); }
      reporting-suite-stokke-app .ss-cbxchip > button { border: 0; background: none; color: var(--ink); font: inherit; cursor: pointer; padding: 4px 4px 4px 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; text-transform: none; letter-spacing: normal; }
      reporting-suite-stokke-app .ss-cbxchip > button.x { padding: 4px 10px 4px 4px; color: var(--mut); flex: 0 0 auto; }
      reporting-suite-stokke-app .ss-cbxadd { border: 1px dashed var(--line-hov); background: none; border-radius: 999px; padding: 4px 11px; font: inherit; font-size: 12.5px; color: var(--ink); cursor: pointer; text-transform: none; letter-spacing: normal; }
      reporting-suite-stokke-app .ss-cbxadd:disabled { opacity: .45; cursor: not-allowed; }
      reporting-suite-stokke-app .ss-cbxpop { width: min(460px, calc(100vw - 32px)); z-index: 45; }
      reporting-suite-stokke-app .ss-cbxpop > .ss-cbxrow { gap: 8px 12px; }
      reporting-suite-stokke-app .ss-cbxnotes { display: flex; flex-direction: column; gap: 4px; font-size: 12.5px; color: var(--mut); }
      reporting-suite-stokke-app .ss-cbxnotes p { margin: 0; } reporting-suite-stokke-app .ss-cbxnotes p.warn { color: var(--amber); }
      reporting-suite-stokke-app .ss-cbxcanvas { position: relative; min-height: 200px; }
      reporting-suite-stokke-app .ss-cbxtools { position: relative; z-index: 20; display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px; overflow: visible; }
      reporting-suite-stokke-app .ss-cbxtrow { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; }
      reporting-suite-stokke-app .ss-cbxtl { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; min-width: 0; }
      reporting-suite-stokke-app .ss-cbxtl > .ss-btn { padding: 6px 14px; font-size: 12.5px; }
      reporting-suite-stokke-app .ss-cbxtnote { font-size: 12.5px; color: var(--mut); }
      reporting-suite-stokke-app .ss-cbxv { margin-left: auto; }
      reporting-suite-stokke-app .ss-cbxhead { display: flex; align-items: baseline; gap: 12px; }
      reporting-suite-stokke-app .ss-cbxhead h3 { margin: 0; font-size: 13px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--mut); }
      reporting-suite-stokke-app .ss-cbxhead .ss-link { margin: 0 0 0 auto; font-size: 12.5px; }
      reporting-suite-stokke-app .ss-cbxlay { display: flex; flex-direction: column; gap: 14px; }
      reporting-suite-stokke-app .ss-cbxcol { min-width: 0; }
      reporting-suite-stokke-app .ss-cbxcol + .ss-cbxcol .ss-cbx { z-index: 9; }
      /* Side by side: two columns; a subgrid lines the two charts up even when their settings cards differ in height. */
      reporting-suite-stokke-app .ss-cbxlay.side { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: auto auto; column-gap: 14px; row-gap: 14px; }
      reporting-suite-stokke-app .ss-cbxlay.side > .ss-cbxcol { display: grid; grid-row: span 2; grid-template-rows: subgrid; row-gap: 14px; }
      reporting-suite-stokke-app .ss-cbxlay.side > .ss-cbxcol > .ss-grid { display: contents; }
      reporting-suite-stokke-app .ss-cbxlay.side .ss-cbx .ss-pg .ss-seg { flex-wrap: wrap; }
      @media (max-width: 1100px) { reporting-suite-stokke-app .ss-cbxlay.side { display: flex; flex-direction: column; } reporting-suite-stokke-app .ss-cbxlay.side > .ss-cbxcol { display: block; } reporting-suite-stokke-app .ss-cbxlay.side > .ss-cbxcol > .ss-grid { display: grid; } }
      reporting-suite-stokke-app .ss-cbxv { display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: 8px; max-width: 100%; }
      reporting-suite-stokke-app .ss-cbxv .ss-btn, reporting-suite-stokke-app .ss-cbxvbar .ss-btn { padding: 6px 14px; font-size: 12.5px; }
      reporting-suite-stokke-app .ss-cbxvwrap { position: relative; display: inline-flex; }
      reporting-suite-stokke-app .ss-cbxvbtn { min-width: 150px; font-size: 12.5px; padding: 6px 30px 6px 14px; }
      reporting-suite-stokke-app .ss-cbxvcur { display: inline-flex; align-items: center; gap: 6px; min-width: 0; max-width: 320px; font-size: 13px; }
      reporting-suite-stokke-app .ss-cbxvcur small { font-size: 11px; color: var(--mut); text-transform: uppercase; letter-spacing: .06em; font-weight: 700; }
      reporting-suite-stokke-app .ss-cbxvcur b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
      reporting-suite-stokke-app .ss-cbxvdot { flex: 0 0 auto; width: 8px; height: 8px; border-radius: 50%; background: var(--amber); }
      reporting-suite-stokke-app .ss-cbxvpop { left: auto; right: 0; width: min(360px, calc(100vw - 32px)); z-index: 46; }
      reporting-suite-stokke-app .ss-cbxvlist { list-style: none; margin: 0; padding: 0; max-height: 300px; overflow: auto; }
      reporting-suite-stokke-app .ss-cbxvlist button { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; width: 100%; text-align: left; border: 0; background: none; color: var(--ink); font: inherit; font-size: 13px; padding: 7px 10px; border-radius: 8px; cursor: pointer; text-transform: none; letter-spacing: normal; }
      reporting-suite-stokke-app .ss-cbxvlist button span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      reporting-suite-stokke-app .ss-cbxvlist button:hover:not(:disabled) { background: var(--soft); }
      reporting-suite-stokke-app .ss-cbxvlist button.on { color: var(--accent-ink); font-weight: 600; }
      reporting-suite-stokke-app .ss-cbxvlist small { font-size: 11px; color: var(--mut); font-weight: 400; }
      reporting-suite-stokke-app .ss-cbxvmenu { position: absolute; top: calc(100% + 6px); right: 0; z-index: 46; min-width: 140px; padding: 6px; background: var(--card); border: 1px solid var(--line); border-radius: 12px; box-shadow: var(--shadow-pop); display: flex; flex-direction: column; }
      reporting-suite-stokke-app .ss-cbxvmenu button { border: 0; background: none; text-align: left; font: inherit; font-size: 13px; color: var(--ink); padding: 7px 10px; border-radius: 8px; cursor: pointer; text-transform: none; letter-spacing: normal; }
      reporting-suite-stokke-app .ss-cbxvmenu button:hover { background: var(--soft); }
      reporting-suite-stokke-app .ss-cbxvmenu button.bad, reporting-suite-stokke-app .ss-cbxverr { color: var(--bad); }
      reporting-suite-stokke-app .ss-cbxvbar { display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: 8px 10px; max-width: 100%; font-size: 12.5px; }
      reporting-suite-stokke-app .ss-cbxvform { display: inline-flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--mut); }
      reporting-suite-stokke-app .ss-cbxvname { font: inherit; font-size: 13px; color: var(--ink); background: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 6px 12px; width: 260px; max-width: 60vw; box-sizing: border-box; }
      reporting-suite-stokke-app .ss-cbxvmsg { color: var(--ink); }
      reporting-suite-stokke-app .ss-cbxvbar .ss-btn.ss-cbxvdel { background: var(--bad); border-color: transparent; color: var(--card); }
      reporting-suite-stokke-app .ss-cbxverr, reporting-suite-stokke-app .ss-cbxvinfo { flex-basis: 100%; margin: 0; text-align: right; font-size: 12.5px; }
      reporting-suite-stokke-app .ss-cbxvinfo { color: var(--mut); }
      reporting-suite-stokke-app .ss-cbxchart { position: relative; height: 440px; min-width: 0; }
      reporting-suite-stokke-app .ss-cbxchart > app-chart { position: absolute; inset: 0; }
      reporting-suite-stokke-app .ss-tw.ss-cbxtw { max-height: 520px; }
      reporting-suite-stokke-app .ss-cbxtw td.ss-cbxpart { color: var(--mut); font-style: italic; }
      reporting-suite-stokke-app .ss-cbxkpi { max-width: 380px; padding-bottom: 16px; box-shadow: none; }
      @media (max-width: 900px) { reporting-suite-stokke-app .ss-cbxchart { height: 340px; } reporting-suite-stokke-app .ss-cbx .ss-pg .ss-seg { flex-wrap: wrap; } }
      reporting-suite-stokke-app .ss-mcs-grp { padding: 8px 4px 4px; font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); }
      /* ---- Keyword search (Keyword performance, Keyword view): existing theme tokens only ---- */
      reporting-suite-stokke-app .ss-kwq { position: relative; display: inline-flex; align-items: center; min-width: 0; }
      reporting-suite-stokke-app .ss-kwq input { font: inherit; font-size: 12.5px; font-weight: 600; color: var(--ink); background: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 5px 28px 5px 12px; width: 230px; max-width: 100%; box-sizing: border-box; }
      reporting-suite-stokke-app .ss-kwq input::placeholder { color: var(--mut); font-weight: 400; }
      reporting-suite-stokke-app .ss-kwq input:hover { border-color: var(--line-hov); }
      reporting-suite-stokke-app .ss-kwq button { position: absolute; right: 6px; border: 0; background: none; color: var(--mut); font-size: 15px; line-height: 1; padding: 2px 4px; cursor: pointer; }
      reporting-suite-stokke-app .ss-kwq button:hover { color: var(--ink); }
      reporting-suite-stokke-app .ss-mcs-none { padding: 8px 4px; font-size: 13px; color: var(--mut); }
      reporting-suite-stokke-app .ss-mcs-foot { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--mut); }
      reporting-suite-stokke-app .ss-mcs-foot .ss-sp { flex: 1 1 0; }
      /* ---- Dropdown (Group 3, John 9): every select, the Campaign picker's look; a solid panel, never translucent ---- */
      reporting-suite-stokke-app .ss-fbar { position: relative; z-index: 30; }
      reporting-suite-stokke-app .ss-dd { position: relative; display: inline-block; min-width: 0; max-width: 100%; }
      reporting-suite-stokke-app .ss-dd-btn { font: inherit; font-size: 13px; font-weight: 600; color: var(--ink); background: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 7px 30px 7px 14px; min-width: 130px; max-width: 360px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; cursor: pointer; position: relative; line-height: 1.35; transition: border-color .15s; }
      reporting-suite-stokke-app .ss-dd-btn::after { content: ''; position: absolute; right: 12px; top: 50%; width: 6px; height: 6px; margin-top: -5px; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor; transform: rotate(45deg); opacity: .7; }
      reporting-suite-stokke-app .ss-dd-btn:hover:not(:disabled) { border-color: var(--line-hov); }
      reporting-suite-stokke-app .ss-dd.open .ss-dd-btn { border-color: var(--ink); }
      reporting-suite-stokke-app .ss-dd-btn:disabled { cursor: not-allowed; opacity: .6; }
      reporting-suite-stokke-app .ss-fbar .ss-dd-btn, reporting-suite-stokke-app .ss-sticky .ss-dd-btn, reporting-suite-stokke-app .ss-srow2 .ss-dd-btn, reporting-suite-stokke-app .ss-segstrip .ss-dd-btn { min-width: 180px; }
      reporting-suite-stokke-app .ss-cb .ss-dd-btn, reporting-suite-stokke-app .ss-vcs .ss-dd-btn { font-size: 12.5px; padding: 5px 28px 5px 12px; }
      reporting-suite-stokke-app .ss-vcs .ss-dd-btn { min-width: 120px; }
      reporting-suite-stokke-app .ss-pill.on .ss-dd-btn, reporting-suite-stokke-app .ss-vcs.on .ss-dd-btn, reporting-suite-stokke-app .ss-cb.on .ss-dd-btn { background-color: var(--red-bg); border-color: var(--red-line); color: var(--red-ink); }
      reporting-suite-stokke-app .ss-dd-pop { display: none; position: absolute; top: calc(100% + 6px); left: 0; z-index: 70; min-width: 100%; width: max-content; max-width: min(380px, calc(100vw - 32px)); max-height: 320px; overflow: auto; margin: 0; padding: 6px; list-style: none; background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 14px; box-shadow: var(--shadow-pop); font-size: 13px; font-weight: 400; letter-spacing: normal; text-transform: none; text-align: left; outline: none; }
      reporting-suite-stokke-app .ss-dd.open .ss-dd-pop { display: block; }
      reporting-suite-stokke-app .ss-dd-pop.r { left: auto; right: 0; }
      reporting-suite-stokke-app .ss-dd-pop.up { top: auto; bottom: calc(100% + 6px); }
      reporting-suite-stokke-app .ss-dd-pop li { position: relative; padding: 7px 30px 7px 10px; border-radius: 8px; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.35; }
      reporting-suite-stokke-app .ss-dd-pop li.act { background: var(--soft); }
      reporting-suite-stokke-app .ss-dd-pop li[aria-selected="true"] { color: var(--accent-ink); font-weight: 600; }
      reporting-suite-stokke-app .ss-dd-pop li[aria-selected="true"]::after { content: ''; position: absolute; right: 12px; top: 50%; width: 4px; height: 8px; margin-top: -6px; border-right: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: rotate(45deg); }
      reporting-suite-stokke-app .ss-dd-pop li[aria-disabled="true"] { color: var(--faint); cursor: not-allowed; }
      reporting-suite-stokke-app[data-theme="dark"] .ss-dd-pop li.act { background: var(--hov2); }
      @media (max-width: 560px) { reporting-suite-stokke-app .ss-fbar .ss-dd-btn, reporting-suite-stokke-app .ss-sticky .ss-dd-btn, reporting-suite-stokke-app .ss-srow2 .ss-dd-btn, reporting-suite-stokke-app .ss-segstrip .ss-dd-btn { min-width: 0; max-width: 100%; } }
      /* Grey text directly on the page background (header subtitle, data-through, section intros, layer intros, footnotes) */
      reporting-suite-stokke-app .ss-top .ss-brand p, reporting-suite-stokke-app .ss-top .ss-live, reporting-suite-stokke-app .ss-vhead p:not(.ss-q), reporting-suite-stokke-app .ss-layer p,
      reporting-suite-stokke-app main > .ss-cap, reporting-suite-stokke-app .ss-grid > .ss-cap, reporting-suite-stokke-app .ss-foot, reporting-suite-stokke-app .ss-foot summary { color: var(--page-mut); }
      /* ---- Group 4 ---- */
      /* Chart tooltips: multi-line floating tip, hover / focus targets, the vertical guide on line charts */
      reporting-suite-stokke-app .ss-tipfloat { white-space: pre-line; }
      reporting-suite-stokke-app .ss-svg .ss-hit, reporting-suite-stokke-app .hs .ss-hit { cursor: pointer; outline: none; }
      reporting-suite-stokke-app .ss-svg .ss-hit:focus-visible { stroke: var(--ink); stroke-width: 1; stroke-dasharray: 2 2; }
      reporting-suite-stokke-app .ss-tipfloat .ss-chg { padding: 0 7px; font-size: 11.5px; vertical-align: 1px; }
      reporting-suite-stokke-app .ss-svg [data-tip]:not(.ss-hit):focus-visible { outline: 2px solid var(--ink); outline-offset: 1px; }
      reporting-suite-stokke-app th .ss-info { margin-left: 4px; vertical-align: middle; width: 18px; height: 18px; line-height: 16px; font-size: 11px; }
      /* Name columns take the remaining width and cut with an ellipsis; the full name is in the floating tip */
      reporting-suite-stokke-app .ss-tw td.name, reporting-suite-stokke-app .ss-tile.c6 .ss-tw td.name { max-width: var(--nw, 320px); width: auto; }
      reporting-suite-stokke-app .ss-tw th.namecol { min-width: 160px; }
      reporting-suite-stokke-app td.ex { max-width: 220px; overflow: hidden; text-overflow: ellipsis; }
      reporting-suite-stokke-app .ss-hname .t:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; border-radius: 4px; }
      /* Column resize handle on the right edge of a header */
      reporting-suite-stokke-app .ss-colrs { position: absolute; top: 0; right: 0; width: 8px; height: 100%; cursor: col-resize; z-index: 2; touch-action: none; }
      reporting-suite-stokke-app .ss-colrs::after { content: ''; position: absolute; top: 28%; bottom: 28%; right: 3px; width: 1px; background: var(--line); }
      reporting-suite-stokke-app th:hover .ss-colrs::after, reporting-suite-stokke-app .ss-colrs:focus-visible::after { background: var(--accent); width: 2px; }
      reporting-suite-stokke-app .ss-colrs:focus-visible { outline: none; }
      /* Date and Compare pill groups in the sticky bar */
      reporting-suite-stokke-app .ss-pg .ss-seg { flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-pg .ss-seg button { padding: 4px 10px; white-space: nowrap; }
      /* Sticky header (Reid 2026-12-01): period, conversion and the segment / campaign filters in one sticky container.
         Above the tiles (their updating overlay is 4-5, table headers 1-3); its open dropdowns stay inside it, above content. */
      reporting-suite-stokke-app .ss-sticky { z-index: 60; }
      @media (max-width: 1100px) {
        reporting-suite-stokke-app .ss-segstrip .ss-preview { display: none; }
        /* Pill groups stay on one line and scroll sideways instead of wrapping (they open no menu, so nothing is clipped) */
        reporting-suite-stokke-app .ss-sticky .ss-pg, reporting-suite-stokke-app .ss-sticky .ss-ms { max-width: 100%; min-width: 0; }
        reporting-suite-stokke-app .ss-sticky .ss-pg .ss-seg, reporting-suite-stokke-app .ss-sticky .ss-ms .ss-seg { flex-wrap: nowrap; overflow-x: auto; min-width: 0; max-width: 100%; scrollbar-width: thin; }
        reporting-suite-stokke-app .ss-sticky { gap: 5px 12px; padding: 6px 10px; top: 4px; }
        reporting-suite-stokke-app .ss-sticky .ss-srow2 { gap: 5px 12px; padding-top: 5px; }
      }
      @media (max-width: 900px) {
        reporting-suite-stokke-app .ss-sticky { top: 0; gap: 4px 10px; padding: 5px 8px; }
        reporting-suite-stokke-app .ss-sticky .ss-srow2 { gap: 4px 10px; padding-top: 4px; }
        reporting-suite-stokke-app .ss-sticky .ss-cb > span, reporting-suite-stokke-app .ss-sticky .ss-ms > .l { font-size: 9.5px; letter-spacing: .03em; }
        reporting-suite-stokke-app .ss-sticky .ss-seg button { padding: 3px 9px; font-size: 11.5px; }
        reporting-suite-stokke-app .ss-sticky .ss-dd-btn, reporting-suite-stokke-app .ss-sticky .ss-mcs-btn { min-width: 120px; padding-top: 3px; padding-bottom: 3px; }
        reporting-suite-stokke-app .ss-sticky .ss-cwin { font-size: 11.5px; white-space: normal; }
      }
      /* Per-tile loading: the last data stays, dimmed, with a spinner, until the new data arrives (John 32) */
      reporting-suite-stokke-app .ss-upd { position: relative; }
      reporting-suite-stokke-app .ss-upd::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: color-mix(in srgb, var(--card) 55%, transparent); pointer-events: none; z-index: 4; }
      reporting-suite-stokke-app .ss-upd::before { content: ''; position: absolute; top: 14px; right: 14px; width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--line); border-top-color: var(--accent); animation: ss-spin .8s linear infinite; z-index: 5; }
      @keyframes ss-spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { reporting-suite-stokke-app .ss-upd::before, reporting-suite-stokke-app .ss-kwbusy i { animation-duration: 2.4s; } }
      /* Keyword search: "Searching…" inside the box, "Filters this table" next to it */
      reporting-suite-stokke-app .ss-kwwrap { display: inline-flex; align-items: center; gap: 8px; min-width: 0; flex-wrap: wrap; }
      reporting-suite-stokke-app .ss-kwnote { font-size: 12px; color: var(--mut); white-space: nowrap; }
      reporting-suite-stokke-app .ss-kwq.busy input { padding-right: 98px; }
      reporting-suite-stokke-app .ss-kwbusy { position: absolute; right: 10px; display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--mut); pointer-events: none; }
      reporting-suite-stokke-app .ss-kwq.busy button { display: none; }
      reporting-suite-stokke-app .ss-kwbusy i { width: 11px; height: 11px; border-radius: 50%; border: 2px solid var(--line); border-top-color: var(--accent); animation: ss-spin .8s linear infinite; }
      @media (max-width: 720px) {
        reporting-suite-stokke-app .ss-shell { padding: 16px 16px 32px; }
        reporting-suite-stokke-app .ss-brand > div { display: none; }
      }
      @media (max-width: 800px) { reporting-suite-stokke-app .ss-tabs button { flex: 1; padding: 8px 6px; font-size: 12px; } }
      ${loaderCss('reporting-suite-stokke-app')}
    </style>`;
  }


  // ---------- Loading state (see LD_LINES): boot screen, and the status card + skeletons of a data tab with no data yet.
  renderBoot(name) {
    return html`<div class="ss-boot" role="status" aria-live="polite">
      <span class="ss-boot-mark" aria-hidden="true" .innerHTML=${DEPT_MARK}></span>
      <h2>Loading <span>beautiful insights</span><br>for you</h2>
      <p class="ss-ldline" .textContent=${LD_LINES[0]}></p>
      <div class="ss-boot-dots" aria-hidden="true"><i></i><i></i><i></i></div>
      <small>${name} · this can take a few seconds, please be patient</small>
    </div>`;
  }

  renderLoader(t) {
    const sk = (LD_LAYOUT[t] || []).map(c => (c === 'k'
      ? html`<div class="ss-ldk"><div class="ss-ldsk"></div><div class="ss-ldsk"></div><div class="ss-ldsk"></div><div class="ss-ldsk"></div></div>`
      : html`<div class="ss-ldsk ${c}"></div>`));
    return html`<section class="ss-ldview" aria-busy="true">
      <div class="ss-ld" role="status" aria-live="polite"><span class="ss-ld-mark" aria-hidden="true" .innerHTML=${DEPT_MARK}></span>
        <div><b>Loading beautiful insights for you…</b><p class="ss-ldline" .textContent=${LD_LINES[0]}></p></div></div>
      <div class="ss-ldgrid" aria-hidden="true">${sk}</div>
    </section>`;
  }

  // The sub-line rotates every 2.5 s (300 ms fade), like the reference. Called from updated(): it starts when a loader
  // line is on screen, restarts on a new line or tab, and stops (no interval left) as soon as the line is gone.
  ldRotate() {
    const p = this.querySelector('.ss-ldline');
    const key = p ? `${this.boot}|${this.tab}` : null;
    if (p === this._ldP && key === this._ldKey) return;
    this.ldStop();
    if (!p) return;
    this._ldP = p;
    this._ldKey = key;
    let i = 0;
    p.textContent = LD_LINES[0];
    p.style.opacity = '1';
    this._ldTimer = setInterval(() => {
      if (!p.isConnected) { this.ldStop(); return; }
      p.style.opacity = '0';
      this._ldFade = setTimeout(() => { i = (i + 1) % LD_LINES.length; p.textContent = LD_LINES[i]; p.style.opacity = '1'; }, 300);
    }, 2500);
  }

  ldStop() {
    clearInterval(this._ldTimer);
    clearTimeout(this._ldFade);
    this._ldTimer = null;
    this._ldFade = null;
    this._ldP = null;
    this._ldKey = null;
  }

  // A data tab with none of its data yet (first load, or a tab not opened since the data was cleared).
  ldNoData(t) { return (LD_KEYS[t] || []).every(k => this.d[k] == null); }

  // The loader shows on a data tab while it has no data yet and its queries run; never on Chart Builder or Ask the data.
  // After Apply the tiles keep their data, dimmed with a spinner (John 32), so the loader does not show then.
  ldShow() {
    const t = this.tab;
    if (!LD_KEYS[t]) return false;
    if (!this.win) return true;
    if (LD_KEYS[t].some(k => this.ldPend.has(k))) return true;
    return !!this.ldWin && this.ldNoData(t);
  }

  ldClear(g) {
    let n = 0;
    this.ldPend.forEach((v, k) => { if (v === g) { this.ldPend.delete(k); n += 1; } });
    if (n) this.requestUpdate();
  }

  render() {
    this.setAttribute('data-theme', this.dark ? 'dark' : 'light');
    if (this.isDark !== this.dark) this.isDark = this.dark;
    if (this.boot === 'loading') return html`${this.styles()}<div class="ss-bg"><i></i><i></i><i></i><i></i></div>${this.renderBoot(BRAND.productName)}`;
    if (this.boot.startsWith('error')) return html`${this.styles()}<div class="ss-shell"><div class="ss-empty" role="alert"><b>The dashboard could not start.</b><span>${this.boot}</span></div></div>`;
    const tabs = [['track', 'Overview'], ['problem', 'Strategic'], ['why', 'Campaign Deep Dive'], ['build', 'Chart Builder'], ...(SHOW_ASK ? [['ask', '✦ Ask the data']] : [])];
    return html`${this.styles()}<div class="ss-bg" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="ss-shell">
        <header class="ss-top">
          <div class="ss-brand">${BRAND.logo ? html`<span class="ss-logo ss-logo-light">${BRAND.logo}</span><span class="ss-logo ss-logo-dark">${BRAND.logoDark}</span>` : html`<span class="ss-mark" aria-hidden="true"></span>`}<div><h1>${BRAND.productName}</h1><p>${this.busy > 0 ? 'Updating…' : 'Up to date'}</p></div></div>
          <nav class="ss-tabs" role="tablist" aria-label="Views">${tabs.map(([k, l]) => html`<button role="tab" aria-selected=${this.tab === k} @click=${() => this.setTab(k)}>${l}</button>`)}</nav>
          <span class="ss-live" title=${TIPS.dataThrough}>${this.liveDot()}Data through ${labY(this.meta.dataEnd)}</span>
          <button class="ss-theme" type="button" aria-pressed=${this.dark ? 'true' : 'false'} title=${`Switch to ${this.dark ? 'light' : 'dark'} mode`} @click=${() => this.toggleTheme()}><span aria-hidden="true" .innerHTML=${this.dark ? ICON_SUN : ICON_MOON}></span><span class="ss-sr">Dark mode</span></button>
        </header>
        ${this.renderFilters()}
        <main>${this.ldShow() ? this.renderLoader(this.tab) : !this.win ? html`<div class="ss-sk">Loading Stokke data…</div>` : this.tab === 'track' ? this.renderTrack() : this.tab === 'problem' ? this.renderProblem() : this.tab === 'why' ? this.renderWhy() : this.tab === 'build' ? this.renderBuild() : this.renderAsk()}</main>
        ${this.renderFootnote()}
      </div>${this.renderMenu()}${this.renderModal()}<div class="ss-tipfloat" aria-hidden="true"></div>`;
  }
}

if (!customElements.get(elementName)) customElements.define(elementName, ReportingSuiteStokkeApp);

export default ReportingSuiteStokkeApp;
