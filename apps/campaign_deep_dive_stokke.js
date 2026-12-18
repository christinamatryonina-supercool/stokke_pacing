/**
 * @title Campaign Deep Dive – Stokke
 * @description Cross-channel daily, weekly and monthly performance for Stokke's media teams (DTB-127): Overview, Performance by period and Campaign Deep Dive. Reads the explore stokke_pacing_looker_dtable of the stokke_pacing model.
 * @created 2026-11-10T15:04:17-03:00
 *
 * WORKING COPY of apps/media-deep-dive-stokke/app.js (copied 2026-11-30) for the Nov 23
 * Annabel/John feedback round. The original's publish tags (dashboard 74) were removed when it
 * was copied. On 2026-11-30 this copy was published as its own NEW dashboard 80 (folder 75), so
 * the tags below point at 80: republish only with --dashboard-id 80, never to dashboard 74.
 *
 */
import { DataApp, html, nothing } from 'https://www.gstatic.com/looker-data-apps/versions/1.1.2/data-app.js';

export const elementName = 'media-deep-dive-stokke-app';

// The explore the queries run against, and the view that prefixes every field name (they differ on purpose).
const EXPLORE = 'stokke_pacing_looker_dtable';
const V = 'stokke_pacing_looker_dtable';
const f = n => `${V}.${n}`;
// The only grain that carries spend, clicks, impressions and conversions for every publisher. Keyword and Search Term
// repeat the same Paid Search spend, so every query is pinned to AdGroup.
const GRAN = 'AdGroup';

// ===== Copied verbatim from apps/reporting-suite-stokke/app.js: branding, dates, number formatting =====
// ---------- Branding (the only place to change the look)
// Every colour, typeface and mark the app paints comes from here, so Stokke's
// official assets can be dropped in without touching any component.
// These values are the neutral placeholder palette inherited from the mashup:
// they are NOT the Stokke brand colours. `logo` is the supplied Stokke SVG
// (assets/stokke-logo.svg), embedded as a data: URI because the extension cannot
// load external images. Null would draw a plain rounded square instead.
const BRAND = {
  productName: 'Reporting Suite Stokke',
  clientName: 'Stokke',
  logo: html`<span style="font-weight:700;font-size:18px;line-height:26px;white-space:nowrap;display:block;flex:none">Stokke</span>`,
  // White mark for the dark theme (assets/stokke-logo-white.svg), embedded the same way.
  logoDark: html`<span style="font-weight:700;font-size:18px;line-height:26px;white-space:nowrap;display:block;flex:none">Stokke</span>`,
  font: "'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  // UI chrome. Each key becomes a CSS custom property of the same name.
  // Palette copied value for value from the Stokke Pacing dashboard (apps/reporting-suite-stokke, dashboard 68), so both
  // Stokke dashboards look the same (user decision, Dec 2 2026). Semantics stay this app's: neutral metrics never green or red,
  // previous period grey.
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
      series: ['#2D2E2F', '#3B5BDB', '#FF7A59', '#7048E8', '#0C8599', '#E8A317', '#9AA0A6'],
      coverage: ['#F2A487', '#EBEBEB', '#CFCFCF'],
      primary: '#E0582B', bar: '#F2A487', muted: '#6E7072', track: '#EBEBEB',
      compare: '#9AA0A6', target: '#2D2E2F',
      gridFill: '#FCEEE8', stroke: '#FFFFFF',
      onDark: '#ffffff', onLight: '#2D2E2F',
    },
    dark: {
      palette: ['#E9EAEB', '#748FFC', '#FF9F80', '#9775FA', '#3BC9DB', '#FCC419', '#7D8287'],
      series: ['#E9EAEB', '#748FFC', '#FF9F80', '#9775FA', '#3BC9DB', '#FCC419', '#7D8287'],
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
// Series colours for multi-line charts, as in reporting-suite-stokke.
const SERIES = C.series;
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
  'Breaking down campaigns by publisher…',
  'Comparing this period with the last one…',
  'Spotting what moved the numbers…',
  'Asking the ad platforms nicely…',
  'Almost there, thanks for your patience…',
];
// Data tabs, and the loaders whose data each one shows (Ask the data is not here).
const LD_NEEDS = {
  overview: ['loadDaily', 'loadRoas', 'loadSnap'],
  period: ['loadDaily', 'loadProws'],
  deep: ['loadDaily', 'loadDdRev', 'loadCamps', 'loadFocus'],
  strategic: ['loadStr'],
};
// Skeletons laid out like each tab's tiles: k = a row of KPI cards, s<n> = n of 12 columns, t = tall (chart or table).
const LD_LAYOUT = {
  overview: ['k', 's12 t', 's6 t', 's6 t'],
  period: ['s12 t', 's12 t'],
  deep: ['s12 t', 's12 t'],
  strategic: ['k', 's12 t', 's6 t', 's6 t'],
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
BRAND.productName = 'Campaign Deep Dive';

// ---------- number formatting (every number on screen goes through one of these)
const nz = v => v == null || !Number.isFinite(v);
const num = v => (v == null || v === '' ? null : Number(v));
const grp = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const compact = (v, pre = '') => {
  if (nz(v)) return '—';
  const a = Math.abs(v);
  const s = v < 0 ? '−' : '';
  if (a >= 1e9) return `${s}${pre}${(a / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `${s}${pre}${(a / 1e6).toFixed(a >= 1e7 ? 1 : 2)}M`;
  if (a >= 1e4) return `${s}${pre}${(a / 1e3).toFixed(0)}K`;
  if (a >= 1e3) return `${s}${pre}${(a / 1e3).toFixed(1)}K`;
  return `${s}${pre}${a >= 100 ? a.toFixed(0) : a.toFixed(a >= 10 ? 1 : 2)}`;
};
const usdC = v => compact(v, '$');
const numC = v => compact(v);
const usd2 = v => (nz(v) ? '—' : `$${grp(v, 2)}`);
const pct = (v, d = 1) => (nz(v) ? '—' : `${(100 * v).toFixed(d)}%`);
// Rates (CTR, CVR) and their change in pts: 2 decimals, 3 below 0.01% (0.0001), so a tiny CVR reads 0.004%, not 0.00%.
const rateDp = v => (v !== 0 && Math.abs(v) < 0.0001 ? 3 : 2);
const x2 = v => (nz(v) ? '—' : `${v.toFixed(2)}x`);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Commas and carets inside a value would be read as filter syntax (e.g. "SH Residential Holdings, LLC").
const lookerValue = v => String(v).replace(/([\^,])/g, '^$1');
const div = (a, b) => (b > 0 ? a / b : null);

const warn100 = v => (!nz(v) && v > 1.0001 ? ' ⚠' : '');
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

// ===== CONVERSION PICKER (portable; Nov 23 feedback item 8; no groups since 2026-12-18) =========================
// A selection is a list of conversion type names (added together); null or [] = none (optional picker only).
// Host contract, cpRender(h, id, label, sel, opt):
//   h.cp: { id, q, draft, alignR } | null (the open picker)   h.cpSet(state | null)   h.cpToggle(id, sel)   h.info(text)
//   h.fbCompact (compact bar: no label, the name shows when nothing is picked)
//   h.cpTypes() -> [{ v, pubs, vol }] the listed types (shared CONVERSIONS block), vol = conversions in the period
//   h.cpPeriod -> "in <period>"     opt: { required, def (value when cleared), tip, onApply(sel) }
const cpEmpty = s => !s || (Array.isArray(s) && !s.length);
const cpLabel = s => (cpEmpty(s) ? 'None' : s.length === 1 ? s[0] : `${s.length} conversion types`);
const cpTip = s => (cpEmpty(s) ? 'None' : s.join('\n'));
const cpSame = (a, b) => JSON.stringify(cpEmpty(a) ? null : [...a].sort()) === JSON.stringify(cpEmpty(b) ? null : [...b].sort());
function cpRender(h, id, label, sel, opt) {
  const cp = h.cp && h.cp.id === id ? h.cp : null;
  const on = opt.required ? !cpSame(sel, opt.def) : !cpEmpty(sel);
  const text = cpLabel(sel);
  const named = h.fbCompact && cpEmpty(sel);
  let pop = nothing;
  if (cp) {
    const q = cp.q.trim().toLowerCase();
    const list = h.cpTypes().filter(t => !q || t.v.toLowerCase().includes(q));
    const picked = Array.isArray(cp.draft) ? cp.draft : [];
    const setD = v => h.cpSet({ ...cp, draft: v });
    const tog = (v, chk) => { const l = picked.filter(x => x !== v); setD(chk ? [...l, v] : l); };
    const item = t => html`<li class=${t.vol ? '' : 'cp-zero'}><label title=${`${t.v} (${t.pubs.join(', ')})`}><input type="checkbox" .checked=${picked.includes(t.v)} @change=${e => tog(t.v, e.target.checked)} /><span>${t.v}</span><em class=${`cp-n${t.vol ? '' : ' z'}`}>${convVolTxt(t.vol)}</em></label></li>`;
    const fin = cpEmpty(picked) ? (opt.required ? opt.def : null) : picked;
    const changed = !cpSame(fin, sel);
    const status = cpEmpty(picked) ? (opt.required ? `Nothing picked: Apply goes back to ${cpLabel(opt.def)}` : 'Nothing picked: Apply turns it off')
      : `${picked.length} conversion type${picked.length === 1 ? '' : 's'}${picked.length > 1 ? ', added together' : ''}`;
    pop = html`<div class="cp-pop ${cp.alignR ? 'r' : ''}" role="dialog" aria-label=${`Choose ${label}`}>
      <input type="search" class="cp-q" placeholder="Search conversion types" aria-label="Search conversion types" .value=${cp.q} @input=${e => h.cpSet({ ...cp, q: e.target.value })} />
      <ul class="cp-list">
        ${list.length ? html`<li class="cp-h" role="presentation">Conversion types<small>one or more, added together · conversions ${h.cpPeriod}</small></li>${list.map(item)}`
          : html`<li class="cp-none">No conversion type contains “${cp.q.trim()}”</li>`}
      </ul>
      <div class="cp-foot"><span role="status">${status}</span><span class="cp-sp"></span>
        <button type="button" class="ss-link" ?disabled=${cpEmpty(picked)} @click=${() => setD([])}>Clear</button>
        <button type="button" class="ss-btn" @click=${() => h.cpSet(null)}>Cancel</button>
        <button type="button" class="ss-btn primary" ?disabled=${!changed} @click=${() => { h.cpSet(null); opt.onApply(fin); }}>Apply</button></div>
    </div>`;
  }
  return html`<div class="ss-pill cp ${on ? 'on' : ''} ${named ? 'md-named' : ''}" data-cp=${id}><span class="l">${label}${opt.tip ? h.info(opt.tip) : nothing}</span>
    <button type="button" class="ss-dd-btn cp-btn" aria-haspopup="dialog" aria-expanded=${cp ? 'true' : 'false'} aria-label=${`${label}: ${text}`} title=${`${label}: ${cpTip(sel)}`}
      @click=${() => h.cpToggle(id, sel)}><span class="v">${named ? label : text}</span></button>${pop}</div>`;
}
// ===== end CONVERSION PICKER =====

// ===== Copied verbatim from apps/reporting-suite-stokke/app.js: SVG chart helpers =====
// An axis whose formatter is marked .int (Leads) gets a maximum divisible by 4, so every tick is a whole number.
const fitAx = (m, fn) => (fn && fn.int ? Math.max(4, Math.ceil(m / 4) * 4) : m);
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
  const lm = fitAx(niceMax(Math.max(1e-9, ...L)), o.lfmt);
  const rm = fitAx(niceMax(R.length ? Math.max(...R) : 1), o.rfmt);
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
  if (L.length) for (let i = 0; i <= 4; i += 1) s += `<text x="${x0 - 8}" y="${y0 - ((y0 - y1) * i) / 4 + 4}">${esc(o.lfmt((lm * i) / 4))}</text>`;
  s += '</g><g class="ax">';
  if (R.length) for (let i = 0; i <= 4; i += 1) s += `<text x="${x1 + 8}" y="${y0 - ((y0 - y1) * i) / 4 + 4}">${esc(o.rfmt((rm * i) / 4))}</text>`;
  s += '</g>';
  const drawBars = (arr, off, cls) => arr.forEach((v, i) => {
    if (nz(v)) return;
    const cx = x0 + step * (i + 0.5) + off;
    const h = Math.max(0, (v / lm) * (y0 - y1));
    s += `<rect class="${cls}${cls === 'b-cur' && o.sel === i ? ' sel' : ''}" ${cls === 'b-cur' ? `tabindex="0" role="button" data-i="${i}"` : ''} x="${(cx - bw / 2).toFixed(1)}" y="${(y0 - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(4, bw / 2)}"><title>${esc(o.labels[i])}: ${esc(o.lfmt(v))}</title></rect>`;
  });
  if (o.bars2) { drawBars(o.bars2, -bw / 2 - 1, 'b-cmp'); drawBars(o.bars, bw / 2 + 1, 'b-cur'); } else drawBars(o.bars, 0, 'b-cur');
  const drawLine = (arr, cls) => {
    const pts = arr.map((v, i) => (nz(v) ? null : [x0 + step * (i + 0.5), Y(v, rm), i])).filter(Boolean);
    if (pts.length < 2) return;
    s += `<polyline class="${cls}" fill="none" points="${pts.map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ')}"/>`;
    if (cls === 'l-cur' && pts.length < 40) pts.forEach(q => { s += `<circle class="pt" tabindex="0" role="button" data-i="${q[2]}" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.6" fill="${C.muted}"/>`; });
  };
  if (o.line2) drawLine(o.line2, 'l-cmp');
  if (o.line) drawLine(o.line, 'l-cur');
  s += `<g class="ax" text-anchor="${rot ? 'end' : 'middle'}">`;
  o.labels.forEach((t, i) => {
    if (i % every !== 0) return;
    const x = (x0 + step * (i + 0.5)).toFixed(1);
    const txt = o.allLabels ? cut(t) : t;
    s += rot ? `<text transform="rotate(-40 ${x} ${y0 + 16})" x="${x}" y="${y0 + 16}"><title>${esc(t)}</title>${esc(txt)}</text>` : `<text x="${x}" y="${H - 12}"><title>${esc(t)}</title>${esc(txt)}</text>`;
  });
  return `${s}</g></svg>`;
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
  const mx = niceMax(all.length ? Math.max(...all) : 1);
  const n = o.labels.length;
  const step = n > 1 ? (x1 - x0 - 10) / (n - 1) : 0;
  const every = Math.ceil(n / Math.max(3, Math.floor((x1 - x0) / 70)));
  const X = i => x0 + 5 + step * i;
  const Y = v => y0 - (v / mx) * (y0 - y1);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria)}"><g class="gl">`;
  for (let i = 0; i <= 4; i += 1) s += `<line x1="${x0}" x2="${x1}" y1="${y0 - ((y0 - y1) * i) / 4}" y2="${y0 - ((y0 - y1) * i) / 4}"/>`;
  s += '</g><g class="ax" text-anchor="end">';
  for (let i = 0; i <= 4; i += 1) s += `<text x="${x0 - 7}" y="${y0 - ((y0 - y1) * i) / 4 + 4}">${esc(o.fmt((mx * i) / 4))}</text>`;
  s += '</g>';
  o.series.forEach((se, si) => {
    const pts = se.values.map((v, i) => (nz(v) ? null : [X(i), Y(v), i])).filter(Boolean);
    if (pts.length < 2) return;
    s += `<polyline fill="none" stroke="${se.color}" stroke-width="${se.w || 2.4}"${se.dash ? ` stroke-dasharray="${se.dash}"` : ''} stroke-linejoin="round" stroke-linecap="round" points="${pts.map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ')}"/>`;
    if (se.dots || se.click) {
      pts.forEach(q => {
        s += `<circle ${se.click ? `class="pt" tabindex="0" role="button" data-s="${si}" data-i="${q[2]}"` : ''} cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${pts.length > 40 ? 3.4 : 4.2}" fill="${se.color}"><title>${esc(se.name)} ${esc((se.labels || o.labels)[q[2]])}: ${esc(o.fmt(se.values[q[2]]))}</title></circle>`;
      });
    }
  });
  s += '<g class="ax" text-anchor="middle">';
  o.labels.forEach((t, i) => { if (i % every === 0) s += `<text x="${X(i).toFixed(1)}" y="${H - 10}">${esc(t)}</text>`; });
  return `${s}</g></svg>`;
}

// ---------- this app
const PAID_SEARCH = 'Paid Search';
const PROGRAMMATIC = 'Programmatic';
const LAG_NOTE = 'The latest day may be incomplete for some channels (reporting lag).';
const INCOMPLETE = 'Incomplete data';
const INCOMPLETE_TIP = 'Programmatic has missing days in this period, so the change is not shown.';
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Every metric is computed in the app from four summed totals, never averaged.
// Leads = total_conversions_filtered, scoped by conversion_key_filter (exactly as Reporting Suite Stokke does).
// total_conversions_measure ignores that filter and would count every conversion type.
const SUMF = { spend: f('total_cost'), imps: f('total_impressions'), clicks: f('total_clicks'), leads: f('total_conversions_filtered') };
const SUM_KEYS = Object.keys(SUMF);
// Search coverage shares: Paid Search only (Google Ads, Microsoft Ads). Read from the model's ratio-of-sums measures.
const SHAREF = { is: f('coverage_impression_share'), rl: f('coverage_lost_is_rank'), bl: f('coverage_lost_is_budget'), cs: f('click_share') };

const zero = () => ({ n: 0, spend: 0, imps: 0, clicks: 0, leads: 0, rev: 0, leads2: 0, rev2: 0 });
// Search coverage sums, as on the Strategic tab (segSumsOf): eligible impressions, impressions lost to rank and to budget,
// and the impressions of Paid Search rows only (sImps). Only the queries that ask for them carry them (daily, drill).
const COV_KEYS = ['elig', 'lr', 'lb', 'sImps'];
// rev (total_revenue_filtered) is only on the rows of queries that ask for it (the daily query); 0 elsewhere.
const addTo = (a, b) => {
  a.n += b.n; SUM_KEYS.forEach(k => { a[k] += b[k]; }); if (b.rev) a.rev = (a.rev || 0) + b.rev;
  a.leads2 = (a.leads2 || 0) + (b.leads2 || 0); a.rev2 = (a.rev2 || 0) + (b.rev2 || 0); // Conversion 2 (q2)
  COV_KEYS.forEach(k => { if (b[k]) a[k] = (a[k] || 0) + b[k]; });
  return a;
};
const sumsOf = r => { const o = { n: 1 }; SUM_KEYS.forEach(k => { o[k] = num(r[SUMF[k]]) || 0; }); o.leads2 = num(r.__l2) || 0; o.rev2 = num(r.__r2) || 0; return o; };
// n = 0 means no source rows at all: every value reads n/a. A zero denominator also reads n/a (div returns null).
const calc = s => (!s || !s.n
  ? { n: 0, spend: null, imps: null, clicks: null, leads: null, rev: null, ctr: null, cpc: null, cpm: null, cpl: null, cvr: null, roas: null, is: null, rl: null, bl: null, leads2: null, rev2: null, cpl2: null, cvr2: null, roas2: null }
  : { ...s, ctr: div(s.clicks, s.imps), cpc: div(s.spend, s.clicks), cpm: s.imps > 0 ? (1000 * s.spend) / s.imps : null, cpl: div(s.spend, s.leads), cvr: div(s.leads, s.clicks),
    // ROAS = revenue / spend from the summed totals; no revenue tracked reads n/a, never 0.00x.
    roas: s.rev > 0 ? div(s.rev, s.spend) : null,
    // Conversion 2 (item 8). roas2 here is plain revenue / spend; every view replaces it with the revenue-publisher rule.
    leads2: s.leads2 || 0, cpl2: div(s.spend, s.leads2 || 0), cvr2: div(s.leads2 || 0, s.clicks), roas2: s.rev2 > 0 ? div(s.rev2, s.spend) : null,
    // Search coverage, Strategic formulas (SEG_OF.is / rl / bl): Paid Search impressions and lost impressions over
    // eligible impressions. No eligible impressions (no Paid Search delivery, or a query without them) reads n/a.
    is: div(s.sImps || 0, s.elig), rl: div(s.lr || 0, s.elig), bl: div(s.lb || 0, s.elig) });

const NA = 'n/a';
const fUsd0 = v => (nz(v) ? NA : `$${grp(v, 0)}`);
const fUsd2 = v => (nz(v) ? NA : `$${grp(v, 2)}`);
const fInt = v => (nz(v) ? NA : grp(v, 0));
const fPct2 = v => (nz(v) ? NA : `${(100 * v).toFixed(rateDp(v))}%`);
// pol: 'up' = higher is better, 'down' = lower is better (CPL, CPC, CPM), 'n' = neutral (spend).
const M = {
  spend: { l: 'Spend', f: fUsd0, pol: 'n' },
  // Impressions and clicks are neutral like spend (NEUTRAL_STATUS): their change is never red or green.
  imps: { l: 'Impressions', f: fInt, pol: 'n' },
  clicks: { l: 'Clicks', f: fInt, pol: 'n' },
  ctr: { l: 'CTR', f: fPct2, pol: 'up' },
  cpc: { l: 'CPC', f: fUsd2, pol: 'down' },
  cpm: { l: 'CPM', f: fUsd2, pol: 'down' },
  leads: { l: 'Conversions', f: fInt, pol: 'up' },
  cpl: { l: 'CPA', f: fUsd2, pol: 'down' },
  cvr: { l: 'CVR', f: fPct2, pol: 'up' },
  is: { l: 'Impr. share', f: shareF, pol: 'up' },
  rl: { l: 'Lost IS (rank)', f: shareF, pol: 'down' },
  bl: { l: 'Lost IS (budget)', f: shareF, pol: 'down' },
  cs: { l: 'Click share', f: shareF, pol: 'up' },
};
const TABLE_COLS = ['spend', 'imps', 'clicks', 'ctr', 'cpc', 'cpm', 'leads', 'cpl', 'cvr'];
const KPI_KEYS = ['spend', 'clicks', 'ctr', 'cpc', 'leads', 'cpl'];
// Overview scorecards. Platform group (fixed); Impr. share joins it only with Channel = Paid Search.
const PLAT_KEYS = ['spend', 'imps', 'clicks', 'ctr'];
const COV_CARDS = ['is', 'rl', 'bl'];
// Secondary metrics the user can add (at most SEC_MAX). The Lost IS pair exists only for Paid Search delivery.
const SEC_METRICS = [{ k: 'cpc' }, { k: 'cpm' }, { k: 'rl', search: true }, { k: 'bl', search: true }];
const SEC_SEARCH = SEC_METRICS.filter(x => x.search).map(x => x.k);
const SEC_MAX = 3;
const TREND_METRICS = ['cpl', 'ctr', 'cpc', 'leads'];
// Campaign Deep Dive trend: both selectors offer every metric; the same metric cannot sit on both axes (setDdPair swaps).
const DD_METRICS = ['spend', 'imps', 'clicks', 'leads', 'rev', 'ctr', 'cpc', 'cpm', 'cpl', 'cvr', 'roas'];
// Campaign ranking "Compare": the bar column and the Δ column follow it. 'eff' = CPL or ROAS, as the Overview switch.
const RANK_CMP = ['spend', 'eff', 'leads', 'clicks'];
// Click share is not in the ranking (it stays on the Strategic tab and in the drills), to keep the table within the page.
// Campaign names in tables: a line-break opportunity (<wbr>, which copies as nothing) after each "_", "-" and space, so a
// 2-line name breaks between its parts, not inside a word. The text and the title keep the original name.
const wbrName = name => { const parts = String(name ?? '').split(/(?<=[_\- ])/); return parts.map((p, i) => (i < parts.length - 1 ? html`${p}<wbr>` : p)); };
const DR_COLS = ['clicks', 'ctr', 'cpc', 'leads', 'cpl', 'cvr', 'is', 'rl', 'bl'];
// The search-share columns of the ranking are shown only with Channel = Paid Search (same rule as the Overview Impr. share card).
const DR_SEARCH = ['is', 'rl', 'bl'];
// Short two-line headers in the ranking (Conv. rate and the search-share columns); the full name on hover.
const DR_HEAD = { is: ['Impr.', 'share'], rl: ['Lost IS', 'rank'], bl: ['Lost IS', 'budget'] };
// Leads are whole numbers: the Leads axis has integer ticks, grouped below 10K ("2,400") and compact above ("12K").
const intAx = Object.assign(v => (Math.abs(v) >= 1e4 ? numC(v) : fInt(v)), { int: true });
const axisOf = k0 => { const k = baseK(k0); return (['ctr', 'cvr'].includes(k) ? (v => pct(v, 1)) : ['spend', 'cpc', 'cpm', 'cpl', 'rev'].includes(k) ? usdC : k === 'leads' ? intAx : k === 'roas' ? (v => (nz(v) ? '' : `${v.toFixed(1)}x`)) : numC); };
// Revenue and the spend of the publishers that report revenue, per day, for one period. The publisher set is the period's
// own (the publishers with revenue in that period), as Rows by, the Strategic tab and the Overview ROAS card use.
const revDays = (rows, df, pf, sf, rf) => {
  const pubs = new Set(rows.filter(r => (num(r[rf]) || 0) > 0).map(r => r[pf]));
  const days = new Map();
  rows.forEach(r => {
    const d = String(r[df]).slice(0, 10);
    const x = days.get(d) || { rev: 0, rs: 0 };
    x.rev += num(r[rf]) || 0;
    if (pubs.has(r[pf])) x.rs += num(r[sf]) || 0;
    days.set(d, x);
  });
  return { pubs: [...pubs].sort(), days };
};

// % change, coloured by polarity. Spend stays neutral.
const chg = (k, cur, prev) => {
  if (nz(cur) || nz(prev) || prev === 0) return { t: NA, c: '', r: null };
  const r = cur / prev - 1;
  const c = M[k].pol === 'n' || Math.abs(r) < 0.0005 ? '' : (r > 0) === (M[k].pol === 'up') ? 'good' : 'bad';
  return { t: `${r >= 0 ? '+' : '−'}${Math.abs(100 * r).toFixed(1)}%`, c, r };
};
// Index: 100 = same as the reference period.
const idx = (k, cur, prev) => {
  if (nz(cur) || nz(prev) || prev === 0) return { t: NA, c: '' };
  const v = (100 * cur) / prev;
  const r = Math.round(v);
  const c = M[k].pol === 'n' || r === 100 ? '' : (v > 100) === (M[k].pol === 'up') ? 'good' : 'bad';
  return { t: String(r), c };
};

// ---------- dates (UTC midnight milliseconds). Weeks run Monday to Sunday on every tab.
const dowOf = ms => new Date(ms).getUTCDay();
const lastSun = e => e - (dowOf(e) % 7) * DAY; // the last Sunday on or before e: the end of the last complete Monday–Sunday week
const ymd = ms => { const d = new Date(ms); return [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()]; };
const daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const span = g => (g[0] === g[1] ? lab(g[0]) : `${lab(g[0])} – ${lab(g[1])}`);

// ---------- KPI cards: copied from Reporting Suite Stokke's "Pacing snapshot" (changeStatus, delta, absTxt, pctTxt, statusPill),
// without the sparkline. Compact formats; kind drives "pts" for rates, exactly as in the reference.
const nf = fn => v => (nz(v) ? NA : fn(v));
const KPI_F = {
  spend: { f: nf(usdC), kind: 'sum' }, clicks: { f: nf(numC), kind: 'sum' }, leads: { f: fInt, kind: 'sum' }, imps: { f: nf(numC), kind: 'sum' },
  ctr: { f: nf(v => pct(v, rateDp(v))), kind: 'rate' }, cvr: { f: nf(v => pct(v, rateDp(v))), kind: 'rate' },
  cpc: { f: nf(usd2), kind: 'ratio' }, cpm: { f: nf(usd2), kind: 'ratio' }, cpl: { f: nf(usdC), kind: 'ratio' },
};
const MAT = { rel: 0.10, relMin: 0.02, pts: 5, ptsMin: 1, minClicks: 500 };
function changeStatus(key, cur, prev, volume) {
  if (nz(cur) || nz(prev)) return null;
  const kind = KPI_F[key].kind;
  // Shares (Impr. share, Lost IS, Click share) are judged in points. Rates (CTR, Conv. rate) are judged by relative change,
  // like ratios (a 0.08% to 0.04% Conv. rate is a material decline, not a 0.04 pt "Stable"); their change is still shown in pts.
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
  const { kind } = KPI_F[key];
  const { pol } = M[key];
  const abs = cur - prev;
  const pc = prev ? cur / prev - 1 : null;
  const pts = kind === 'share' || kind === 'rate';
  const shown = pts ? `${abs >= 0 ? '▲' : '▼'} ${Math.abs(100 * abs).toFixed(kind === 'rate' ? rateDp(abs) : 1)} pts` : pc == null ? '—' : `${pc >= 0 ? '▲' : '▼'} ${Math.abs(100 * pc).toFixed(1)}%`;
  // Shares: a change below 0.05 pt is flat. Rates are judged relatively, like their badge (0.08% to 0.04% is not flat).
  const tiny = kind === 'share' ? Math.abs(abs) < 0.0005 : Math.abs(pc ?? 0) < 0.0005;
  const c = pol === 'n' || tiny ? '' : (abs > 0) === (pol === 'up') ? 'good' : 'bad';
  return { abs, pct: pc, t: shown, c };
}
const absTxt = (k, v) => { if (nz(v)) return NA; const kd = KPI_F[k].kind; return kd === 'share' || kd === 'rate' ? `${v >= 0 ? '+' : '−'}${Math.abs(100 * v).toFixed(kd === 'rate' ? rateDp(v) : 1)} pts` : `${v >= 0 ? '+' : '−'}${KPI_F[k].f(Math.abs(v))}`; };
const pctTxt = v => (nz(v) ? NA : `${v >= 0 ? '+' : '−'}${Math.abs(100 * v).toFixed(1)}%`);

// ---------- Drill by… (ported from Reporting Suite Stokke: DRILLS + openMenu / openDrill).
// Each dimension names the fact grain that carries it; a drill query reads exactly one grain.
// Keyword and Search Term exist only for Paid Search, so they are offered only when Channel = Paid Search.
const DRILLS = {
  campaign: { l: 'Campaign', field: f('campaign'), gran: GRAN },
  publisher: { l: 'Publisher', field: f('publisher'), gran: GRAN },
  ctype: { l: 'Campaign Type', field: f('channel'), gran: GRAN },
  device: { l: 'Device', field: f('device_group'), gran: GRAN },
  media_channel: { l: 'Media channel', field: f('media_channel'), gran: GRAN },
  keyword: { l: 'Keyword', field: f('keyword'), gran: 'Keyword', search: true },
  term: { l: 'Search Term', field: f('search_term'), gran: 'Search Term', search: true },
};
// Conversions are recorded on the AdGroup grain only: on Keyword / Search Term the conversion columns are left out.
const CONV_COLS = ['leads', 'cpl', 'cvr'];

// Bars (neutral, left axis) with one line per series (right axis).
function comboLines(o) {
  const W = o.W || 1000;
  const H = o.H || 280;
  const x0 = 64;
  const x1 = W - 64;
  const y0 = H - 34;
  const y1 = 14;
  const L = o.bars.filter(v => !nz(v));
  const R = o.lines.filter(l => !l.off).flatMap(l => l.values).filter(v => !nz(v));
  const lm = fitAx(niceMax(Math.max(1e-9, ...L)), o.lfmt);
  const rm = fitAx(niceMax(R.length ? Math.max(...R) : 1), o.rfmt);
  const n = o.labels.length;
  const step = (x1 - x0) / Math.max(1, n);
  const bw = Math.max(2, Math.min(34, step * 0.62));
  const every = Math.ceil(n / Math.max(3, Math.floor((x1 - x0) / 70)));
  const X = i => x0 + step * (i + 0.5);
  const Y = v => y0 - (v / rm) * (y0 - y1);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria)}"><g class="gl">`;
  for (let i = 0; i <= 4; i += 1) s += `<line x1="${x0}" x2="${x1}" y1="${y0 - ((y0 - y1) * i) / 4}" y2="${y0 - ((y0 - y1) * i) / 4}"/>`;
  s += '</g><g class="ax" text-anchor="end">';
  if (L.length) for (let i = 0; i <= 4; i += 1) s += `<text x="${x0 - 8}" y="${y0 - ((y0 - y1) * i) / 4 + 4}">${esc(o.lfmt((lm * i) / 4))}</text>`;
  s += '</g><g class="ax">';
  if (R.length) for (let i = 0; i <= 4; i += 1) s += `<text x="${x1 + 8}" y="${y0 - ((y0 - y1) * i) / 4 + 4}">${esc(o.rfmt((rm * i) / 4))}</text>`;
  s += '</g>';
  o.bars.forEach((v, i) => {
    if (nz(v)) return;
    const h = Math.max(0, (v / lm) * (y0 - y1));
    s += `<rect class="md-hit" tabindex="0" role="button" data-i="${i}" x="${(X(i) - bw / 2).toFixed(1)}" y="${(y0 - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(4, bw / 2)}" fill="${C.track}" opacity=".5"><title>${esc(o.labels[i])} · ${esc(o.barName)}: ${esc(o.bfmt(v))}</title></rect>`;
  });
  o.lines.forEach((l, li) => {
    if (l.off) return;
    const pts = l.values.map((v, i) => (nz(v) ? null : [X(i), Y(v), i])).filter(Boolean);
    if (pts.length > 1) s += `<polyline fill="none" stroke="${l.color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" points="${pts.map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ')}"/>`;
    pts.forEach(q => { s += `<circle class="pt" tabindex="0" role="button" data-i="${q[2]}" data-s="${li}" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4.2" fill="${l.color}"><title>${esc(l.name)} · ${esc(o.labels[q[2]])}: ${esc(o.vfmt(l.values[q[2]]))}</title></circle>`; });
  });
  s += '<g class="ax" text-anchor="middle">';
  o.labels.forEach((t, i) => { if (i % every === 0) s += `<text x="${X(i).toFixed(1)}" y="${H - 12}">${esc(t)}</text>`; });
  return `${s}</g></svg>`;
}

// ===== Strategic tab: ported from apps/reporting-suite-stokke (renderProblem and its helpers), adapted to this app =====
// Small SVG visuals of the reference (spark lines, mini charts, donut, stacked shares, horizontal bars), copied verbatim.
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
const SPARK_KIND = { spend: 'wave', imps: 'dots', clicks: 'area', leads: 'bars', cpl: 'line', cpc: 'line', roas: 'area', ctr: 'line', cvr: 'line', rev: 'wave', aov: 'bars', is: 'bars', rl: 'dots', bl: 'dots', cs: 'area', cpm: 'line', vtc: 'bars' };
function sparkSvg(vals, color = C.primary) {
  const p = ptsOf(vals, 96, 26, 2);
  if (!p.length) return '<span class="nc">—</span>';
  return `<svg width="96" height="26" viewBox="0 0 96 26" aria-hidden="true"><path d="${smooth(p)}" fill="none" stroke="${color}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
function hbarChart(o) {
  const W = o.W || 600;
  const n = o.labels.length;
  const pair = !!o.bars2;
  const rowH = pair ? 32 : 24;
  const top = 4;
  const H = top + n * rowH + 24;
  const CW = 6.4; // average width of a 12px label character
  const lim = Math.max(8, Math.min(40, Math.floor((0.45 * W - 12) / CW)));
  const cut = t => { const v = String(t); return v.length > lim ? `${v.slice(0, lim - 1)}…` : v; };
  const lw = Math.min(0.45 * W, Math.max(40, ...o.labels.map(t => cut(t).length * CW)) + 12);
  const x0 = lw + 8;
  const x1 = W - 60;
  const L = [...o.bars, ...(o.bars2 || [])].filter(v => !nz(v));
  const lm = niceMax(Math.max(1e-9, ...L));
  const X = v => x0 + (Math.max(0, v) / lm) * (x1 - x0);
  const yb = top + n * rowH;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria)}"><g class="gl">`;
  for (let i = 0; i <= 4; i += 1) { const x = (x0 + ((x1 - x0) * i) / 4).toFixed(1); s += `<line x1="${x}" x2="${x}" y1="${top}" y2="${yb}"/>`; }
  s += '</g><g class="ax" text-anchor="middle">';
  for (let i = 0; i <= 4; i += 1) s += `<text x="${(x0 + ((x1 - x0) * i) / 4).toFixed(1)}" y="${yb + 16}">${esc(o.fmt((lm * i) / 4))}</text>`;
  s += '</g>';
  o.labels.forEach((t, i) => {
    const y = top + i * rowH;
    const cur = o.bars[i];
    const cmp = pair ? o.bars2[i] : null;
    const tip = `${t}: ${o.fmt(cur)}${pair ? ` (comparison ${o.fmt(cmp)})` : ''}`;
    const hc = pair ? 12 : 14;
    s += `<g><title>${esc(tip)}</title><text class="hbl" x="${lw}" y="${(y + rowH / 2 + 4).toFixed(1)}" text-anchor="end">${esc(cut(t))}</text>`;
    if (!nz(cur)) s += `<rect class="hb-cur" x="${x0}" y="${y + 3}" width="${Math.max(0, X(cur) - x0).toFixed(1)}" height="${hc}" rx="3"/><text class="ax" x="${(X(cur) + 5).toFixed(1)}" y="${y + 3 + hc - 2}">${esc(o.fmt(cur))}</text>`;
    if (pair && !nz(cmp)) s += `<rect class="b-cmp" x="${x0}" y="${y + 3 + hc + 2}" width="${Math.max(0, X(cmp) - x0).toFixed(1)}" height="${rowH - hc - 9}" rx="2"/>`;
    s += '</g>';
  });
  return `${s}</svg>`;
}
function donutSvg(rows, total, totalLabel, fmt, colors = SERIES) {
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
    s += `<path class="dn" data-i="${i}" d="M${p(R, a0)} A${R},${R} 0 ${big} 1 ${p(R, a1)} L${p(r, a1)} A${r},${r} 0 ${big} 0 ${p(r, a0)} Z" fill="${colors[i % colors.length]}" stroke="${C.stroke}" stroke-width="2.5"><title>${esc(row.name)}: ${esc(fmt(row.v))} · ${(frac * 100).toFixed(1)}%</title></path>`;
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
      s += `<rect x="${(x0 + step * (i + 0.5) - bw / 2).toFixed(1)}" y="${(y0 - acc * (y0 - y1) - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${se.color}" stroke="${C.stroke}" stroke-width="1"><title>${esc(o.labels[i])} · ${esc(se.name)}: ${(100 * v).toFixed(1)}%</title></rect>`;
      acc += v;
    });
  });
  s += '<g class="ax" text-anchor="middle">';
  o.labels.forEach((t, i) => { if (i % every === 0) s += `<text x="${(x0 + step * (i + 0.5)).toFixed(1)}" y="${H - 10}">${esc(t)}</text>`; });
  return `${s}</g></svg>`;
}

// Metrics the Strategic tab adds to M / KPI_F. Revenue is total_revenue_filtered, so it follows the Leads group like
// Leads do; view-through conversions (total_view_through_conversions) have no filtered variant and mix every conversion type.
Object.assign(M, {
  rev: { l: 'Revenue', f: fUsd0, pol: 'up', value: true },
  roas: { l: 'ROAS', f: v => (nz(v) ? NA : x2(v)), pol: 'up', value: true },
  aov: { l: 'Value / conversion', f: fUsd2, pol: 'up', value: true },
  vtc: { l: 'View-through conv.', f: fInt, pol: 'up' },
});
// Table number convention (every table: snapshot, Performance by period, Rows by, ranking, drills, Strategic tables):
// currency of $100 or more with no decimals, below $100 with 2; leads whole, or 1 decimal when fractional (Google Ads);
// CTR / Conv. rate 2 decimals, shares and % change 1 decimal, impressions and clicks whole. Scorecards keep KPI_F
// (compact); tooltips keep full precision through fullF.
const fUsdT = v => (nz(v) ? NA : `$${grp(v, Math.abs(v) >= 100 ? 0 : 2)}`);
const isWhole = v => Math.abs(v - Math.round(v)) < 1e-6;
const fLeadT = v => (nz(v) ? NA : grp(v, isWhole(v) ? 0 : 1));
const M_FULL = Object.fromEntries(Object.keys(M).map(k => [k, M[k].f]));
Object.assign(M_FULL, { spend: v => (nz(v) ? NA : `$${grp(v, 2)}`), rev: v => (nz(v) ? NA : `$${grp(v, 2)}`), leads: v => (nz(v) ? NA : grp(v, isWhole(v) ? 0 : 2)) });
['spend', 'cpc', 'cpm', 'cpl', 'rev', 'aov'].forEach(k => { M[k].f = fUsdT; });
M.leads.f = fLeadT;
const fullF = (k, v) => (M_FULL[k] || M[k].f)(v);
// Change in a table cell: pts for shares and rates, otherwise the table format of the metric.
const absTxtT = (k, v) => { if (nz(v)) return NA; const kd = KPI_F[k].kind; return kd === 'share' || kd === 'rate' ? `${v >= 0 ? '+' : '−'}${Math.abs(100 * v).toFixed(kd === 'rate' ? rateDp(v) : 1)} pts` : `${v >= 0 ? '+' : '−'}${M[k].f(Math.abs(v))}`; };
Object.assign(KPI_F, {
  rev: { f: nf(usdC), kind: 'sum' }, roas: { f: nf(x2), kind: 'ratio' }, aov: { f: nf(usd2), kind: 'ratio' }, vtc: { f: nf(v => (Math.abs(v) >= 1e4 ? numC(v) : grp(v, 0))), kind: 'sum' },
  is: { f: shareF, kind: 'share' }, rl: { f: shareF, kind: 'share' }, bl: { f: shareF, kind: 'share' }, cs: { f: shareF, kind: 'share' },
});
// Conversion 2 metrics (item 8): the same formats, polarity and status rules as their Conversion 1 twins.
const C2_BASE = { leads2: 'leads', cpl2: 'cpl', cvr2: 'cvr', rev2: 'rev', roas2: 'roas' };
Object.entries(C2_BASE).forEach(([k, b]) => { M[k] = { ...M[b] }; KPI_F[k] = KPI_F[b]; M_FULL[k] = M_FULL[b]; });
const baseK = k => C2_BASE[k] || k;
// Glossary: one short line per metric or concept. "Data & definitions" and every ⓘ / metric-name tooltip that repeats a
// definition read these strings, so the wording is identical everywhere.
const GLOSS = {
  src: 'Source: Stokke cross-channel ads data: Google Ads, Facebook Ads, DV360.',
  status: 'Data status: click “Data through …” at the top for the latest date and recent spend of each publisher. The dot turns amber when a publisher is 2 or more days behind or missing; 1 day behind and a low last day are information only. The latest day may be incomplete (reporting lag).',
  gaps: n => `Programmatic gaps: ${n} days missing in Jan 2025 and Jan 2026. Comparisons that overlap them read “Incomplete data”.`,
  range: 'Date range: the period every tab shows. Presets end on the latest day of data. MTD is the default; while the new month has fewer than 7 days of data, the dashboard opens on the previous complete month.',
  compare: 'Comparison: vs previous = the same number of days just before; Last month: the previous complete month; MTD: the same days of the previous month. vs last year = 364 days earlier, so weekdays line up.',
  weeks: 'Weeks run Monday to Sunday everywhere. Month-to-date comparisons (MoM, YoY) use the same day range.',
  mc: 'Media channel: the channel group of each publisher, as in the data.', // set from the data in loadOptions (mcTexts)
  conv: `Conversion 1 and Conversion 2: each counts one or more conversion types, added together. Conversion 1 (${CONV_DEFAULT_TXT.replace(/\.$/, '').replace('The default is', 'by default')}) drives every tab; Conversion 2 is optional and is not used on the Strategic tab. Spend, impressions and clicks are never filtered by them.`,
  cpsum: 'Several conversion types: their conversions and revenue are added up, each type counted on every publisher that reports it. CPA = spend ÷ conversions; ROAS counts only the publishers that report revenue for that conversion in the period.',
  taxpos: 'Taxonomy positions: keep the campaigns whose name has the chosen value at that position. “(no position N)”: the name has no part there. They filter every tab.',
  taxdl: dl => `Delimiter: one setting${dl ? ` (now “${dl}”)` : ''} splits campaign names everywhere: position filters, Rows by, Segment by. Changing it clears the positions.`,
  spend: 'Spend: cost reported by each publisher (DV360 includes platform fees: Total Media Cost).',
  imps: 'Impressions: as reported by each publisher.',
  clicks: 'Clicks: as reported by each publisher.',
  leads: `Conversions: the conversions of the selected conversion types, on every publisher that reports them. ${CONV_OVERLAP}`,
  rev: 'Revenue: conversion value reported with the selected conversions (primary conversion actions only). Most publishers report no revenue (n/a).',
  ctr: 'CTR = clicks ÷ impressions.', cpc: 'CPC = spend ÷ clicks.', cpm: 'CPM = spend ÷ impressions × 1,000.', cpl: 'CPA = spend ÷ conversions.', cvr: 'CVR (conversion rate) = conversions ÷ clicks.',
  roas: 'ROAS = revenue ÷ spend of the publishers that report revenue in that period: revenue per $1 of spend (0.47x = $0.47 of revenue for every $1 spent). n/a without revenue.',
  aov: 'Value / conversion = revenue ÷ conversions.',
  vtc: 'View-through conv.: conversions after an ad view, all conversion types (not only the selected ones).',
  is: 'Impr. share = impressions ÷ eligible impressions. Paid Search only.',
  rl: 'Lost IS (rank) = impressions lost to ad rank ÷ eligible impressions. Paid Search only.',
  bl: 'Lost IS (budget) = impressions lost to budget ÷ eligible impressions. Paid Search only.',
  cs: 'Click share = clicks ÷ clicks available. Paid Search only.',
  ratios: 'Ratios come from summed totals, never from an average of rows.',
  na: 'n/a means no data or a zero denominator.',
  badges: 'Status badges: Material at a 10% or larger change (with at least 500 clicks), Increased or Decreased from 2%. Shares: 5 / 1 pts. Spend, impressions and clicks are never green or red.',
};
// Metric-name tooltips (Overview and Strategic cards): one short hint each. The full definitions are the GLOSS lines in
// "Data & definitions".
const STR_DEF = {
  spend: 'What the publishers charged for the period.',
  imps: 'How many times the ads were shown.',
  clicks: 'How many times the ads were clicked.',
  leads: `Conversions of Conversion 1. ${CONV_DEFAULT_TXT} See Data & definitions.`,
  rev: 'Conversion value reported with the selected conversions. Most publishers report none (n/a).',
  ctr: 'Share of impressions that got a click.',
  cpc: 'Average cost of one click.',
  cpm: 'Cost of 1,000 impressions.',
  cpl: 'Average cost of one conversion (CPA). Lower is better.',
  cvr: 'Share of clicks that became a conversion.',
  roas: 'Revenue per $1 of spend (0.47x = $0.47 of revenue for every $1 spent).',
  aov: 'Average revenue per conversion.',
  vtc: 'Conversions after someone saw an ad without clicking it.',
  is: 'Share of the impressions the ads could have had that they got. Paid Search only.',
  rl: 'Impressions missed because of ad rank. Paid Search only.',
  bl: 'Impressions missed because the budget ran out. Paid Search only.',
  cs: 'Share of the available clicks that the ads got. Paid Search only.',
};
const SHARE_KEYS = ['is', 'rl', 'bl', 'cs'];
const RATE_KEYS = ['ctr', 'cvr'];
// Metrics measured on conversions: the Keyword and Search Term grains carry no conversions, so they read n/a there.
const STR_CONV = ['leads', 'cpl', 'cvr', 'rev', 'roas', 'aov', 'vtc'];
const strAxis = k => (SHARE_KEYS.includes(k) || RATE_KEYS.includes(k) ? (v => pct(v, 1)) : k === 'leads' ? intAx : k === 'roas' ? (v => (nz(v) ? '' : `${v.toFixed(1)}x`)) : KPI_F[k].f);
// The additive sums the tab reads, on the AdGroup grain. Every ratio is rebuilt from them, so segments and weeks add up.
const STR_F = { rev: f('total_revenue_filtered'), elig: f('coverage_eligible_impressions'), lr: f('total_search_lost_is_rank'), lb: f('total_search_lost_is_budget'), vtc: f('total_view_through_conversions'), ac: f('total_available_clicks') };
const STR_FIELDS = [...Object.values(SUMF), ...Object.values(STR_F)];
// Measure fields: everything else in a query's field list is a dimension (q2 groups its twin by those).
const MEASURES = new Set([...Object.values(SUMF), ...Object.values(STR_F), ...Object.values(SHAREF)]);
// The coverage sums the Overview scorecards and the Paid Search drill add to their queries (same fields as the Strategic tab).
const COV_FIELDS = [STR_F.elig, STR_F.lr, STR_F.lb];
// Adds the coverage sums of row r to o; Paid Search impressions only when the row is Paid Search delivery (segSumsOf rule).
const covOf = (o, r, search) => { o.elig = num(r[STR_F.elig]) || 0; o.lr = num(r[STR_F.lr]) || 0; o.lb = num(r[STR_F.lb]) || 0; o.sImps = search ? o.imps : 0; return o; };
const zeroSeg = () => ({ spend: 0, imps: 0, clicks: 0, leads: 0, rev: 0, elig: 0, lr: 0, lb: 0, vtc: 0, ac: 0, sImps: 0, sClicks: 0, leads2: 0, rev2: 0 });
const addSums = (a, b) => { Object.keys(a).forEach(k => { a[k] += b[k]; }); return a; };
const segSumsOf = r => {
  const n = fld => num(r[fld]) || 0;
  const search = r[f('media_channel')] === PAID_SEARCH;
  const o = zeroSeg();
  SUM_KEYS.forEach(k => { o[k] = n(SUMF[k]); });
  Object.entries(STR_F).forEach(([k, fld]) => { o[k] = n(fld); });
  o.sImps = search ? o.imps : 0;
  o.sClicks = search ? o.clicks : 0;
  o.leads2 = n('__l2'); // Conversion 2, from the twin query (q2)
  o.rev2 = n('__r2');
  return o;
};
// Shares divide Paid Search impressions and clicks only (sImps, sClicks), so they never mix in social or programmatic
// delivery; a segment with no Paid Search delivery has elig = 0 and reads n/a.
const SEG_OF = {
  spend: x => x.spend, imps: x => x.imps, clicks: x => x.clicks, leads: x => x.leads, rev: x => (x.rev > 0 ? x.rev : null),
  ctr: x => div(x.clicks, x.imps), cpc: x => div(x.spend, x.clicks), cvr: x => div(x.leads, x.clicks), cpl: x => div(x.spend, x.leads),
  roas: x => (x.rev > 0 ? div(x.rev, x.spend) : null), aov: x => (x.rev > 0 ? div(x.rev, x.leads) : null),
  cpm: x => { const v = div(x.spend, x.imps); return v == null ? null : 1000 * v; },
  is: x => div(x.sImps, x.elig), rl: x => div(x.lr, x.elig), bl: x => div(x.lb, x.elig), cs: x => div(x.sClicks, x.ac), vtc: x => x.vtc,
  leads2: x => x.leads2, rev2: x => (x.rev2 > 0 ? x.rev2 : null), cpl2: x => div(x.spend, x.leads2), cvr2: x => div(x.leads2, x.clicks), roas2: x => (x.rev2 > 0 ? div(x.rev2, x.spend) : null),
};
// Metric Set: the six metrics of the snapshot and of each segment row (Leads and CPL stand in for Conversions and CPA).
const METRIC_SETS = [
  { v: 'core', l: 'Core', keys: ['spend', 'clicks', 'leads', 'cpl', 'roas', 'is'] },
  { v: 'traffic', l: 'Traffic', keys: ['spend', 'imps', 'clicks', 'ctr', 'cpc', 'cpm'] },
  { v: 'conversion', l: 'Conversion', keys: ['clicks', 'leads', 'cvr', 'cpl', 'vtc', 'spend'] },
  { v: 'value', l: 'Value', keys: ['spend', 'rev', 'roas', 'leads', 'aov', 'cpl'] },
  { v: 'coverage', l: 'Coverage', keys: ['is', 'rl', 'bl', 'cs', 'imps', 'clicks'] },
];
const POSITIONS = Array.from({ length: 10 }, (_, i) => ({ v: String(i + 1), l: `Position ${i + 1}` }));
const SEG_DIMS = { media_channel: 'Media Channel', publisher: 'Publisher' };
const SEG_BY = [...Object.entries(SEG_DIMS).map(([v, l]) => ({ v, l })), ...POSITIONS];
const DELIMITERS = [{ v: '_', l: 'Underscore  _' }, { v: '-', l: 'Hyphen  -' }];
const okDelim = dl => (DELIMITERS.some(d => d.v === dl) ? dl : '_'); // a removed delimiter (e.g. the old "|") falls back to "_"
// "Breakdown by" of the metric detail. `seg`: built from the campaign rows already loaded for the segments, so the rows
// add up to the scorecard. The others are queried live; Keyword and Search Term read their own grain (Paid Search only).
const BD_DIMS = [
  { v: 'campaign', l: 'Campaign', seg: true }, { v: 'publisher', l: 'Publisher', seg: true }, { v: 'media_channel', l: 'Media Channel', seg: true },
  { v: 'ad_group', l: 'Ad group', dims: ['ad_group', 'campaign'], gran: GRAN }, { v: 'device', l: 'Device', dims: ['device_group'], gran: GRAN },
  ...POSITIONS.map(p => ({ v: `pos${p.v}`, l: p.l, seg: true, pos: p.v })),
  { v: 'keyword', l: 'Keyword', dims: ['keyword'], gran: 'Keyword', search: 'Paid Search only' },
  { v: 'term', l: 'Search term', dims: ['search_term'], gran: 'Search Term', search: 'Paid Search only, Google Ads', google: true },
];
const LONG_BD = ['campaign', 'ad_group', 'keyword', 'term'];
const BD_DIM = v => BD_DIMS.find(x => x.v === v) || BD_DIMS[0];
const toneOf = (d, lower, thr = 0.1) => {
  if (d == null || !Number.isFinite(d)) return 'flat';
  const better = lower ? -d : d;
  return better >= thr ? 'good' : better <= -thr ? 'bad' : 'flat';
};
const chgOf = (a, b) => (nz(a) || nz(b) || !b ? null : (a - b) / Math.abs(b));
const chgTxt = d => (d == null ? '—' : `${d >= 0 ? '▲' : '▼'} ${Math.abs(100 * d).toFixed(1)}%`);
const IS_WEIGHT_NOTE = 'Shares are weighted by eligible impressions, so a high-volume week moves the period value more than the bars suggest.';
// Date range presets (was the Strategic tab's own list; now the date range bar of every tab). They end on the latest
// day of data. 30D and Last month were added to match Reporting Suite Stokke's bar; Last 14 days and Last complete
// week stay defined but are not offered as pills.
const monOf = t => t - ((dowOf(t) + 6) % 7) * DAY; // the Monday that starts t's week
const strPresets = end => {
  const d = new Date(end);
  const lwEnd = lastSun(end);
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
};
const STR_WEEKS = 12; // complete Monday–Sunday weeks behind the sparklines and the coverage chart (as in the source dashboard)

// ---------- Nov 23 feedback (Annabel / John), item 1: one date range bar for every tab, Overview scorecards and snapshot.
const DEFAULT_RANGE = 'mtd';
// Start of a month (rule of the Stokke Pacing dashboard, OVERVIEW_MIN_DAYS): while the month of the latest data has fewer
// than MONTH_MIN_DAYS days of data, the dashboard opens on the previous complete month (Last month) instead of MTD, and the
// snapshot's month row shows that complete month. A one-day month would read as a false alarm.
const MONTH_MIN_DAYS = 7;
const monthName = ms => new Date(ms).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
const monthRule = end => {
  const d = new Date(end);
  const cur = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
  const days = Math.round((end - cur) / DAY) + 1;
  return { on: days < MONTH_MIN_DAYS, days, cur, prev: Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1), prevEnd: cur - DAY };
};
// The comparison window of "vs previous". Month presets compare months, as the Pacing dashboard does: Last month against
// the previous complete month; MTD against the same days of the previous month (capped at its last day). Every other
// range: the same number of days right before.
const prevWin = (range, s, n) => {
  const d = new Date(s);
  if (range === 'lm' || range === 'mtd') {
    const ps = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1);
    const pe = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 0);
    return range === 'lm' ? [ps, pe] : [ps, Math.min(ps + (n - 1) * DAY, pe)];
  }
  return [s - n * DAY, s - DAY];
};
const RANGE_PILLS = [['l7', '7D'], ['l28', '28D'], ['l30', '30D'], ['l90', '90D'], ['mtd', 'MTD'], ['qtd', 'QTD'], ['ytd', 'YTD'], ['lm', 'Last month'], ['custom', 'Custom']];
const CMP_PILLS = [{ v: 'prev', l: 'vs previous' }, { v: 'yoy', l: 'vs last year' }, { v: 'none', l: 'none' }];
// The window of the bar: the Strategic tab's strWin logic, moved out so every tab shares it. Presets end on the latest day
// of data; Custom uses its own From and To. The start never goes before the first day of data.
const winOf = (a, meta) => {
  const P = strPresets(meta.dataEnd);
  let s;
  let e;
  if (a.range === 'custom' && a.cs != null && a.ce != null) { s = a.cs; e = a.ce; } else { const p = P[a.range] || P[DEFAULT_RANGE]; s = p.s; e = p.e; }
  s = Math.max(s, meta.dataMin);
  const n = Math.round((e - s) / DAY) + 1;
  let cmp = null;
  let why = '';
  if (a.compare === 'prev') {
    const g = prevWin(a.range === 'custom' ? 'custom' : a.range, s, n);
    if (g[0] >= meta.dataMin) cmp = g; else why = 'Requires more history before the selected range';
  } else if (a.compare === 'yoy') {
    const g = [s - 364 * DAY, e - 364 * DAY];
    if (g[0] >= meta.dataMin) cmp = g; else why = 'Requires a full year of history for this selection';
  }
  return { s, e, n, cur: [s, e], cmp, why };
};
// Efficiency metric of the Overview cards and Performance snapshot. CPL is the app's name for CPA with the Leads conversion.
const EFF_OPTS = ['cpl', 'roas'];
const ROAS_NA_NOTE = 'No revenue is tracked for this selection, so ROAS is n/a.';
// Performance snapshot: Total only (default), or split by the segments of the Strategic tab; at most SNAP_MAX segments.
const SNAP_BY = [{ v: 'total', l: 'Total only' }, ...SEG_BY];
const SNAP_MAX = 12;
// "Nov 15 – Nov 21, 2026": the dates of a snapshot row.
const rgDash = g => `${lab(g[0])}${new Date(g[0]).getUTCFullYear() !== new Date(g[1]).getUTCFullYear() ? `, ${new Date(g[0]).getUTCFullYear()}` : ''} – ${labY(g[1])}`;
// The segment of a campaign row (Media Channel, Publisher, or the part of the campaign name at a position).
// Shared by the Strategic segments and the Overview Performance snapshot.
const segKeyFn = (by, dl) => {
  const sf = SEG_DIMS[by] ? f(by) : null;
  const pos = parseInt(by, 10) - 1;
  const byName = c => { const part = String(c || '').split(dl)[pos]; return part != null && part.trim() !== '' ? part.trim() : `(no position ${by})`; };
  return { byName, keyOf: r => (sf ? (r[sf] == null || r[sf] === '' ? '(none)' : String(r[sf])) : byName(r[f('campaign')])) };
};

// ---------- Nov 23 feedback, item 3: taxonomy position filters (generic, position-based; one delimiter for the whole app).
// A campaign-name position cannot be a Looker filter, so the app resolves the selected positions to the matching campaign
// names and sends them as one exact-match campaign filter (the same idea as conversion_key_filter for the Leads group).
// Looker string filters: "%" and "_" are wildcards, "," separates values, '"' quotes and a leading "-" negates; "^" escapes.
const exactEsc = v => String(v).replace(/([\^,%_"])/g, '^$1').replace(/^-/, '^-');
// One campaign name as an exact filter value. Looker trims filter values, so a name with leading or trailing whitespace is
// sent as a pattern (% in place of the whitespace), and only when no other known name matches that pattern.
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const exactCamp = (name, all) => {
  if (name == null) return 'NULL';
  const s = String(name);
  const t = s.trim();
  if (t === '') return 'EMPTY';
  if (t === s) return exactEsc(s);
  const lead = s !== s.trimStart();
  const trail = s !== s.trimEnd();
  const re = new RegExp(`^${lead ? '[\\s\\S]*' : ''}${reEsc(t)}${trail ? '[\\s\\S]*' : ''}$`);
  const clash = all.some(o => o != null && String(o) !== s && re.test(String(o)));
  return clash ? exactEsc(t) : `${lead ? '%' : ''}${exactEsc(t)}${trail ? '%' : ''}`;
};
// The part of a campaign name at position i (0-based), trimmed; null when missing or empty.
const partOf = (name, dl, i) => { const p = String(name || '').split(dl)[i]; return p != null && p.trim() !== '' ? p.trim() : null; };
const noPos = n => `(no position ${n})`;
const TAX_NONE = '(no campaign matches the taxonomy filters)';
const MAX_POS = 10;
// Performance by period, "Rows by": Date (the period rows of today) or a dimension. Positions are added from the data.
const PROW_DIMS = [
  { v: 'date', l: 'Date' },
  { v: 'media_channel', l: 'Media Channel', field: 'media_channel', drill: 'media_channel' },
  { v: 'publisher', l: 'Publisher', field: 'publisher', drill: 'publisher' },
  { v: 'channel', l: 'Campaign Type', field: 'channel', drill: 'ctype' },
  { v: 'device_group', l: 'Device', field: 'device_group', drill: 'device' },
  { v: 'campaign', l: 'Campaign', field: 'campaign', drill: 'campaign' },
];
const PROW_TOP = 10; // values drawn in the chart when Rows by is a dimension
// Default sort of the sortable tables that do not start on spend.
const SORT_DEF = { pdim: { k: 'spend', dir: -1 }, pdate: { k: '__date', dir: 1 } };

// Long descriptions of tiles and controls: "Data & definitions" only (the tooltips are the short INFO hints).
const TILE_DEFS = {
  range: `${GLOSS.range} Custom uses its own From and To dates.`,
  compare: `${GLOSS.compare} none: no comparison.`,
  add: 'Add up to 3 secondary scorecards: CPC, CPM, and, with Channel = Paid Search, Lost IS (rank) and Lost IS (budget). They use the same formulas as the Strategic tab.',
  snap: 'Spend, conversions and CPA or ROAS for the last three complete weeks (Monday to Sunday) and the month to date, ending on the latest day of data, with week-over-week % changes. They follow the filters in the bar but not the date range. Ratios come from the summed totals and read n/a when the denominator is 0.',
  snapBy: 'Total only, or one block per media channel, publisher or part of the campaign name (the segments of the Strategic tab).',
  mc: GLOSS.mc,
  pub: 'Publisher (ad platform).',
  ctype: 'Campaign type as each publisher reports it, e.g. Search, Performance Max, Paid Social, Real-time bidding.',
  dev: 'Device normalised across publishers. LinkedIn and Reddit have no device split and read Mixed.',
  conv: `${GLOSS.conv} ${GLOSS.leads}`,
  pace: 'Spend from the first day of the month of the range’s last day to that day, for the filters in the bar. Projected EOM = spend to date + the average daily spend of the last 7 days ending on that day × the days left in the month after it (no days left: spend to date). Month elapsed = days through the last day of the range over the days in the month. No budget target is stored yet, so nothing is judged.',
  trend: 'Total spend per complete week (bars, left axis) and the selected metric per media channel (lines, right axis). Ratios are computed from each week’s summed totals.',
  ddtrend: 'Any metric per bucket as columns (left axis), against the comparison chosen in the date range bar, paired with any other metric as a line on the right axis. Ratios come from each bucket\'s summed totals; ROAS counts only the publishers that report revenue in the period. Buckets are aligned by position.',
  rank: 'Every campaign with delivery in the date range, against the comparison chosen in the bar. Impression share and lost IS exist only for Paid Search, so their columns appear only with Channel = Paid Search; click share is on the Strategic tab and in the drills. Select a row to follow that campaign in the trend.',
  segby: 'Media Channel (default), Publisher, or a part of the campaign name (split on the delimiter set in Taxonomy). Every visual of this tab follows it.',
  tax: 'Taxonomy filters: filter every tab by a part (position) of the campaign name, split on one shared delimiter.',
  taxdl: GLOSS.taxdl(''),
  taxpos: GLOSS.taxpos,
  prow: 'Date: one row per period, as before. A dimension: one row per value for the latest period of the Day / Week / Month toggle against the period before, with a Total row. Click a column header to sort.',
  pkpi: `The Strategic window against the comparison window: value, absolute change, percent change and status. The Metric Set switches which six metrics are shown, in the same order as the segment rows. Click a card to break that metric down across every segment. ${GLOSS.badges}`,
  sdetail: 'The selected metric, filtered to the segment you clicked (from a Pacing snapshot card: every segment), broken down by the dimension you choose. Ratios are rebuilt from summed totals. Campaign, Publisher, Media Channel and the positions come from the same campaign rows as the scorecards, so they add up to the scorecard; Ad group and Device are queried live. Keyword and Search term exist for Paid Search only and carry no conversions, so conversion-based metrics read n/a there.',
  scov: `Impression share, lost to rank and lost to budget add up to the eligible impressions, as the model defines them. Paid Search only. ${IS_WEIGHT_NOTE}`,
};
const INFO = {
  range: 'The period every tab shows. Presets end on the latest day of data.',
  compare: 'What the period is compared with: the period just before, or the same days last year.',
  add: 'Add up to 3 extra scorecards. Lost IS needs Channel = Paid Search.',
  eff: 'Show efficiency as CPA (cost per conversion) or ROAS (revenue per $1 of spend).',
  snap: 'Spend, conversions and efficiency for the last three complete weeks and the month to date. Ignores the date range.',
  snapBy: 'Show the total only, or one block per channel, publisher or campaign name part.',
  mc: 'The channel group of each publisher. See Data & definitions.', // set from the data in loadOptions (mcTexts)
  pub: 'The ad platform that ran the campaign.',
  ctype: 'Campaign type as each publisher names it, such as Search or Performance Max.',
  dev: 'Device type. LinkedIn and Reddit have no device split and show Mixed.',
  c1: `One or more conversion types, added together (the same list as the Pacing dashboard). ${CONV_OVERLAP} Spend, impressions and clicks never change.`,
  c2: 'Optional second conversion, shown next to Conversion 1. Not used on the Strategic tab.',
  pace: 'Spend so far this month and the projected end-of-month spend. No budget target is set yet.',
  trend: 'Weekly spend (bars) and the selected metric for each media channel (lines).',
  ddtrend: 'One metric per period against the comparison, with a second metric as a line.',
  rank: 'Every campaign with delivery in the period, against the comparison. Select a row to follow it in the trend.',
  segby: 'Split this tab by media channel, publisher or a part of the campaign name.',
  tax: 'Filter every tab by parts of the campaign name.',
  taxdl: 'The character that splits campaign names into positions. Changing it clears the positions.',
  taxpos: 'Keep only campaigns whose name has this value at this position.',
  prow: 'One row per period, or one row per value of a dimension for the latest period.',
  pkpi: 'Each metric for the window against the comparison. Click a card to see it by segment.',
  sdetail: 'The selected metric for the clicked segment, broken down by the dimension you choose.',
  scov: 'Impressions won, lost to ad rank and lost to budget, as shares of the eligible impressions. Paid Search only.',
};

// ===== ASK THE DATA — ported from reporting-suite-checkr (apps/reporting-suite-checkr/app.js, DTB-149) =====
// Same agent, same chat flow, same look as the Pacing dashboard's "✦ Ask the data" tab. Adapted here: the context line
// (this app's filter bar, Conversion 1 / Conversion 2), the tab an answer links to, and the suggested questions.
// The chat only runs when this app is built as a Looker extension (build/build_extension.py sets askHooks); in the local
// preview or in a db:: Data App tile the tab shows a note instead.
// Conversational Analytics agent "Ask the data – Stokke – Campaign Deep Dive" (model stokke_pacing, explore stokke_pacing_looker_dtable; knows media_channel and conversion_key_filter).
const AGENT_ID = 'ecd081f174d6495f8fa05e4b3e11d079';
// Set to false to hide the tab; the chat code does not depend on it.
const SHOW_ASK = true;
// Standard responses (DTB-149), CLIENT-level: approved questions and answers provided by the Media team. PENDING: none
// received yet, so the list is empty and nothing about it is sent to the agent (same placeholder as the Pacing app).
const STANDARD_RESPONSES = [];
// Deep links from answers: the link switches tab inside the app and applies the selection the question was asked with
// (same window). This app has no URL-parameter reader, so the href is the dashboard's own URL.
const ASK_HREF = 'https://looker.deptagency.com/dashboards/85';
const TAB_LABELS = { overview: 'Overview', period: 'Performance by period', deep: 'Campaign Deep Dive', strategic: 'Strategic', ask: 'Ask the data' };
// Which tab an answer links to. 1) The fields the agent's query returned, when the response carries them: campaign-level
// dimensions -> Campaign Deep Dive; day / week / month dimensions -> Performance by period; media channel or publisher ->
// Strategic. 2) Otherwise the question: daily / weekly / monthly / trend -> Performance by period; campaigns, ad groups,
// keywords, search terms, devices -> Campaign Deep Dive; segments, publishers, media channels -> Strategic.
// 3) Unclear (totals for a period) -> Overview: every tab here shares the same filter bar.
const SRC_DEEP_FIELDS = ['campaign', 'account', 'channel', 'ad_group', 'keyword', 'search_term', 'match_type', 'match_type_label', 'device', 'device_group', 'device_label', 'query_intent'];
const SRC_PERIOD_FIELDS = ['date_date', 'date_week', 'date_month', 'date_quarter', 'date_year', 'date_day_of_week', 'week_start_date'];
const SRC_STRAT_FIELDS = ['media_channel', 'publisher'];
const SRC_TEXT = [
  ['period', /\b(daily|weekly|monthly|by day|by week|by month|day by day|week by week|month by month|week over week|wow|day of week|weekdays?|trends?|trending)\b/i],
  ['deep', /\b(campaigns?|ad ?groups?|keywords?|search terms?|devices?|match types?|campaign types?)\b/i],
  ['strategic', /\b(segments?|metric sets?|publishers?|media channels?|channels?|platforms?|positions?|meta|linkedin|reddit|dv360|google ads|microsoft ads)\b/i],
];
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
const AGENT_NAME = "Ask the data – Stokke – Campaign Deep Dive";
const ASK_SUGGESTIONS = [
  "How did spend, conversions and cost per conversion change vs the comparison period?",
  "Which campaigns drove the most conversions, and at what cost per conversion?",
  "How did conversions and cost per conversion trend week by week over the last 8 weeks?",
  "Which publishers or media channels explain the change in cost per conversion?",
];
const PUBLISHERS_TEXT = "Google Ads, Meta, DV360";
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
// ===== end ASK THE DATA (constants and helpers) =====

export class MediaDeepDiveStokkeApp extends DataApp {
  static properties = {
    tab: { type: String },
    applied: { type: Object },
    opts: { type: Object },
    d: { type: Object },
    meta: { type: Object },
    vc: { type: Object },
    boot: { type: String },
    busy: { type: Number },
    dark: { type: Boolean },
    menu: { type: Object },
    modal: { type: Object },
    legendOff: { type: Object },
    sg: { type: Object },
    eff: { type: String },
    snap: { type: Object },
    extra: { type: Array },
    addOpen: { type: Boolean },
    taxOpen: { type: Boolean },
    stat: { type: Object },
    statOpen: { type: Boolean },
    fbCompact: { type: Boolean },
    cp: { type: Object }, // the open conversion picker (see CONVERSION PICKER)

    // Ask the data (ported from reporting-suite-checkr)
    chat: { type: Array },
    chatBusy: { type: Boolean },
    draft: { type: String },
    agentName: { type: String },
  };

  // Set by the Looker extension build: { getCoreSDK, whenSdkReady, getExtensionSDK, vegaEmbed, expressionInterpreter }.
  // A Data App tile can only run queries, so without these the Ask the data tab shows a note instead of the chat.
  static askHooks = null;

  constructor() {
    super();
    this.lookerModel = 'stokke_pacing';
    this.explore = EXPLORE;
    this.tab = 'overview';
    try { const t = new URLSearchParams(window.location.search).get('tab'); if (['overview', 'period', 'deep', 'strategic'].includes(t)) this.tab = t; } catch (e) { /* first tab */ }
    this.applied = null;
    this.opts = { mcs: [], pubs: [], pubByMc: {}, ctypes: [], brands: [], devs: [], progTypes: [], types: [], actKeys: [], camps: [] };
    this.convDef = []; // the default conversion (shared CONVERSIONS block), set once at boot
    this.cp = null;
    this.menu = null;
    this.modal = null;
    this.legendOff = {}; // chart:series → hidden. Everything starts visible.
    this.d = {};
    this.meta = { dataMin: 0, dataEnd: 0, gaps: [] };
    this.vc = { gran: 'Day', prow: 'date', trendMetric: 'cpl', ddA: 'spend', ddB: 'cpl', ddGrain: 'Day', rankCmp: 'spend', focus: null, sort: {}, all: {} };
    // Strategic tab state: segmentation, Metric Set, the open metric detail (sel) and its window.
    // Its window now comes from the date range bar (this.win); it no longer keeps its own range or comparison.
    this.sg = { position: 'media_channel', metricSet: 'core', sel: null, by: 'campaign' };
    this.eff = 'cpl'; // Overview efficiency metric: 'cpl' (CPA) or 'roas'
    this.extra = []; // Overview secondary scorecards (SEC_METRICS keys, at most SEC_MAX); none by default, kept for the session
    this.addOpen = false; // the "+ Add metrics" list is open
    this.snap = { by: 'total' }; // Performance snapshot rows: SNAP_BY value (the delimiter is the shared applied.dl)
    this.taxOpen = false; // the Taxonomy row of the filter bar is expanded
    this.autoMonth = false; // the dashboard opened on Last month because the current month has too few days (monthRule)
    this.stat = null; // data status by publisher (loadStatus); ignores the filter bar and the date range
    this.statOpen = false;
    this.stok = 0;
    this.boot = 'loading';
    this.busy = 0;
    this.qc = new Map();
    this.tok = 0;
    this.dtok = 0;
    this.dark = false;
    // Ask the data (ported from reporting-suite-checkr)
    this.chat = [];
    this.chatBusy = false;
    this.draft = '';
    this.conversationId = null;
    this.agentName = AGENT_NAME;
    this.agentNameRead = false;
    // Loading state: loader name -> the run that shows the loader card for it (run(..., true)). Only the card reads it.
    this.ldPend = new Map();
    try { this.dark = new URLSearchParams(window.location.search).get('theme') === 'dark'; } catch (e) { /* stays light */ }
  }

  connectedCallback() {
    super.connectedCallback();
    this._key = e => { if (e.key === 'Escape') { this.menu = null; this.modal = null; this.statOpen = false; this.cp = null; } };
    this._click = e => {
      if (this.menu && !e.target.closest('.ss-menu')) this.menu = null;
      if (this.addOpen && !e.target.closest('.md-add')) this.addOpen = false;
      if (this.statOpen && !e.target.closest('.md-stat')) this.statOpen = false;
      if (this.cp && !e.target.closest('.cp')) this.cp = null;
      this.querySelectorAll('.ss-dd.open').forEach(d => { if (!d.contains(e.target)) this.ddClose(d); });
    };
    // Dropdown handlers (see dd), as in the Pacing dashboard: one set for every dropdown, found from the event target.
    const ddOf = el => el.closest('.ss-dd');
    this._ddBtnClick = e => { e.preventDefault(); const root = ddOf(e.currentTarget); if (root.classList.contains('open')) this.ddClose(root); else this.ddOpen(root); };
    this._ddDown = e => e.preventDefault(); // keep the focus on the button while the mouse picks
    // preventDefault also stops the wrapping <label> from forwarding the click to the button (which would reopen the list).
    this._ddListClick = e => { e.preventDefault(); const li = e.target.closest('li[role="option"]'); if (li) this.ddPick(ddOf(li), +li.dataset.i); };
    this._ddMove = e => { const li = e.target.closest('li[role="option"]'); const root = li && ddOf(li); if (root && this.ddEnabled(li) && root._act !== +li.dataset.i) { const pop = root.querySelector('.ss-dd-pop'); const y = pop.scrollTop; this.ddSetAct(root, +li.dataset.i); pop.scrollTop = y; } };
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
    // A page (or table) scroll or a resize closes the open list, as a native select does; scrolling inside the list does not.
    this._ddScroll = e => { const t = e.target; if (t && t.closest && t.closest('.ss-dd-pop, .md-statp')) return; this.ddCloseAll(); if (this.statOpen) this.statOpen = false; };
    this._ddResize = () => this.ddCloseAll();
    window.addEventListener('scroll', this._ddScroll, true);
    window.addEventListener('resize', this._ddResize);
    window.addEventListener('keydown', this._key);
    window.addEventListener('click', this._click);
    this._ro = new ResizeObserver(() => { cancelAnimationFrame(this._raf); this._raf = requestAnimationFrame(() => this.drawCharts()); });
    this._ro.observe(this);
    // One floating (i) tooltip for the whole app, as in the Pacing dashboard (Reporting Suite Stokke): shown on hover and on
    // keyboard focus of an (i); a click or tap on an (i) shows it and does nothing else (captured, so the card, row or
    // dropdown around the icon does not also react). Esc, a mouse-out or a blur hides it; scroll and resize re-place it.
    this._tipOver = e => {
      const a = e.target.closest?.('.ss-info');
      if (a && this.contains(a)) this.tipShow(a);
    };
    this._tipOut = e => {
      const a = this._tipAnchor;
      if (a && (e.target === a || a.contains(e.target) || e.target.contains?.(a)) && !a.contains(e.relatedTarget)) this.tipHide();
    };
    this._tipMove = () => { if (this._tipAnchor) this.tipPlace(); };
    this._tipEsc = e => { if (e.key === 'Escape') this.tipHide(); };
    this._tipClick = e => { const a = e.target.closest?.('.ss-info'); if (!a || !this.contains(a)) return; e.preventDefault(); e.stopPropagation(); a.focus?.(); this.tipShow(a); };
    this.addEventListener('click', this._tipClick, true);
    this.addEventListener('mouseover', this._tipOver);
    this.addEventListener('mouseout', this._tipOut);
    this.addEventListener('focusin', this._tipOver);
    this.addEventListener('focusout', this._tipOut);
    window.addEventListener('keydown', this._tipEsc);
    window.addEventListener('scroll', this._tipMove, true);
    window.addEventListener('resize', this._tipMove);
    // Compact sticky filter bar (see fbCheck): one rAF-throttled check per scroll or resize, from any scroller.
    this._fbScroll = () => { cancelAnimationFrame(this._fbRaf); this._fbRaf = requestAnimationFrame(() => this.fbCheck()); };
    window.addEventListener('scroll', this._fbScroll, { capture: true, passive: true });
    window.addEventListener('resize', this._fbScroll);
  }

  disconnectedCallback() {
    window.removeEventListener('keydown', this._key);
    window.removeEventListener('click', this._click);
    window.removeEventListener('scroll', this._ddScroll, true);
    window.removeEventListener('resize', this._ddResize);
    this._ro?.disconnect();
    this.removeEventListener('click', this._tipClick, true);
    this.removeEventListener('mouseover', this._tipOver);
    this.removeEventListener('mouseout', this._tipOut);
    this.removeEventListener('focusin', this._tipOver);
    this.removeEventListener('focusout', this._tipOut);
    window.removeEventListener('keydown', this._tipEsc);
    window.removeEventListener('scroll', this._tipMove, true);
    window.removeEventListener('resize', this._tipMove);
    window.removeEventListener('scroll', this._fbScroll, { capture: true });
    window.removeEventListener('resize', this._fbScroll);
    cancelAnimationFrame(this._fbRaf);
    this.ldStop();
    super.disconnectedCallback();
  }

  // The (i) tooltip of the Pacing dashboard: one position: fixed element at the end of the app (.ss-tipfloat), outside
  // every card, so no card overflow or page edge cuts it. It opens below the icon (30% of it to the left), flips to the
  // left or above when there is no room, and stays 8 px inside the viewport. The text is also the icon's aria-label,
  // so the floating copy is aria-hidden.
  tipShow(anchor) {
    const tip = this.querySelector('.ss-tipfloat');
    if (!tip) return;
    this._tipAnchor = anchor;
    tip.textContent = anchor.dataset.tip || '';
    tip.classList.add('on');
    this.tipPlace();
  }

  tipHide() {
    this._tipAnchor = null;
    this.querySelector('.ss-tipfloat')?.classList.remove('on');
  }

  tipPlace() {
    const a = this._tipAnchor, tip = this.querySelector('.ss-tipfloat');
    if (!tip) return;
    if (!a || !a.isConnected) { this.tipHide(); return; }
    const M = 8, GAP = 7;
    const vw = document.documentElement.clientWidth || window.innerWidth, vh = document.documentElement.clientHeight || window.innerHeight;
    tip.style.left = '0px'; tip.style.top = '0px';
    const r = a.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, cx = r.left + r.width / 2;
    let left = cx - w * 0.3;
    if (left + w > vw - M) left = cx - w * 0.7; // flip: open towards the left
    left = Math.max(M, Math.min(left, vw - M - w));
    let top = r.bottom + GAP;
    if (top + h > vh - M && r.top - GAP - h >= M) top = r.top - GAP - h; // flip: open above
    top = Math.max(M, Math.min(top, vh - M - h));
    tip.style.left = `${Math.round(left)}px`; tip.style.top = `${Math.round(top)}px`;
  }

  // ---------- data access
  q(fields, filters, sorts = [], limit = '500') {
    const key = JSON.stringify([fields, filters, sorts, limit]);
    if (!this.qc.has(key)) {
      const p = this.runQuery({ explore: EXPLORE, fields, sorts, limit, filters }).catch(e => { this.qc.delete(key); throw e; });
      this.qc.set(key, p);
    }
    return this.qc.get(key);
  }

  // Every query: AdGroup grain, the filter bar, and the conversion group through conversion_key_filter.
  filters(extra = {}) {
    const st = this.applied;
    const fl = { ...(this.dashboardFilters || {}), [f('granularity')]: GRAN };
    const set = (k, fld) => { if (st[k]) fl[f(fld)] = lookerValue(st[k]); };
    set('mc', 'media_channel');
    set('pub', 'publisher');
    set('ctype', 'channel');
    set('dev', 'device_group');
    // Conversion 1 (item 8): its exact "Publisher / Conversion_Type" keys (a group's, or the picked actions), each sent as an
    // exact value; an empty set never falls back to every conversion. Conversion 2 rides on twin queries (q2).
    fl[f('conversion_key_filter')] = convFilter(this.convKeys(1));
    // Taxonomy position filters: the matching campaign names, each escaped so it matches exactly one campaign.
    const tf = this.taxFilter();
    if (tf) fl[f('campaign')] = tf;
    return { ...fl, ...extra };
  }

  // Conversion 2 (item 8): the same query, plus a twin that reads only conversions and revenue under Conversion 2's keys
  // (one query carries one conversion_key_filter). The twin groups by the same dimensions and the filter scopes only the
  // _filtered measures, never the rows, so rows match one to one; Conversion 2 comes back on each row as __l2 and __r2.
  async q2(fields, filters, sorts = [], limit = '500') {
    if (!this.c2On) return this.q(fields, filters, sorts, limit);
    const dims = fields.filter(x => !MEASURES.has(x));
    const sortF = sorts.map(x => x.split(' ')[0]).filter(x => !dims.includes(x));
    const [rows, twin] = await Promise.all([
      this.q(fields, filters, sorts, limit),
      this.q([...dims, ...sortF, SUMF.leads, STR_F.rev], { ...filters, [f('conversion_key_filter')]: convFilter(this.convKeys(2)) }, sorts, limit),
    ]);
    const key = r => dims.map(x => r[x] ?? '').join('\u0001');
    const by = new Map();
    twin.forEach(r => { const k = key(r); const o = by.get(k) || { l: 0, r: 0 }; o.l += num(r[SUMF.leads]) || 0; o.r += num(r[STR_F.rev]) || 0; by.set(k, o); });
    return rows.map(r => { const o = by.get(key(r)); return { ...r, __l2: o ? o.l : 0, __r2: o ? o.r : 0 }; });
  }

  // Label of a metric: Conversions and CPA for any conversion (no group wording since 2026-12-18).
  // Conversion 2 metrics read "Conv 2 · …"; short = without that prefix (the cards inside the Conversion 2 block).
  ml(k, short = false) {
    const two = !!C2_BASE[k];
    const b = baseK(k);
    const l = b === 'leads' ? 'Conversions' : b === 'cpl' ? 'CPA' : M[b].l;
    return two && !short ? `Conv 2 · ${l}` : l;
  }

  // ---------- Conversion picker host (see CONVERSION PICKER)
  get c2On() { return !!(this.applied && this.convSel(2).length); }
  // Conversion n checked against the listed types (shared CONVERSIONS block): Conversion 1 falls back to the default,
  // Conversion 2 to none; old values (groups such as "@leads") are dropped.
  convSel(n, a = this.applied) { return convSelOf(a && a[`c${n}`], this.opts.types, n === 1 ? this.convDef : []); }
  convKeys(n) { return convPairs(this.convSel(n), this.opts.types); }
  convLabel(n) { return convWord(this.convSel(n)); }
  convTip(n) { return cpTip(this.convSel(n)); }
  // The picker's list: every listed type (by name) with its conversions in the period.
  cpTypes() {
    const vol = this.d.cvol || new Map();
    return this.opts.types.map(t => ({ v: t.v, pubs: t.pubs, vol: vol.get(t.v) || 0 }));
  }
  cpToggle(id, sel) {
    if (this.cp && this.cp.id === id) { this.cp = null; return; }
    this.cp = { id, q: '', draft: cpEmpty(sel) ? [] : [...sel] };
    this.updateComplete.then(() => {
      const root = this.querySelector(`.cp[data-cp="${id}"]`);
      root?.querySelector('.cp-q')?.focus();
      const pop = root?.querySelector('.cp-pop');
      if (pop && this.cp && pop.getBoundingClientRect().right > document.documentElement.clientWidth - 8) this.cp = { ...this.cp, alignR: true };
    });
  }
  cpHost() {
    return { cp: this.cp, cpSet: v => { this.cp = v; }, cpToggle: (i, sel) => this.cpToggle(i, sel), info: t => this.info(t), fbCompact: this.fbCompact,
      cpTypes: () => this.cpTypes(), cpPeriod: `in ${rgText(this.win.cur)}` };
  }
  // Clearing Conversion 2 puts a trend or ranking selector that showed a Conversion 2 metric back on its default.
  applyConv(n, sel) {
    if (n === 2 && cpEmpty(sel)) {
      const vc = { ...this.vc };
      if (C2_BASE[vc.ddA]) vc.ddA = vc.ddB !== 'spend' ? 'spend' : 'cpl';
      if (C2_BASE[vc.ddB]) vc.ddB = vc.ddA !== 'cpl' ? 'cpl' : 'leads';
      if (['leads2', 'eff2'].includes(vc.rankCmp)) vc.rankCmp = 'spend';
      this.vc = vc;
    }
    this.applyFilter({ [`c${n}`]: cpEmpty(sel) ? (n === 1 ? [...this.convDef] : null) : sel });
  }
  renderConvPickers() {
    const h = this.cpHost();
    const a = this.applied;
    return html`${cpRender(h, 'c1', 'Conversion 1', this.convSel(1, a), { required: true, def: this.convDef, tip: INFO.c1, onApply: v => this.applyConv(1, v) })}
      ${cpRender(h, 'c2', 'Conversion 2', this.convSel(2, a), { required: false, def: null, tip: INFO.c2, onApply: v => this.applyConv(2, v) })}`;
  }

  // Picker list (item 8): the volume of every conversion action in the date range, for the filters of the bar.
  // total_conversions_measure ignores conversion_key_filter, so every action is counted.
  async loadConvVol(tok) {
    const w = this.win;
    const tf = f('conversion_type');
    const pf = f('publisher');
    const mf = f('total_conversions_measure');
    const rows = await this.q([pf, tf, mf], this.filters({ [f('date_date')]: range(w.cur[0], w.cur[1]) }), [`${mf} desc`], '2000');
    if (this.stale(tok)) return;
    const vol = convVolByType(rows, tf, mf); // per type (shared CONVERSIONS block)
    this.setD({ cvol: vol });
  }

  // ---------- Programmatic gaps
  get progInScope() {
    const a = this.applied;
    return (!a.mc || a.mc === PROGRAMMATIC) && (!a.pub || a.pub === 'DV360') && (!a.ctype || this.opts.progTypes.includes(a.ctype));
  }

  incomplete(g, mc = null) {
    if (!g || !this.progInScope || (mc && mc !== PROGRAMMATIC)) return false;
    return this.meta.gaps.some(d => { const t = parse(d); return t >= g[0] && t <= g[1]; });
  }

  // CLIENT CONFIGURATION (Stokke's publishers): the publishers this client runs, as in the media channel definition
  // (GLOSS.mc). A publisher with no row at all in the status window (e.g. a load where DV360 returned nothing) cannot be
  // found in the data, so the data status panel checks it against this list and shows it as "Missing".
  // UPDATE THIS LIST when the app is reused for another client, or when a publisher is retired (otherwise it stays
  // "Missing" and the pill stays amber).
  static EXPECTED_PUBS = [['Google Ads', 'Paid Search'], ['Facebook Ads', 'Paid Social'], ['DV360', 'Programmatic']];

  // ---------- Data status by publisher (the "Data through …" pill): the latest data for the client, whatever the filters
  // and the date range. One query: date × publisher × media channel, spend, over the latest 35 days of data.
  //   Missing: no spend in the latest 7 days of data although spend in the 28 days before.
  //   Behind: its last date with spend is 2 or more days before the latest date of the data.
  //   1 day behind (information): its last date is the day before the latest date (a common reporting lag).
  //   Low last day (information): spend on the latest date under 50% of its average over the 7 days before.
  async loadStatus(gf) {
    const E = this.meta.dataEnd;
    const df = f('date_date');
    const pf = f('publisher');
    const mf = f('media_channel');
    try {
      const rows = await this.q([df, pf, mf, SUMF.spend], { ...gf, [df]: range(E - 34 * DAY, E) }, [`${df} asc`], '5000');
      const by = new Map();
      rows.forEach(r => {
        const pub = r[pf] || '(none)';
        if (!by.has(pub)) by.set(pub, { pub, mcs: new Set(), days: new Map() });
        const x = by.get(pub);
        const sp = num(r[SUMF.spend]) || 0;
        if (r[mf]) x.mcs.add(r[mf]);
        const d = parse(String(r[df]).slice(0, 10));
        x.days.set(d, (x.days.get(d) || 0) + sp);
      });
      const sum = (x, a, b) => { let t = 0; x.days.forEach((v, d) => { if (d >= a && d <= b) t += v; }); return t; };
      const list = [...by.values()].filter(x => sum(x, E - 34 * DAY, E) > 0).map(x => {
        const spendDays = [...x.days.entries()].filter(([, v]) => v > 0).map(([d]) => d);
        const last = Math.max(...spendDays);
        const lastSp = x.days.get(last) || 0;
        const avg7 = sum(x, last - 7 * DAY, last - DAY) / 7;
        const w7 = sum(x, E - 7 * DAY, E - DAY);
        const missing = sum(x, E - 6 * DAY, E) <= 0 && sum(x, E - 34 * DAY, E - 7 * DAY) > 0;
        const lagDays = Math.round((E - last) / DAY);
        const st = missing ? 'Missing' : lagDays >= 2 ? 'Behind' : lagDays === 1 ? '1 day behind' : avg7 > 0 && lastSp < 0.5 * avg7 ? 'Low last day' : 'OK';
        return { pub: x.pub, mc: [...x.mcs].sort().join(', '), last, lastSp, avg7, w7, st };
      });
      MediaDeepDiveStokkeApp.EXPECTED_PUBS.forEach(([pub, mc]) => {
        if (!list.some(x => x.pub === pub)) list.push({ pub, mc, last: null, lastSp: null, avg7: null, w7: 0, st: 'Missing', none: true });
      });
      list.sort((a, b) => a.mc.localeCompare(b.mc) || a.pub.localeCompare(b.pub));
      this.stat = { E, list, w7: [E - 7 * DAY, E - DAY], bad: list.some(x => x.st === 'Missing' || x.st === 'Behind') };
    } catch (e) {
      this.stat = { error: e.message || String(e) };
    }
  }

  renderStatus() {
    const s = this.stat;
    const dot = !s || s.error ? '' : s.bad ? 'warn' : 'ok';
    const tip = !s ? 'Checking the data of each publisher…' : s.error ? 'Data status could not load' : s.bad ? 'A publisher is behind or missing. Click for details.' : 'Every publisher is up to date. Click for details.';
    const cls = { OK: 'ok', 'Low last day': 'info', '1 day behind': 'info', Behind: 'warn', Missing: 'warn' };
    return html`<span class="md-stat"><button type="button" class="ss-live md-statb" aria-expanded=${this.statOpen ? 'true' : 'false'} aria-haspopup="dialog" title=${tip}
        @click=${() => { this.statOpen = !this.statOpen; }}><i class=${dot}></i>Data through ${labY(this.meta.dataEnd)}</button>
      ${this.statOpen ? html`<div class="md-statp" role="dialog" aria-label="Data status by publisher">
        <h4>Data status by publisher</h4>
        ${!s ? html`<p>Loading…</p>` : s.error ? html`<p role="alert">Could not load: ${s.error}</p>` : html`
          <p class="md-statm">Latest data for the client, whatever the filters and the date range. Latest day of data: <b>${labY(s.E)}</b>. Last 7 complete days: <b>${rgText(s.w7)}</b>.</p>
          <div class="md-statt"><table><thead><tr><th class="l">Publisher</th><th class="l">Media channel</th><th>Last date</th><th>Spend that day</th><th title="Average daily spend over the 7 days before the last date">Avg / day, 7 days before</th><th title=${rgText(s.w7)}>Spend, last 7 complete days</th><th class="l">Status</th></tr></thead>
            <tbody class="num">${s.list.map(x => html`<tr><td class="l">${x.pub}</td><td class="l">${x.mc || '—'}</td><td>${x.none ? html`<span title="No data in the last 35 days">none</span>` : lab(x.last)}</td><td title=${x.none ? '' : fullF('spend', x.lastSp)}>${x.none ? '—' : M.spend.f(x.lastSp)}</td><td title=${x.none ? '' : fullF('spend', x.avg7)}>${x.none ? '—' : M.spend.f(x.avg7)}</td><td title=${fullF('spend', x.w7)}>${M.spend.f(x.w7)}</td><td class="l"><span class="md-st ${cls[x.st]}">${x.st}</span></td></tr>`)}</tbody></table></div>
          <p class="md-statn">1 day behind (information only): its last date is ${lab(s.E - DAY)}, the day before the latest day. Behind: its last date is 2 or more days before ${lab(s.E)}. Missing: no spend in the last 7 days although it had spend in the 28 days before, or no data at all for a publisher the client runs. Low last day (information only): spend on ${lab(s.E)} under half of its prior 7-day average; ${LAG_NOTE.charAt(0).toLowerCase()}${LAG_NOTE.slice(1)}</p>
          <p class="md-statn"><b>If a publisher looks wrong, check the platform UI and tell the BI team.</b></p>`}
      </div>` : nothing}</span>`;
  }

  // ---------- lifecycle
  async firstUpdated() {
    try {
      const gf = { [f('granularity')]: GRAN };
      const [lo, mx] = await Promise.all([
        this.q([f('date_date')], gf, [`${f('date_date')} asc`], '1'),
        this.q([f('max_date_in_data')], gf, [], '1'),
      ]);
      const dataMin = parse(String(lo[0][f('date_date')]).slice(0, 10));
      const dataEnd = parse(String(mx[0][f('max_date_in_data')]).slice(0, 10));
      if (Number.isNaN(dataMin) || Number.isNaN(dataEnd)) throw new Error('Could not read the date range of the data');
      this.meta = { ...this.meta, dataMin, dataEnd };
      // range / cs / ce / compare: the date range bar. end is derived from it (the last day of the range) and anchors the
      // budget pacing, the channel trend and Performance by period.
      // Start of a month: open on the previous complete month (see monthRule); the bar says why.
      this.autoMonth = monthRule(dataEnd).on;
      this.applied = { range: this.autoMonth ? 'lm' : DEFAULT_RANGE, cs: null, ce: null, compare: 'prev', end: dataEnd, mc: '', pub: '', ctype: '', brand: '', dev: '', c1: [], c2: null, dl: '_', pos: {} };
      this.applied.end = winOf(this.applied, this.meta).e;
      await this.loadOptions();
      // Default conversion (Fede, 2026-12-18): the client default, else the type with the most conversions in the opening period; once at boot.
      const w0 = winOf(this.applied, this.meta);
      const mf0 = f('total_conversions_measure');
      const r0 = await this.q([f('publisher'), f('conversion_type'), mf0], this.filters({ [f('date_date')]: range(w0.cur[0], w0.cur[1]) }), [`${mf0} desc`], '2000').catch(() => []);
      this.convDef = convDefault(this.opts.types, convVolByType(r0, f('conversion_type'), mf0));
      this.applied = { ...this.applied, c1: [...this.convDef] };
      this.loadStatus(gf);
      this.boot = 'ready';
      await this.refresh();
    } catch (e) {
      this.boot = `error: ${e.message || e}`;
    }
  }

  async loadOptions() {
    const gf = { [f('granularity')]: GRAN };
    const dist = (fld, fl = gf) => this.q([fld], fl, [`${fld} asc`], '500').then(rows => rows.map(r => r[fld]).filter(v => v != null && v !== ''));
    const progDays = y => this.q([f('date_date')], { ...gf, [f('media_channel')]: PROGRAMMATIC, [f('date_date')]: `${y}-01-01 to ${y}-02-01` }, [`${f('date_date')} asc`], '40');
    const [mcs, pubs, ctypes, devs, progTypes, convs, p25, p26, mcPub, campRows] = await Promise.all([
      dist(f('media_channel')), dist(f('publisher')), dist(f('channel')), dist(f('device_group')),
      dist(f('channel'), { ...gf, [f('media_channel')]: PROGRAMMATIC }),
      this.q([f('publisher'), f('conversion_type'), f('total_conversions_measure')], gf, [`${f('total_conversions_measure')} desc`], '2000'),
      progDays(2025), progDays(2026),
      this.q([f('media_channel'), f('publisher')], gf, [`${f('media_channel')} asc`, `${f('publisher')} asc`], '500'),
      // Every campaign name in the data: the values of the taxonomy position filters.
      this.q([f('campaign')], gf, [`${f('campaign')} asc`], '5000'),
    ]);
    // Channel -> publishers, read from the data (not hard-coded): drives the cascading Publisher dropdown.
    const pubByMc = {};
    mcPub.forEach(r => {
      const mc = r[f('media_channel')];
      const pb = r[f('publisher')];
      if (!mc || !pb) return;
      (pubByMc[mc] = pubByMc[mc] || []).push(pb);
    });
    Object.values(pubByMc).forEach(l => l.sort());
    // Media channel definitions from the data (one app per page, so the module texts follow this client's data).
    if (mcList(pubByMc).length) {
      GLOSS.mc = `Media channel: ${mcDesc(pubByMc)}.`;
      TILE_DEFS.mc = GLOSS.mc;
      INFO.mc = `${mcList(pubByMc).join(', ')}. See Data & definitions.`;
    }
    // Conversion types (shared CONVERSIONS block): every type with conversions, the same list as the Pacing dashboard.
    const types = convCatalog(convs, f('publisher'), f('conversion_type'), f('total_conversions_measure'));
    // Programmatic has missing days in January 2025 and January 2026: any January day in the data range with no Programmatic row.
    const have = new Set([...p25, ...p26].map(r => String(r[f('date_date')]).slice(0, 10)));
    const gaps = [];
    [2025, 2026].forEach(y => {
      for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y, 1, 1); t += DAY) if (t >= this.meta.dataMin && t <= this.meta.dataEnd && !have.has(iso(t))) gaps.push(iso(t));
    });
    this.meta = { ...this.meta, gaps };
    const camps = [...new Set(campRows.map(r => r[f('campaign')]).filter(v => v != null && v !== ''))];
    this.opts = { mcs, pubs, pubByMc, ctypes, brands: [], devs, progTypes, types, actKeys: [...new Set(types.flatMap(t => t.keys))].sort(), camps };
  }

  // The date range bar's window, shared by every tab.
  get win() { return winOf(this.applied, this.meta); }

  // Plain words for the comparison of the bar.
  cmpShort() { return !this.win.cmp ? 'no comparison' : this.applied.compare === 'yoy' ? 'same period last year' : 'previous period'; }

  // The deep-dive window: the date range against its comparison (prev is null with no comparison).
  get ddWin() {
    const w = this.win;
    return { cur: w.cur, prev: w.cmp, n: w.n };
  }

  // One daily query feeds the Overview and Performance by period: from the earliest day any view compares with.
  dataStart() {
    const e = this.applied.end;
    const [y, m] = ymd(e);
    const ls = lastSun(e);
    const w = this.win;
    return Math.max(this.meta.dataMin, Math.min(Date.UTC(y, 0, 1), Date.UTC(y - 1, m, 1), ls - 370 * DAY, e - 180 * DAY, ls - 84 * DAY, e - 56 * DAY, w.s, w.cmp ? w.cmp[0] : w.s));
  }

  async refresh() {
    const tok = (this.tok += 1);
    const dt = (this.dtok += 1);
    this.d = {};
    await this.run(tok, dt, ['loadDaily', 'loadRoas', 'loadDdRev', 'loadSnap', 'loadCamps', 'loadFocus', 'loadProws', 'loadConvVol', ...(this.tab === 'strategic' ? ['loadStr'] : [])], true);
  }

  // Campaign Deep Dive only (period or focus change); the daily data stays.
  async reloadDeep() {
    const dt = (this.dtok += 1);
    const err = { ...(this.d.err || {}) };
    delete err.loadCamps;
    delete err.loadFocus;
    this.setD({ err, camps: null, focus: null });
    await this.run(this.tok, dt, ['loadCamps', 'loadFocus'], true);
  }

  // ld: show the loader card on the tabs these loaders feed until each has finished (first load, filter and focus changes).
  async run(tok, dt, names, ld = false) {
    const lg = ld ? (this._ldGen = (this._ldGen || 0) + 1) : 0;
    if (lg) names.forEach(n => this.ldPend.set(n, lg));
    const ldDone = n => { if (lg && this.ldPend.get(n) === lg) { this.ldPend.delete(n); this.requestUpdate(); } };
    this.busy += 1;
    try {
      await Promise.all(names.map(n => this[n](tok, dt).catch(e => {
        if (tok === this.tok) this.setD({ err: { ...(this.d.err || {}), [n]: String(e.message || e).slice(0, 220) } });
      }).finally(() => ldDone(n))));
    } finally { this.busy -= 1; if (lg) names.forEach(ldDone); }
  }

  stale(tok, dt) { return tok !== this.tok || (dt != null && dt !== this.dtok); }

  setD(patch) { this.d = { ...this.d, ...patch }; }

  async loadDaily(tok) {
    const a = this.dataStart();
    const e = this.applied.end;
    // Revenue (total_revenue_filtered, the Strategic tab's revenue measure) rides along for the Overview ROAS, and the
    // search coverage sums of the Strategic tab (STR_F elig / lr / lb) for Impr. share and Lost IS.
    const rows = await this.q2([f('date_date'), f('media_channel'), ...Object.values(SUMF), STR_F.rev, ...COV_FIELDS], this.filters({ [f('date_date')]: range(a, e) }), [`${f('date_date')} asc`], '5000');
    if (this.stale(tok)) return;
    const sr = r => { const o = sumsOf(r); o.rev = num(r[STR_F.rev]) || 0; return covOf(o, r, r[f('media_channel')] === PAID_SEARCH); };
    const daily = new Map();
    rows.forEach(r => {
      const d = String(r[f('date_date')]).slice(0, 10);
      if (!daily.has(d)) daily.set(d, new Map());
      const ch = r[f('media_channel')] || '(none)';
      const prev = daily.get(d).get(ch);
      daily.get(d).set(ch, prev ? addTo(prev, sr(r)) : sr(r));
    });
    this.setD({ daily });
  }

  async loadCamps(tok, dt) {
    const w = this.ddWin;
    const dims = [f('campaign'), f('media_channel'), f('channel')];
    // The current period also carries the Strategic sums (eligible impressions, lost IS, available clicks) for the Total row.
    const LIM = 5000;
    const get = (g, shares) => this.q2([...dims, ...Object.values(SUMF), ...(shares ? [...Object.values(SHAREF), ...Object.values(STR_F)] : [STR_F.rev])], this.filters({ [f('date_date')]: range(g[0], g[1]) }), [`${f('total_cost')} desc`], String(LIM));
    // ROAS: revenue / spend of the publishers that report revenue in the period (each period its own set), so the
    // campaign rows are read once more by publisher, only for spend and revenue.
    const pf = f('publisher');
    const getPub = g => this.q2([...dims, pf, SUMF.spend, STR_F.rev], this.filters({ [f('date_date')]: range(g[0], g[1]) }), [`${f('total_cost')} desc`], String(LIM));
    const [cur, prev, pcur, pprev] = await Promise.all([get(w.cur, true), w.prev ? get(w.prev, false) : [], getPub(w.cur), w.prev ? getPub(w.prev) : []]);
    if (this.stale(tok, dt)) return;
    const key = r => dims.map(x => r[x] ?? '').join('\u0001');
    const revSide = (rows, rf = STR_F.rev) => {
      const pubs = new Set(rows.filter(r => (num(r[rf]) || 0) > 0).map(r => r[pf]));
      const by = new Map();
      let rs = 0;
      rows.forEach(r => { if (!pubs.has(r[pf])) return; const sp = num(r[SUMF.spend]) || 0; by.set(key(r), (by.get(key(r)) || 0) + sp); rs += sp; });
      return { pubs: [...pubs].sort(), by, rs };
    };
    const rc = revSide(pcur);
    const rp = revSide(pprev);
    const rc2 = revSide(pcur, '__r2'); // Conversion 2: its own revenue publishers
    const rp2 = revSide(pprev, '__r2');
    const roasOf = (rev, rs) => (rev > 0 ? div(rev, rs) : null);
    const pm = new Map(prev.map(r => { const m = calc(sumsOf(r)); m.rev = num(r[STR_F.rev]) || 0; m.roas = roasOf(m.rev, rp.by.get(key(r)) || 0); m.roas2 = roasOf(m.rev2, rp2.by.get(key(r)) || 0); return [key(r), m]; }));
    const rows = cur.map(r => {
      const mc = r[f('media_channel')] || '';
      const m = calc(sumsOf(r));
      m.rev = num(r[STR_F.rev]) || 0;
      m.roas = roasOf(m.rev, rc.by.get(key(r)) || 0);
      m.roas2 = roasOf(m.rev2, rc2.by.get(key(r)) || 0);
      Object.entries(SHAREF).forEach(([k, fld]) => { m[k] = mc === PAID_SEARCH ? num(r[fld]) : null; });
      return { key: key(r), name: r[f('campaign')] == null || r[f('campaign')] === '' ? '(none)' : String(r[f('campaign')]), mc, ctype: r[f('channel')] || '', m, p: pm.get(key(r)) || null };
    });
    // Total row: every campaign row of the period (not only the visible ones), summed; ratios from the summed totals and
    // the search shares over Paid Search delivery only (segSumsOf / SEG_OF, as the Overview cards and the Strategic tab).
    const tot = zeroSeg();
    cur.forEach(r => addSums(tot, segSumsOf(r)));
    const hasPs = cur.some(r => r[f('media_channel')] === PAID_SEARCH);
    const total = {};
    DR_COLS.concat(['spend']).forEach(k => { total[k] = COV_CARDS.concat(['cs']).includes(k) && !hasPs ? null : SEG_OF[k](tot); });
    total.roas = roasOf(tot.rev, rc.rs);
    Object.assign(total, { leads2: tot.leads2, cpl2: SEG_OF.cpl2(tot), cvr2: SEG_OF.cvr2(tot), roas2: roasOf(tot.rev2, rc2.rs) });
    // Previous-period totals for the Compare column (Spend, Leads, Clicks, CPL, ROAS) from the summed previous rows.
    let pTotal = null;
    if (w.prev) {
      const pt = zeroSeg();
      prev.forEach(r => addSums(pt, segSumsOf(r)));
      pTotal = { spend: pt.spend, leads: pt.leads, clicks: pt.clicks, cpl: SEG_OF.cpl(pt), roas: roasOf(pt.rev, rp.rs), leads2: pt.leads2, cpl2: SEG_OF.cpl2(pt), roas2: roasOf(pt.rev2, rp2.rs) };
    }
    const mcs = new Set([...cur, ...prev].map(r => r[f('media_channel')]));
    this.setD({ camps: { rows, w, total, pTotal, revPubs: { cur: rc.pubs, prev: rp.pubs, cur2: rc2.pubs, prev2: rp2.pubs }, mcs, capped: [cur, prev, pcur, pprev].some(x => x.length >= LIM) } });
  }

  // Trend Revenue / ROAS (all campaigns in scope): revenue and revenue-publisher spend per day, each period on its own.
  async loadDdRev(tok) {
    const w = this.ddWin;
    const df = f('date_date');
    const pf = f('publisher');
    const get = g => this.q2([df, pf, SUMF.spend, STR_F.rev], this.filters({ [df]: range(g[0], g[1]) }), [`${df} asc`], '5000');
    const [cr, pr] = await Promise.all([get(w.cur), w.prev ? get(w.prev) : []]);
    if (this.stale(tok)) return;
    this.setD({ ddRev: { cur: revDays(cr, df, pf, SUMF.spend, STR_F.rev), prev: w.prev ? revDays(pr, df, pf, SUMF.spend, STR_F.rev) : null },
      ddRev2: this.c2On ? { cur: revDays(cr, df, pf, SUMF.spend, '__r2'), prev: w.prev ? revDays(pr, df, pf, SUMF.spend, '__r2') : null } : null });
  }

  async loadFocus(tok, dt) {
    const fx = this.vc.focus;
    if (!fx) return;
    const w = this.ddWin;
    const df = f('date_date');
    const pf = f('publisher');
    const extra = { [f('campaign')]: exactCamp(fx.name, this.opts.camps), [f('media_channel')]: lookerValue(fx.mc) };
    if (fx.ctype) extra[f('channel')] = lookerValue(fx.ctype);
    // The range and its comparison as two queries: with vs last year they are a year apart. By publisher, so the trend's
    // ROAS follows the revenue-publisher rule for the followed campaign too.
    const get = g => this.q2([df, pf, ...Object.values(SUMF), STR_F.rev], this.filters({ ...extra, [df]: range(g[0], g[1]) }), [`${df} asc`], '5000');
    const [cr, pr] = await Promise.all([get(w.cur), w.prev ? get(w.prev) : []]);
    if (this.stale(tok, dt)) return;
    const daily = new Map();
    [...pr, ...cr].forEach(r => {
      const d = String(r[df]).slice(0, 10);
      if (!daily.has(d)) daily.set(d, new Map());
      const o = sumsOf(r);
      o.rev = num(r[STR_F.rev]) || 0;
      const k = r[pf] || '(none)';
      const m = daily.get(d);
      m.set(k, m.has(k) ? addTo(m.get(k), o) : o);
    });
    this.setD({ focus: { key: fx.key, daily, rev: { cur: revDays(cr, df, pf, SUMF.spend, STR_F.rev), prev: w.prev ? revDays(pr, df, pf, SUMF.spend, STR_F.rev) : null },
      rev2: this.c2On ? { cur: revDays(cr, df, pf, SUMF.spend, '__r2'), prev: w.prev ? revDays(pr, df, pf, SUMF.spend, '__r2') : null } : null } });
  }

  // ---------- Drill by… (pattern of Reporting Suite Stokke: a menu on click, then a modal table)
  // ctx: { title, g: [from, to] (the date context of what was clicked), extra: {field: filter}, skip: [drill keys already fixed] }
  openMenu(ev, head, ctx, more = []) {
    ev.stopPropagation();
    const search = this.applied.mc === PAID_SEARCH;
    const acts = Object.entries(DRILLS)
      .filter(([k, d]) => (!d.search || search) && !(ctx.skip || []).includes(k))
      .map(([k, d]) => ({ label: `Drill by ${d.l}`, note: d.gran !== GRAN ? `${d.gran} data · Paid Search only` : '', run: () => this.openDrill(k, ctx) }));
    if (more.length) acts.push({ sep: true }, ...more);
    this.menu = { x: Math.max(8, Math.min(ev.clientX, window.innerWidth - 260)), y: Math.max(8, Math.min(ev.clientY + 6, window.innerHeight - 40 - acts.length * 34)), head, acts };
  }

  // ---------- interactive legend: a legend item toggles its series (a metric and its previous-period twin share one key).
  isOff(chart, key) { return !!this.legendOff[`${chart}:${key}`]; }

  toggleSeries(chart, key) { const k = `${chart}:${key}`; this.legendOff = { ...this.legendOff, [k]: !this.legendOff[k] }; }

  lgi(chart, key, label, sw) {
    const off = this.isOff(chart, key);
    return html`<button type="button" class=${`md-lgi${off ? ' off' : ''}`} aria-pressed=${off ? 'false' : 'true'} title=${off ? 'Show this series' : 'Hide this series'} @click=${() => this.toggleSeries(chart, key)}>${sw}${label}</button>`;
  }

  // A chart's click and keyboard handler: the mark carries data-i (bucket) and, on multi-line charts, data-s (series).
  chartEv(fn) {
    return e => {
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      const el = e.target && e.target.closest ? e.target.closest('[data-i]') : null;
      if (!el) return;
      const s = el.dataset.s == null ? null : +el.dataset.s;
      if (e.type === 'keydown') {
        e.preventDefault();
        const b = el.getBoundingClientRect();
        fn({ stopPropagation() {}, clientX: b.left, clientY: b.bottom }, +el.dataset.i, s);
      } else fn(e, +el.dataset.i, s);
    };
  }

  // Enter or Space on a focused row or card opens the same menu a click does.
  keyOpen(open) {
    return e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      const b = e.currentTarget.getBoundingClientRect();
      open({ stopPropagation() {}, clientX: b.left + 40, clientY: b.bottom });
    };
  }

  async openDrill(dim, ctx) {
    this.menu = null;
    const dd = DRILLS[dim];
    const modal = { title: `${ctx.title} by ${dd.l.toLowerCase()}`, ctx, dim, loading: true, rows: [] };
    this.modal = modal;
    try {
      // Sticky filters + what was clicked + its dates; the granularity of the drill grain replaces AdGroup (one grain per query).
      const fl = this.filters({ ...(ctx.extra || {}), [f('granularity')]: dd.gran, [f('date_date')]: range(ctx.g[0], ctx.g[1]) });
      // Channel = Paid Search: the search coverage sums ride along for the Impr. share and Lost IS columns (scorecard formulas).
      const cov = this.drillCov(dim);
      const rows = await this.q([dd.field, ...Object.values(SUMF), ...(cov ? COV_FIELDS : [])], fl, [`${f('total_cost')} desc`], '500');
      if (this.modal !== modal) return;
      this.modal = { ...modal, loading: false, rows: rows.map(r => ({ name: r[dd.field] == null || r[dd.field] === '' ? '(none)' : String(r[dd.field]), m: calc(cov ? covOf(sumsOf(r), r, true) : sumsOf(r)) })) };
    } catch (e) {
      if (this.modal === modal) this.modal = { ...modal, loading: false, error: String(e.message || e).slice(0, 220) };
    }
  }

  // Impr. share and Lost IS columns only with Channel = Paid Search: every drilled row is then Paid Search delivery.
  drillCov() { return this.applied.mc === PAID_SEARCH; }

  drillCols(dim) {
    const base = DRILLS[dim].gran === GRAN ? TABLE_COLS : TABLE_COLS.filter(k => !CONV_COLS.includes(k));
    return this.drillCov(dim) ? [...base, ...COV_CARDS] : base;
  }

  modalCols(dd, cols) {
    const cmp = (a, b) => (nz(a) ? -Infinity : a) - (nz(b) ? -Infinity : b);
    return [{ field: 'name', headerName: dd.l, pinned: 'left', minWidth: 200, flex: 2, sortable: true, resizable: true, tooltipField: 'name', wrapText: true, autoHeight: true, cellClass: 'md-nm2' },
      ...cols.map(k => ({ field: k, headerName: this.ml(k), minWidth: 110, sortable: true, resizable: true, comparator: cmp, type: 'rightAligned', valueFormatter: pp => M[k].f(pp.value) }))];
  }

  csv() {
    const m = this.modal;
    const keys = this.drillCols(m.dim);
    const q = v => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v);
    const lines = [[DRILLS[m.dim].l, ...keys.map(k => this.ml(k))], ...m.rows.map(r => [r.name, ...keys.map(k => (nz(r.m[k]) ? '' : r.m[k]))])];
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

  // The sticky filters in words, for the modal context line.
  filterChips(a = this.applied) {
    return [['Channel', a.mc], ['Publisher', a.pub], ['Campaign Type', a.ctype], ['Device', a.dev],
      ...this.taxActive(a).map(([p, v]) => [`Position ${p} (split on ${a.dl})`, v])].filter(([, v]) => v);
  }

  renderMenu() {
    const m = this.menu;
    if (!m) return nothing;
    return html`<div class="ss-menu" role="menu" style="left:${m.x}px;top:${m.y}px"><h4 .innerHTML=${m.head}></h4>
      ${m.acts.map(a => (a.sep ? html`<div class="sep"></div>` : html`<button role="menuitem" ?disabled=${a.disabled} @click=${() => { this.menu = null; a.run && a.run(); }}>${a.label}${a.note ? html`<small>${a.note}</small>` : nothing}</button>`))}</div>`;
  }

  renderModal() {
    const m = this.modal;
    if (!m) return nothing;
    const dd = DRILLS[m.dim];
    const cols = this.drillCols(m.dim);
    const inc = this.incomplete(m.ctx.g);
    return html`<div class="ss-modal" @click=${e => { if (e.target.classList.contains('ss-modal')) this.modal = null; }}><div class="ss-mbox" role="dialog" aria-modal="true" aria-label=${m.title}>
      <div class="ss-mhead"><div><h3>${m.title}</h3><p>Values respect every filter of the filter bar and the clicked value. Ratios are computed from each row's summed totals.${dd.gran !== GRAN ? ` This view reads the ${dd.gran} grain (Paid Search only), so totals can differ from the AdGroup totals elsewhere. Conversions are recorded on the AdGroup grain only, so ${this.ml('leads')}, ${this.ml('cpl')} and CVR are left out.` : ''}</p></div><button class="ss-x" aria-label="Close" @click=${() => { this.modal = null; }}>×</button></div>
      <div class="ss-mctx"><span>Period <b>${rgText(m.ctx.g)}</b></span>${(m.ctx.chips || []).map(([k, v]) => html`<span class="click">${k} <b>${v}</b></span>`)}${this.filterChips().map(([k, v]) => html`<span>${k} <b>${v}</b></span>`)}<span title=${this.convTip(1)}>Conversion 1 <b>${this.convLabel(1)}</b></span>${this.c2On ? html`<span title=${this.convTip(2)}>Conversion 2 <b>${this.convLabel(2)}</b></span>` : nothing}</div>
      ${inc ? html`<p class="ss-warn">⚠ ${INCOMPLETE}: Programmatic has missing days in this period.</p>` : nothing}
      <div class="ss-mbody">${m.loading ? html`<div class="ss-sk">Loading…</div>` : m.error ? html`<div class="ss-empty" role="alert"><b>Could not load.</b><span>${m.error}</span></div>` : !m.rows.length ? this.emptyState('No results', 'Nothing matches this selection at this level of detail.')
        : html`<app-grid bare class="ss-modal-grid" height="420px" .data=${m.rows.map(r => ({ name: r.name, ...Object.fromEntries(cols.map(k => [k, r.m[k]])) }))} .columnDefs=${this.modalCols(dd, cols)}></app-grid>`}</div>
      <div class="ss-mfoot"><span>${m.rows.length} row${m.rows.length === 1 ? '' : 's'}${m.rows.length >= 500 ? ' · top 500 by spend' : ''}${m.note ? ` · ${m.note}` : ''}</span><span class="grow"></span><button class="ss-btn" ?disabled=${!m.rows.length} @click=${() => this.copyCsv()}>Copy CSV</button><button class="ss-btn primary" ?disabled=${!m.rows.length} @click=${() => this.downloadCsv()}>Download CSV</button></div></div></div>`;
  }

  // Badge colour follows the metric's polarity (CPL / CPC / CPM down = good). Copied from Reporting Suite Stokke.
  statusPill(s, k) {
    if (!s) return html`<span class="nc">—</span>`;
    const up = /increase|Increased/.test(s);
    const pol = k && M[k] ? M[k].pol : 'n';
    const cls = s === 'Stable' ? 'stable' : NEUTRAL_STATUS.includes(k) || pol === 'n' ? 'neutral' : up === (pol === 'up') ? 'good' : 'bad';
    return html`<span class="ss-sig ${cls}"><i></i>${s}</span>`;
  }

  // Sums over [a, b] (inclusive) from a daily map, optionally one media channel, then ratios from those sums.
  sumRange(src, g, ch = null) {
    const s = zero();
    if (!src || !g) return calc(s);
    for (let t = g[0]; t <= g[1]; t += DAY) {
      const m = src.get(iso(t));
      if (m) m.forEach((v, k) => { if (!ch || k === ch) addTo(s, v); });
    }
    return calc(s);
  }

  // ---------- state changes
  // Publishers offered for a channel: those found with it in the data; every publisher when Channel = All.
  pubsFor(mc) { return mc ? this.opts.pubByMc[mc] || [] : this.opts.pubs; }

  async applyFilter(patch) {
    const next = { ...this.applied, ...patch };
    if ('mc' in patch && next.pub && !this.pubsFor(next.mc).includes(next.pub)) next.pub = '';
    next.end = winOf(next, this.meta).e;
    this.menu = null;
    // A followed campaign that the new taxonomy filters leave out is no longer followed.
    const fx = this.vc.focus;
    if (fx && ('pos' in patch || 'dl' in patch)) { const l = this.taxCamps(next); if (l && !l.includes(fx.name)) this.vc = { ...this.vc, focus: null }; }
    this.applied = next;
    await this.refresh();
  }

  setTab(k) {
    this.tab = k;
    this.menu = null;
    // Strategic loads on first visit, and again after a filter change made on another tab (refresh clears d).
    if (k === 'strategic' && !this.d.str && !this.d.strLoading) this.reloadStr(true);
  }

  setVC(k, v) { this.vc = { ...this.vc, [k]: v }; }

  // Trend selectors: choosing the metric already on the other axis swaps the two.
  // Campaign ranking Compare metric; 'eff' follows the Overview efficiency switch (CPL or ROAS).
  rankKey() { const v = this.vc.rankCmp; const e = this.eff === 'roas' ? 'roas' : 'cpl'; return v === 'eff' ? e : v === 'eff2' ? `${e}2` : v; }

  setDdPair(side, v) {
    const other = side === 'ddA' ? 'ddB' : 'ddA';
    this.vc = { ...this.vc, [side]: v, ...(this.vc[other] === v ? { [other]: this.vc[side] } : {}) };
  }

  // ---------- taxonomy (item 3): positions of the campaign name under the one shared delimiter (applied.dl)
  // Positions 1–10 that hold at least one value under the delimiter, each with its values and, when some campaign has no
  // part there, the "(no position N)" bucket. Read from every campaign name in the data.
  taxPositions(dl = this.applied.dl) {
    const c = this._taxC;
    if (c && c.dl === dl && c.camps === this.opts.camps) return c.list;
    const list = [];
    for (let i = 0; i < MAX_POS; i += 1) {
      const vals = new Set();
      let miss = false;
      this.opts.camps.forEach(n => { const p = partOf(n, dl, i); if (p == null) miss = true; else vals.add(p); });
      if (vals.size) list.push({ v: String(i + 1), l: `Position ${i + 1}`, vals: [...[...vals].sort((a, b) => a.localeCompare(b)), ...(miss ? [noPos(i + 1)] : [])] });
    }
    this._taxC = { dl, camps: this.opts.camps, list };
    return list;
  }

  // The active position filters: [[position, value], ...].
  taxActive(a = this.applied) { return Object.entries(a.pos || {}).filter(([, v]) => v).sort((x, y) => x[0] - y[0]); }

  // The campaign names that pass every position filter; null when no position filter is set.
  taxCamps(a = this.applied) {
    const act = this.taxActive(a);
    if (!act.length) return null;
    return this.opts.camps.filter(n => act.every(([p, v]) => (partOf(n, a.dl, +p - 1) ?? noPos(p)) === v));
  }

  // The campaign filter value sent with every query (null: no position filter). No match sends a name no campaign has,
  // so the filter never falls back to every campaign.
  taxFilter() {
    const a = this.applied;
    if (this._taxF && this._taxF.a === a) return this._taxF.v;
    const l = this.taxCamps(a);
    const v = !l ? null : l.length ? l.map(n => exactCamp(n, this.opts.camps)).join(',') : exactEsc(TAX_NONE);
    this._taxF = { a, v };
    return v;
  }

  // Segment by / Rows by lists: Media Channel, Publisher and the positions that exist under the delimiter.
  segByOpts() { return [...Object.entries(SEG_DIMS).map(([v, l]) => ({ v, l })), ...this.taxPositions().map(p => ({ v: p.v, l: p.l }))]; }

  setPos(p, v) { this.applyFilter({ pos: { ...this.applied.pos, [p]: v } }); }

  // One delimiter for the whole app. Its position filters are cleared (their values no longer exist), and a Segment by,
  // snapshot or Performance by period "Rows by" on a position that no longer exists falls back to its default.
  setDelimiter(dl) {
    dl = okDelim(dl);
    if (dl === this.applied.dl) return;
    const ok = new Set(this.taxPositions(dl).map(p => p.v));
    const gone = v => /^\d+$/.test(v) && !ok.has(v);
    if (gone(this.sg.position)) this.sg = { ...this.sg, position: 'media_channel', sel: null };
    else if (this.sg.sel && this.sg.sel.seg != null && !this.segField) this.sg = { ...this.sg, sel: null };
    if (gone(this.snap.by)) this.snap = { ...this.snap, by: 'total' };
    if (gone(this.vc.prow)) this.vc = { ...this.vc, prow: 'date' };
    this.applyFilter({ dl, pos: {} });
  }

  // The "split on _ · change in Taxonomy" pointer of the Strategic strip and the snapshot.
  dlNote() {
    return html`<span class="md-dlnote">split on <code>${this.applied.dl}</code> · <button type="button" class="ss-link" @click=${() => this.openTax()}>change in Taxonomy</button></span>`;
  }

  async openTax() {
    this.taxOpen = true;
    await this.updateComplete;
    const el = this.querySelector('.md-taxrow');
    if (el) { el.scrollIntoView({ block: 'nearest' }); const s = el.querySelector('.ss-dd-btn'); if (s) s.focus(); }
  }


  setFocus(fx) { this.vc = { ...this.vc, focus: fx }; this.reloadDeep(); }

  // ---------- sorting (copied pattern: click a column header)
  sortOf(tile) { return this.vc.sort[tile] || SORT_DEF[tile] || { k: '__m', dir: -1 }; }

  setSort(tile, k) {
    const cur = this.sortOf(tile);
    const dir = cur.k === k ? -cur.dir : ['name', 'mc', 'ctype'].includes(k) ? 1 : -1;
    this.vc = { ...this.vc, sort: { ...this.vc.sort, [tile]: { k, dir } } };
  }

  th(tile, k, label, cls = '') {
    const sd = this.sortOf(tile);
    const on = sd.k === k;
    return html`<th class=${cls} aria-sort=${on ? (sd.dir > 0 ? 'ascending' : 'descending') : 'none'}><button type="button" class="ss-sortb" @click=${() => this.setSort(tile, k)}>${label}${on ? html`<i aria-hidden="true">${sd.dir > 0 ? '▲' : '▼'}</i>` : nothing}</button></th>`;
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

  moreRows(tile, total, n = 25) {
    if (total <= n) return nothing;
    const on = this.vc.all[tile];
    return html`<button type="button" class="ss-link" @click=${() => { this.vc = { ...this.vc, all: { ...this.vc.all, [tile]: !on } }; }}>${on ? 'Show fewer rows' : `Show all ${total} rows`}</button>`;
  }

  // ---------- small view helpers (same markup as Reporting Suite Stokke)
  // A change value as Pacing's change chip (chg): coloured by meaning, grey when neutral; no chip for — or n/a.
  chip(t, c) { return t == null || t === '' || t === '—' || t === NA ? (t ?? '') : html`<span class="ss-chg ${c === 'good' || c === 'bad' ? c : 'flat'}">${t}</span>`; }
  info(text) { return html`<span class="ss-info" tabindex="0" role="note" data-tip=${text} aria-label=${text}>i</span>`; }

  vsel(label, tip, value, opts, onChange) {
    return html`<label class="ss-vcs"><span>${label}${tip ? this.info(tip) : nothing}</span>${this.dd(label, value, opts, onChange)}</label>`;
  }

  // A table-card control in the filter-card style (label above, the Pacing dropdown at filter size), never tinted:
  // it changes the rows, it does not filter the data.
  rsel(label, value, opts, onChange, tip = '') {
    return html`<div class="ss-pill md-rsel"><span class="l">${label}${tip ? this.info(tip) : nothing}</span>${this.dd(label, value, opts, onChange)}</div>`;
  }

  cbSel(label, value, opts, onChange, tip = '') {
    return html`<label class="ss-cb"><span>${label}${tip ? this.info(tip) : nothing}</span>${this.dd(label, value, opts, onChange)}</label>`;
  }

  // Filter of the filter card, as the Pacing dashboard's filter bar (sel): the label above the dropdown, an (i) after the
  // label, and the dropdown tinted while it narrows the data (a value other than the first option).
  fSel(label, value, opts, onChange, tip = '', cls = '') {
    const on = opts && opts.length && value != null && String(value) !== String(opts[0].v);
    // Compact sticky bar (see fbCheck): no labels, so a dropdown left on "All" shows the filter name instead (muted);
    // a chosen value shows the value. The name is always in the button's tooltip and aria-label ("Channel: All").
    const cur = (opts || []).find(o => String(o.v) === String(value));
    const shown = !this.fbCompact ? null : !on && cur && cur.l === 'All' ? label : cur ? cur.l.replace(' (default)', '') : null;
    return html`<div class="ss-pill ${cls} ${on ? 'on' : ''} ${this.fbCompact && !on && cur && cur.l === 'All' ? 'md-named' : ''}"><span class="l">${label}${tip ? this.info(tip) : nothing}</span>${this.dd(label, value, opts, onChange, shown)}</div>`;
  }

  // ---------- Dropdown: the custom listbox of the Pacing dashboard (Reporting Suite Stokke, dashboard 68) for every select.
  // A pill button with a chevron; a white panel with hover and selected states (the selected option in the accent colour
  // with a check). Keyboard: arrows, Home / End, Enter or Space to pick, Esc to close (only the list, also inside a
  // modal), Tab leaves, typing jumps to the next option that starts with the typed text. One open at a time.
  // The panel is position: fixed under the button (above it when there is no room below), max 320px with inner scroll,
  // so tile edges, scrolling tables and the sticky bar cannot cut it; a page scroll or resize closes it, like a native select.
  // The button holds every option label in one grid cell (only the current one visible), so it is as wide as the widest
  // option, as the native select was. onChange receives the option value as a string, as the native select did.
  dd(label, value, opts, onChange, shown = null) {
    const list = opts || [];
    const cur = list.find(o => String(o.v) === String(value));
    const text = cur ? cur.l : String(value ?? '');
    return html`<div class="ss-dd" @focusout=${this._ddOut}>
      <button type="button" class="ss-dd-btn" aria-haspopup="listbox" aria-expanded="false" aria-label=${`${label}: ${text}`} title=${`${label}: ${text}`}
        @click=${this._ddBtnClick} @keydown=${this._ddKey}><span class="v">${shown ?? text}</span>${list.map(o => html`<span class="z" aria-hidden="true">${o.l}${o.dis ? ' (unavailable)' : ''}</span>`)}</button>
      <ul class="ss-dd-pop" role="listbox" tabindex="-1" aria-label=${label} .ddPick=${onChange}
        @mousedown=${this._ddDown} @click=${this._ddListClick} @mousemove=${this._ddMove}>${list.map((o, i) => html`<li role="option" data-i=${i} data-v=${String(o.v)}
          aria-selected=${String(o.v) === String(value) ? 'true' : 'false'} aria-disabled=${o.dis ? 'true' : 'false'} title=${o.dis || o.l}>${o.l}${o.dis ? ' (unavailable)' : ''}</li>`)}</ul></div>`;
  }

  ddItems(root) { return [...root.querySelectorAll('.ss-dd-pop > li')]; }
  ddEnabled(li) { return !!li && li.getAttribute('aria-disabled') !== 'true'; }
  ddSetAct(root, i) {
    const items = this.ddItems(root);
    items.forEach((li, j) => li.classList.toggle('act', j === i));
    const btn = root.querySelector('.ss-dd-btn');
    const pop = root.querySelector('.ss-dd-pop');
    root._act = i;
    const li = items[i];
    if (li) {
      if (!root.dataset.uid) root.dataset.uid = `mddd${(this._ddSeq = (this._ddSeq || 0) + 1)}`;
      li.id = `${root.dataset.uid}-${i}`;
      btn.setAttribute('aria-activedescendant', li.id);
      // Scroll the panel only (scrollIntoView could scroll the page, which closes the list).
      if (li.offsetTop < pop.scrollTop) pop.scrollTop = li.offsetTop - 6;
      else if (li.offsetTop + li.offsetHeight > pop.scrollTop + pop.clientHeight) pop.scrollTop = li.offsetTop + li.offsetHeight - pop.clientHeight + 6;
    } else btn.removeAttribute('aria-activedescendant');
  }
  ddOpen(root) {
    this.ddCloseAll(root);
    const btn = root.querySelector('.ss-dd-btn');
    const pop = root.querySelector('.ss-dd-pop');
    root.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    const b = btn.getBoundingClientRect();
    const gap = 6;
    const edge = 8;
    Object.assign(pop.style, { left: `${b.left}px`, top: `${b.bottom + gap}px`, minWidth: `${b.width}px`, maxHeight: '320px' });
    // A transformed or filtered ancestor would shift a fixed element: measure and correct by the offset.
    const r0 = pop.getBoundingClientRect();
    const dx = r0.left - b.left;
    const dy = r0.top - (b.bottom + gap);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const below = vh - b.bottom - gap - edge;
    const above = b.top - gap - edge;
    const h = Math.min(320, pop.scrollHeight);
    const up = h > below && above > below;
    const maxH = Math.max(96, Math.min(320, up ? above : below));
    const hh = Math.min(h, maxH);
    const left = Math.max(edge, Math.min(b.left, vw - edge - r0.width));
    const top = up ? b.top - gap - hh : b.bottom + gap;
    Object.assign(pop.style, { left: `${left - dx}px`, top: `${top - dy}px`, maxHeight: `${maxH}px` });
    pop.classList.toggle('up', up);
    const items = this.ddItems(root);
    const sel = items.findIndex(li => li.getAttribute('aria-selected') === 'true');
    pop.scrollTop = 0;
    this.ddSetAct(root, sel >= 0 ? sel : items.findIndex(li => this.ddEnabled(li)));
  }
  ddClose(root, focus = false) {
    if (!root || !root.classList.contains('open')) return;
    root.classList.remove('open');
    const btn = root.querySelector('.ss-dd-btn');
    btn.setAttribute('aria-expanded', 'false');
    btn.removeAttribute('aria-activedescendant');
    this.ddItems(root).forEach(li => li.classList.remove('act'));
    if (focus) btn.focus();
  }
  ddCloseAll(except = null) { this.querySelectorAll('.ss-dd.open').forEach(x => { if (x !== except) this.ddClose(x); }); }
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
    return html`<div class="ss-seg" role="group" aria-label=${label}>${opts.map(o => html`<button type="button" aria-pressed=${o.v === value} ?disabled=${!!o.dis} title=${o.dis || o.title || ''} @click=${() => onPick(o.v)}>${o.l}</button>`)}</div>`;
  }

  // lead: a controls row under the card's title and caption, above the table (Rows by of the snapshot and of Performance by period).
  tile(id, title, tip, body, { cls = 'c12', head = nothing, sub = '', lead = nothing } = {}) {
    const err = this.d.err && this.d.err[id];
    return html`<article class="ss-tile ${cls}">
      <div class="ss-th"><div class="ss-tt"><h3>${title}${tip ? this.info(tip) : nothing}</h3>${sub ? html`<p>${sub}</p>` : nothing}</div><div class="ss-tr">${head}</div></div>
      ${lead === nothing ? nothing : html`<div class="md-tlead">${lead}</div>`}
      ${err ? html`<div class="ss-empty" role="alert"><b>This tile could not load.</b><span>${err}</span></div>` : body}</article>`;
  }

  emptyState(title, msg) { return html`<div class="ss-empty" role="status"><b>${title}</b><span>${msg}</span></div>`; }

  srTable(caption, head, rows) {
    return html`<table class="ss-sr"><caption>${caption}</caption><thead><tr>${head.map(h => html`<th scope="col">${h}</th>`)}</tr></thead><tbody>${rows.map(r => html`<tr>${r.map(c => html`<td>${c}</td>`)}</tr>`)}</tbody></table>`;
  }

  gapCaption(g) {
    return this.incomplete(g) ? html`<p class="ss-warn">⚠ Programmatic has missing days in this range (${this.meta.gaps.filter(d => { const t = parse(d); return t >= g[0] && t <= g[1]; }).length} days); its values there are incomplete.</p>` : nothing;
  }

  // ---------- Tab 1: Overview
  // One scorecard: value, Comparison / Change / % change, status badge and the drill menu (reference "Pacing snapshot").
  kpiCard(k, c, p, inc, ctx, w, rp) {
    const label = this.ml(k, true);
    const isR = baseK(k) === 'roas';
    const rk = C2_BASE[k] ? 'rev2' : 'rev';
    // ROAS with no revenue behind it: n/a with a note (the n/a pattern of the Strategic cards), no comparison and no drill.
    if (isR && !rp && !(this.d.err && this.d.err.loadRoas)) return this.kpiLoading(k);
    if (isR && !(c[rk] > 0 && rp)) {
      return html`<article class="ss-kpi md-na"><div class="ss-kh"><h4>${label}</h4></div><div class="ss-kv">${NA}</div><p class="md-nanote">${ROAS_NA_NOTE}</p></article>`;
    }
    const kf = KPI_F[k];
    const pv = p ? p[k] : null;
    const d = delta(k, c[k], pv);
    const st = inc || !p ? null : changeStatus(k, c[k], pv, c.clicks);
    const open = e => this.openMenu(e, `<b>${esc(this.ml(k))}</b> · ${esc(ctx)}`, { title: `${this.ml(k)}, ${ctx}`, g: w.cur });
    return html`<article class="ss-kpi md-drill" data-k=${k} tabindex="0" title="Select for drill options" @click=${open} @keydown=${this.keyOpen(open)}><div class="ss-kh"><h4>${label}${STR_DEF[baseK(k)] ? this.info(STR_DEF[baseK(k)]) : nothing}</h4><button type="button" class="ss-kebab" aria-label=${`Drill options for ${label}`} @click=${open} @keydown=${e => e.stopPropagation()}>⋯</button></div>
      <div class="ss-kv" title=${fullF(k, c[k])}>${kf.f(c[k])}</div>
      ${p ? html`<dl class="ss-kdl"><dt>Comparison</dt><dd title=${fullF(k, pv)}>${kf.f(pv)}</dd>${inc
    ? html`<dt>Change</dt><dd class="md-inc" title=${INCOMPLETE_TIP}>${INCOMPLETE}</dd><dt>% change</dt><dd class="md-inc" title=${INCOMPLETE_TIP}>${INCOMPLETE}</dd>`
    : html`<dt>Change</dt><dd>${this.chip(absTxt(k, d.abs), d.c)}</dd><dt>% change</dt><dd>${this.chip(pctTxt(d.pct), d.c)}</dd>`}</dl>
      <div class="ss-kc">${this.statusPill(st, k)}</div>` : html`<div class="ss-kc"><span class="nc">No comparison</span></div>`}</article>`;
  }

  kpiLoading(k) { return html`<article class="ss-kpi ss-loading"><div class="ss-kh"><h4>${this.ml(k, true)}</h4></div><div class="ss-kv">…</div></article>`; }

  // Secondary metrics picked in "+ Add metrics" (session state, like the Efficiency switch). Lost IS stays selected but is
  // hidden while Channel is not Paid Search.
  toggleExtra(k, on) {
    const cur = this.extra.filter(x => x !== k);
    const next = on && cur.length < SEC_MAX ? [...cur, k] : cur;
    this.extra = SEC_METRICS.map(x => x.k).filter(x => next.includes(x));
  }

  renderAddMetrics() {
    const search = this.applied.mc === PAID_SEARCH;
    const n = this.extra.length;
    const hidden = this.extra.filter(k => !search && SEC_SEARCH.includes(k));
    const items = SEC_METRICS.map(({ k, search: so }) => {
      const on = this.extra.includes(k);
      const blocked = so && !search;
      const full = !on && n >= SEC_MAX;
      const dis = !on && (blocked || full);
      const note = blocked ? 'Paid Search only' : full ? `Limit of ${SEC_MAX} reached` : '';
      return html`<label class=${`md-addi${dis ? ' dis' : ''}`} title=${blocked ? 'Paid Search only' : full ? `Up to ${SEC_MAX} secondary metrics` : ''}>
        <input type="checkbox" .checked=${on} ?disabled=${dis} @change=${e => this.toggleExtra(k, e.target.checked)}><span>${this.ml(k)}${note ? html`<small>${note}</small>` : nothing}</span></label>`;
    });
    return html`<div class="md-add"><button type="button" class="md-addb" aria-expanded=${this.addOpen ? 'true' : 'false'} aria-haspopup="true" @click=${() => { this.addOpen = !this.addOpen; }}>+ Add metrics${n ? ` (${n})` : ''}</button>${this.info(INFO.add)}
      ${this.addOpen ? html`<div class="md-addp" role="group" aria-label="Secondary metrics"><p class="md-addh">Secondary metrics · ${n} of ${SEC_MAX}</p>${items}
        ${hidden.length ? html`<p class="md-addf">${hidden.map(k => this.ml(k)).join(' and ')} ${hidden.length > 1 ? 'are' : 'is'} hidden: Paid Search only, and Channel is not Paid Search.</p>` : nothing}</div>` : nothing}</div>`;
  }

  // Platform group (Spend, Impressions, Clicks, CTR, plus Impr. share with Channel = Paid Search), then the secondary
  // metrics, then the Conversion 1 block (conversions, CVR, CPL / CPA or ROAS) titled with its label; with Conversion 2
  // set, its block goes on a second row under the first one (same card size, same bordered-group style).
  renderKpis() {
    const w = this.win;
    const dl = this.d.daily;
    const eff = this.eff;
    const search = this.applied.mc === PAID_SEARCH;
    const plat = [...PLAT_KEYS, ...(search ? ['is'] : []), ...this.extra.filter(k => search || !SEC_SEARCH.includes(k))];
    const conv = ['leads', 'cvr', eff];
    const effSel = html`<div class="ss-ms md-eff"><span class="l">Efficiency${this.info(INFO.eff)}</span>${this.seg(EFF_OPTS.map(k => ({ v: k, l: this.ml(k) })), eff, v => { this.eff = v; }, 'Efficiency metric')}</div>`;
    const head = html`<div class="ss-sect"><h2>Scorecards</h2>${effSel}${this.renderAddMetrics()}<span class="ss-sp"></span><span class="ss-cwin"><b>${rgText(w.cur)}</b> ${w.cmp ? html`<i>vs</i> <b class="cmp">${rgText(w.cmp)}</b>` : html`<i>no comparison</i>`}</span></div>`;
    const c2 = this.c2On;
    const conv2 = ['leads2', 'cvr2', `${eff}2`];
    const blk = (n, keys, card) => html`<div class="md-kgrp md-conv ${n === 2 ? 'md-conv2' : ''}" style="--n:3" role="group" aria-label=${`Conversion ${n}: ${this.convLabel(n)}`}><span class="md-glab" title=${this.convTip(n)}>${n === 2 ? `Conv 2 · ${this.convLabel(2)}` : this.convLabel(1)}</span>${keys.map(card)}</div>`;
    const groups = card => html`<div class="md-kwrap ${c2 ? 'md-has2' : ''}"><div class="md-kgrp md-plat" style=${`--n:${plat.length}`}>${plat.map(card)}</div>
      <div class="md-kcol">${blk(1, conv, card)}${c2 ? blk(2, conv2, card) : nothing}</div></div>`;
    if (this.d.err && this.d.err.loadDaily) return html`${head}<div class="ss-empty" role="alert"><b>Could not load.</b><span>${this.d.err.loadDaily}</span></div>`;
    if (!dl) return html`${head}${groups(k => this.kpiLoading(k))}`;
    const c = this.sumRange(dl, w.cur);
    const p = w.cmp ? this.sumRange(dl, w.cmp) : null;
    if (!c.n) return html`${head}${this.emptyState('No data in this period', 'Try a longer period or clear a filter.')}`;
    const inc = this.incomplete(w.cur) || this.incomplete(w.cmp);
    const ctx = rgText(w.cur);
    // ROAS as on the Strategic tab (loadRoas): only over the publishers that report revenue in the range.
    const rp = this.d.roasPub;
    if (rp) { c.roas = rp.cur; if (p) p.roas = rp.cmp; }
    const rp2 = this.d.roasPub2;
    if (rp2) { c.roas2 = rp2.cur; if (p) p.roas2 = rp2.cmp; }
    const rp2Txt = c2 && rp2 && rp2.pubs.length && c.rev2 > 0 ? `; for Conversion 2: ${rp2.pubs.join(', ')}` : '';
    return html`${head}${groups(k => this.kpiCard(k, c, p, inc, ctx, w, C2_BASE[k] ? rp2 : rp))}${eff === 'roas' && rp && rp.pubs.length && c.rev > 0 ? html`<p class="ss-cap">ROAS counts only the publishers that report revenue in this range (${rp.pubs.join(', ')}${rp2Txt}), as on the Strategic tab.</p>` : nothing}${search ? html`<p class="ss-cap">Impr. share${this.extra.some(k => SEC_SEARCH.includes(k)) ? ' and lost IS are' : ' is'} the share of eligible impressions, computed as on the Strategic tab (Paid Search delivery only).</p>` : nothing}`;
  }

  // Overview ROAS, defined as on the Strategic tab (strSnap): revenue over the spend of the publishers that report revenue
  // in the range; the comparison uses the same publishers.
  async loadRoas(tok) {
    const w = this.win;
    const pf = f('publisher');
    const get = g => this.q2([pf, SUMF.spend, STR_F.rev], this.filters({ [f('date_date')]: range(g[0], g[1]) }), [], '50');
    const [cur, cmp] = await Promise.all([get(w.cur), w.cmp ? get(w.cmp) : []]);
    if (this.stale(tok)) return;
    // Each period uses its own set of revenue-reporting publishers (same rule as Rows by, the Strategic tab and the trend);
    // Conversion 2 (rf '__r2') the same way, with its own revenue.
    const pubsOf = (rows, rf) => [...new Set(rows.filter(r => (num(r[rf]) || 0) > 0).map(r => r[pf]))].sort();
    const roasOf = (rows, rf) => { const ps = pubsOf(rows, rf); let sp = 0; let rv = 0; rows.forEach(r => { if (ps.includes(r[pf])) { sp += num(r[SUMF.spend]) || 0; rv += num(r[rf]) || 0; } }); return rv > 0 ? div(rv, sp) : null; };
    const side = rf => ({ pubs: pubsOf(cur, rf), cur: roasOf(cur, rf), cmp: w.cmp ? roasOf(cmp, rf) : null });
    this.setD({ roasPub: side(STR_F.rev), roasPub2: this.c2On ? side('__r2') : null });
  }

  // ---------- Performance snapshot (Overview): the last three complete Monday–Sunday weeks and the month to date,
  // anchored on the latest day of data, not on the date range.
  snapWins() {
    const A = this.meta.dataEnd;
    const ls = lastSun(A);
    const wk = n => [ls - 6 * DAY - 7 * n * DAY, ls - 7 * n * DAY];
    const [y, m] = ymd(A);
    return [
      { l: 'Last Week', g: wk(0) },
      { l: 'Week Before', g: wk(1) },
      { l: '2 Weeks Ago', g: wk(2) },
      // Start of a month (monthRule): the previous complete month instead of a month to date of a few days.
      monthRule(A).on ? { l: `${monthName(monthRule(A).prev)} (complete month)`, g: [monthRule(A).prev, monthRule(A).prevEnd] } : { l: 'Month to date', g: [Date.UTC(y, m, 1), A] },
    ];
  }

  // One campaign-level query per window (campaign × media channel × publisher), so every segment can be rebuilt client side.
  async loadSnap(tok) {
    const wins = this.snapWins();
    const fields = [f('campaign'), f('media_channel'), f('publisher'), ...Object.values(SUMF), STR_F.rev];
    const rows = await Promise.all(wins.map(w => this.q2(fields, this.filters({ [f('date_date')]: range(w.g[0], w.g[1]) }), [`${f('total_cost')} desc`], '5000')));
    if (this.stale(tok)) return;
    this.setD({ snap: { wins, rows, capped: rows.some(r => r.length >= 5000) } });
  }

  snapData() {
    const sd = this.d.snap;
    if (!sd) return null;
    const by = this.snap.by;
    const keyOf = by === 'total' ? null : segKeyFn(by, this.applied.dl).keyOf;
    const z = () => sd.wins.map(() => ({ spend: 0, leads: 0, rev: 0, rSpend: 0, leads2: 0, rev2: 0, rSpend2: 0 }));
    const total = z();
    const segs = new Map();
    // ROAS as on the Strategic tab: per window, only the spend of the publishers that report revenue in that window.
    const pf = f('publisher');
    const revPubs = sd.rows.map(rows => new Set(rows.filter(r => (num(r[STR_F.rev]) || 0) > 0).map(r => r[pf])));
    const revPubs2 = sd.rows.map(rows => new Set(rows.filter(r => (num(r.__r2) || 0) > 0).map(r => r[pf]))); // Conversion 2
    sd.rows.forEach((rows, i) => rows.forEach(r => {
      const sp = num(r[SUMF.spend]) || 0;
      const x = { spend: sp, leads: num(r[SUMF.leads]) || 0, rev: num(r[STR_F.rev]) || 0, rSpend: revPubs[i].has(r[pf]) ? sp : 0, leads2: num(r.__l2) || 0, rev2: num(r.__r2) || 0, rSpend2: revPubs2[i].has(r[pf]) ? sp : 0 };
      addSums(total[i], x);
      if (!keyOf) return;
      const k = keyOf(r);
      if (!segs.has(k)) segs.set(k, { name: k, v: z(), mcs: new Set() });
      const s = segs.get(k);
      addSums(s.v[i], x);
      s.mcs.add(r[f('media_channel')]);
    }));
    const all = [...segs.values()].filter(s => s.v.some(x => x.spend > 0 || x.leads > 0))
      .sort((a, b) => (b.v[0].spend + b.v[3].spend) - (a.v[0].spend + a.v[3].spend));
    return { wins: sd.wins, total, list: all.slice(0, SNAP_MAX), hidden: Math.max(0, all.length - SNAP_MAX), capped: sd.capped, revPubs: [...new Set(revPubs.flatMap(x => [...x]))].sort(), revPubs2: [...new Set(revPubs2.flatMap(x => [...x]))].sort() };
  }

  renderSnapshot() {
    const s = this.snapData();
    const eff = this.eff;
    const by = this.snap.by;
    const keys = ['spend', 'leads', eff, ...(this.c2On ? ['leads2', `${eff}2`] : [])];
    const lead = html`${this.rsel('Rows by', by, [SNAP_BY[0], ...this.segByOpts()], v => { this.snap = { ...this.snap, by: v }; }, INFO.snapBy)}
      ${by !== 'total' && !SEG_DIMS[by] ? this.dlNote() : nothing}`;
    let body;
    const mr = monthRule(this.meta.dataEnd);
    let sub = mr.on ? `Latest complete weeks and ${monthName(mr.prev)} (complete month): ${monthName(mr.cur)} has only ${mr.days} ${mr.days === 1 ? 'day' : 'days'} of data so far` : 'Latest complete weeks and the month to date';
    if (this.d.err && this.d.err.loadSnap) body = html`<div class="ss-empty" role="alert"><b>Could not load.</b><span>${this.d.err.loadSnap}</span></div>`;
    else if (!s) body = html`<div class="ss-sk">Loading…</div>`;
    else if (s.total.every(x => x.spend === 0 && x.leads === 0)) body = this.emptyState('No data in these weeks', 'No spend or conversions in the last three weeks or this month for these filters.');
    else {
      const wl = s.wins;
      sub = `Weeks run Monday to Sunday · ending ${labY(this.meta.dataEnd)}, the latest day of data${mr.on ? ` · ${monthName(mr.cur)} has only ${mr.days} ${mr.days === 1 ? 'day' : 'days'} of data, so the month row is ${monthName(mr.prev)} (complete month)` : ''}`;
      // Ratios from the summed totals; div returns null (n/a) when the denominator is 0.
      const val = (k, x) => {
        const two = !!C2_BASE[k];
        const b = baseK(k);
        const L = two ? x.leads2 : x.leads;
        const R = two ? x.rev2 : x.rev;
        return b === 'spend' ? x.spend : b === 'leads' ? L : b === 'cpl' ? div(x.spend, L) : R > 0 ? div(R, two ? x.rSpend2 : x.rSpend) : null;
      };
      const naTip = k => (baseK(k) === 'roas' ? ROAS_NA_NOTE : `No ${this.ml(C2_BASE[k] ? 'leads2' : 'leads').toLowerCase()}, so ${this.ml(k)} is n/a.`);
      const cell = (k, x) => { const v = val(k, x); return nz(v) ? html`<td class="na" title=${naTip(k)}>${NA}</td>` : html`<td title=${fullF(k, v)}>${M[k].f(v)}</td>`; };
      // Programmatic gaps: a change over them, with Programmatic in the block, reads Incomplete data (rule of the KPI cards).
      const incOf = (mcs, a, b) => (!mcs || mcs.has(PROGRAMMATIC)) && (this.incomplete(a) || this.incomplete(b));
      const chgCell = (k, a, b, inc) => {
        if (inc) return html`<td class="md-inc" title=${INCOMPLETE_TIP}>${INCOMPLETE}</td>`;
        const r = chg(k, val(k, a), val(k, b));
        return html`<td class=${r.c} title=${r.r == null ? 'The base is 0 or n/a, so the change is n/a.' : ''}>${r.t}</td>`;
      };
      const block = (name, v, mcs) => html`<tbody class="num">
        ${name ? html`<tr class="md-grp"><td class="l" colspan=${2 + keys.length}>${name}</td></tr>` : nothing}
        ${wl.map((w, i) => html`<tr><td class="l md-per">${w.l}</td><td class="l md-dt">${rgDash(w.g)}</td>${keys.map(k => cell(k, v[i]))}</tr>`)}
        <tr class="md-cmp"><td class="l md-per">WoW</td><td class="l md-dt">Last Week vs Week Before</td>${keys.map(k => chgCell(k, v[0], v[1], incOf(mcs, wl[0].g, wl[1].g)))}</tr>
        <tr class="md-cmp"><td class="l md-per">Wo2W</td><td class="l md-dt">Last Week vs 2 Weeks Ago</td>${keys.map(k => chgCell(k, v[0], v[2], incOf(mcs, wl[0].g, wl[2].g)))}</tr></tbody>`;
      const segName = SEG_DIMS[by] || `Position ${by}`;
      const noRev = eff === 'roas' && s.total.every(x => !(x.rev > 0));
      body = html`<div class="ss-tw md-psnap"><table>
        <thead><tr><th class="l">Period</th><th class="l">Dates</th>${keys.map(k => html`<th title=${C2_BASE[k] ? `Conversion 2: ${this.convLabel(2)}` : ['leads', 'cpl', 'roas'].includes(k) ? `Conversion 1: ${this.convLabel(1)}` : ''}>${this.ml(k)}</th>`)}</tr></thead>
        ${block(by === 'total' ? '' : 'Total', s.total, null)}
        ${by === 'total' ? nothing : s.list.map(x => block(`${segName}: ${x.name}`, x.v, x.mcs))}</table></div>
        <p class="ss-cap">${this.c2On ? `${this.ml('leads')} = Conversion 1 (${this.convLabel(1)}); Conv 2 = ${this.convLabel(2)}. ` : ''}${s.hidden ? `${s.hidden} smaller segment${s.hidden === 1 ? '' : 's'} not shown (ranked by last week plus month-to-date spend). ` : ''}WoW and Wo2W are the % change of each column. Ratios come from the summed totals; n/a means a zero denominator. These rows follow the filters but not the date range.${noRev ? ` ${ROAS_NA_NOTE}` : eff === 'roas' && s.revPubs.length ? ` ROAS counts only the publishers that report revenue in each row’s window (${s.revPubs.join(', ')}), as on the Strategic tab.` : ''}${s.capped ? ' A query hit the 5,000-row limit, so totals may be incomplete.' : ''}</p>`;
    }
    return this.tile('snap', 'Performance snapshot', INFO.snap, body, { lead, sub });
  }

  // Budget pacing data, kept separate from the card so a monthly target can be added later without touching the math.
  // Shape: { month, mtd, l7, projected, inc, target }. With a target, the same object will also carry
  // vsTarget (projected / target − 1), idealDaily ((target − mtd) / days remaining) and status (on / over / under).
  pacing() {
    const e = this.applied.end;
    const [y, m] = ymd(e);
    const start = Date.UTC(y, m, 1);
    const dim = daysIn(y, m);
    const elapsed = Math.round((e - start) / DAY) + 1;
    const remaining = dim - elapsed;
    const month = { y, m, g: [start, e], daysIn: dim, elapsed, remaining, pctElapsed: elapsed / dim };
    if (!this.d.daily) return { month, mtd: null, l7: null, projected: null, inc: false, target: null };
    const mtd = this.sumRange(this.d.daily, month.g).spend;
    // Last 7 days ending on the last day of the range (they can reach into last month); fewer at the very start of the data.
    const l7s = Math.max(e - 6 * DAY, this.meta.dataMin);
    const days = Math.round((e - l7s) / DAY) + 1;
    const avg = this.sumRange(this.d.daily, [l7s, e]).spend / days;
    const l7 = { g: [l7s, e], days, avg };
    // Same "Incomplete data" rule as the KPI cards: a Programmatic gap inside the last 7 days, with Programmatic in scope.
    const inc = this.incomplete(l7.g);
    const projected = remaining > 0 ? mtd + avg * remaining : mtd;
    // Future: target = the monthly target input for this month (null until it exists).
    return { month, mtd, l7, projected, inc, target: null };
  }

  renderPace() {
    const pc = this.pacing();
    const mo = pc.month;
    const ready = pc.mtd != null;
    const incCell = html`<td class="md-inc" title=${INCOMPLETE_TIP}>${INCOMPLETE}</td>`;
    const l7lab = ready && pc.l7.days < 7 ? `L${pc.l7.days}D` : 'L7D';
    // Rows of the small table. A target will add a "vs target" cell to Projected EOM and an "Ideal daily (remaining)" row.
    const rows = [
      { k: 'proj', l: 'Projected EOM', inc: pc.inc && mo.remaining > 0, v: ready ? KPI_F.spend.f(pc.projected) : '…', t: !ready ? '' : mo.remaining > 0 ? `${M.spend.f(pc.mtd)} + ${M.spend.f(pc.l7.avg)} × ${mo.remaining} day${mo.remaining === 1 ? '' : 's'} left` : 'The range ends on the last day of the month: projected = spend to date' },
      { k: 'avg', l: `Daily avg (${l7lab})`, inc: pc.inc, v: ready ? KPI_F.spend.f(pc.l7.avg) : '…', t: ready ? `Average daily spend, ${rgText(pc.l7.g)} (${pc.l7.days} day${pc.l7.days === 1 ? '' : 's'})` : '' },
      { k: 'elapsed', l: 'Month elapsed', inc: false, v: pct(mo.pctElapsed, 0), t: `${mo.elapsed} of ${mo.daysIn} days`, sub: `${mo.elapsed} of ${mo.daysIn} days` },
    ];
    // Future, with a target: a progress bar (spend vs target, marker at mo.pctElapsed) goes between the headline and the
    // table, and the chip below becomes the On pace / Overpacing / Underpacing badge. No status colours without a target.
    const body = html`<div class="md-paceb">
      <span class="md-plab">Spend to date</span><span class="md-big" title=${ready ? fullF('spend', pc.mtd) : ''}>${ready ? KPI_F.spend.f(pc.mtd) : '…'}</span>
      <table class="md-pacet"><tbody>${rows.map(r => html`<tr data-k=${r.k}><th scope="row">${r.l}</th>${r.inc ? incCell : html`<td title=${r.t}>${r.v}${r.sub ? html`<span class="md-psub">${r.sub}</span>` : nothing}</td>`}</tr>`)}</tbody></table>
      <span class="md-target">Target not set</span></div>`;
    return this.tile('pace', 'Budget pacing', INFO.pace, body, { cls: 'md-pace', sub: `${MONTHS[mo.m]} ${mo.y} · ${rgText(mo.g)}` });
  }

  renderChannelTrend() {
    const dl = this.d.daily;
    const k = this.vc.trendMetric;
    const ls = lastSun(this.applied.end);
    const weeks = Array.from({ length: 12 }, (_, i) => { const end = ls - (11 - i) * 7 * DAY; return [end - 6 * DAY, end]; });
    const head = html`<div class="ss-vc">${this.vsel('Line metric', 'The metric drawn per media channel.', k, TREND_METRICS.map(x => ({ v: x, l: this.ml(x) })), v => this.setVC('trendMetric', v))}</div>`;
    let body;
    if (this.d.err && this.d.err.loadDaily) body = html`<div class="ss-empty" role="alert"><b>Could not load.</b><span>${this.d.err.loadDaily}</span></div>`;
    else if (!dl) body = html`<div class="ss-sk">Loading trend…</div>`;
    else {
      const chans = (this.applied.mc ? [this.applied.mc] : this.opts.mcs).filter(ch => weeks.some(g => this.sumRange(dl, g, ch).n));
      const tot = weeks.map(g => this.sumRange(dl, g));
      const bars = tot.map(x => x.spend);
      const lines = chans.map((ch, i) => ({ name: ch, color: SERIES[i % SERIES.length], values: weeks.map(g => this.sumRange(dl, g, ch)[k]) }));
      const labels = weeks.map(g => lab(g[0]));
      body = !tot.some(x => x.n) ? this.emptyState('No data for this selection', 'Try clearing a filter.') : html`
        <div class="ss-lg">${this.lgi('trend', 'bars', 'Total spend (left axis)', html`<i style="background:${C.track};opacity:.5"></i>`)}${lines.map(l => this.lgi('trend', l.name, `${l.name} · ${this.ml(k)} (right axis)`, html`<i style=${`background:${l.color};height:3px;vertical-align:3px`}></i>`))}</div>
        <div class="ss-svg" @click=${this.chartEv((e, i, si) => { const g = weeks[i]; const ch = si == null ? null : lines[si].name; this.openMenu(e, `${ch ? `<b>${esc(ch)}</b> · ` : ''}Week <b>${esc(span(g))}</b>`, { title: `${ch ? `${ch}, ` : ''}week of ${lab(g[0])}`, g, extra: ch ? { [f('media_channel')]: lookerValue(ch) } : {}, skip: ch ? ['media_channel'] : [], chips: ch ? [['Media channel', ch]] : [] }); })} @keydown=${this.chartEv((e, i, si) => { const g = weeks[i]; const ch = si == null ? null : lines[si].name; this.openMenu(e, `${ch ? `<b>${esc(ch)}</b> · ` : ''}Week <b>${esc(span(g))}</b>`, { title: `${ch ? `${ch}, ` : ''}week of ${lab(g[0])}`, g, extra: ch ? { [f('media_channel')]: lookerValue(ch) } : {}, skip: ch ? ['media_channel'] : [], chips: ch ? [['Media channel', ch]] : [] }); })} .chart=${W => comboLines({ W, H: 290, aria: `Total spend and ${this.ml(k)} by media channel, last 12 weeks`, labels, bars: this.isOff('trend', 'bars') ? [] : bars, barName: 'Total spend', bfmt: M.spend.f, lines: lines.map(l => ({ ...l, off: this.isOff('trend', l.name) })), lfmt: usdC, rfmt: axisOf(k), vfmt: M[k].f })}></div>
        ${this.srTable(`Total spend and ${this.ml(k)} by week`, ['Week', 'Total spend', ...chans.map(ch => `${ch} ${this.ml(k)}`)], weeks.map((g, i) => [span(g), M.spend.f(bars[i]), ...lines.map(l => M[k].f(l.values[i]))]))}
        <p class="ss-cap">12 complete weeks, Monday to Sunday, ${rgText([weeks[0][0], ls])}. Each point is computed from that week’s summed totals; a missing point means no source or a zero denominator.</p>
        ${this.gapCaption([weeks[0][0], ls])}`;
    }
    return this.tile('trend', 'Trends by channel', INFO.trend, body, { cls: 'md-trend', head, sub: 'Weekly spend with one line per media channel' });
  }

  renderOverview() {
    const w = this.win;
    return html`<div class="ss-vhead"><h1>Overview</h1><p class="ss-q">How is the account performing?</p><p>Cross-channel performance for <b>${rgText(w.cur)}</b>${w.cmp ? html` against the ${this.cmpShort()} (${rgText(w.cmp)})` : ' (no comparison)'}. The Performance snapshot always shows the latest complete weeks; budget pacing and the channel trend end on ${labY(w.e)}.</p></div>
      <div class="md-stack">
        <section class="md-shot">${this.renderKpis()}${this.renderSnapshot()}</section>
        <div class="md-row2">${this.renderPace()}${this.renderChannelTrend()}</div>
      </div>`;
  }

  // ---------- Tab 2: Performance by period
  periodModel() {
    const dl = this.d.daily;
    const e = this.applied.end;
    const [y, m, d] = ymd(e);
    const gran = this.vc.gran;
    const rows = [];
    const extra = [];
    if (gran === 'Day') {
      for (let t = Date.UTC(y, m, 1); t <= e; t += DAY) rows.push({ label: lab(t), short: lab(t), dow: DOW[dowOf(t)], g: [t, t], m: this.sumRange(dl, [t, t]) });
      extra.push({ kind: 'tot', label: `Total ${MONTHS[m]} 1–${d}`, m: this.sumRange(dl, [Date.UTC(y, m, 1), e]) });
      extra.push({ kind: 'chg', label: `DoD · ${DOW[dowOf(e)]} ${lab(e)} vs ${DOW[dowOf(e - DAY)]} ${lab(e - DAY)}`, a: [e, e], b: [e - DAY, e - DAY] });
    } else if (gran === 'Week') {
      const ls = lastSun(e);
      for (let i = 7; i >= 0; i -= 1) { const end = ls - i * 7 * DAY; const g = [end - 6 * DAY, end]; rows.push({ label: span(g), short: `Wk ${lab(g[0])}`, g, m: this.sumRange(dl, g) }); }
      const lw = [ls - 6 * DAY, ls];
      const pw = [lw[0] - 7 * DAY, lw[1] - 7 * DAY];
      const ly = [lw[0] - 364 * DAY, lw[1] - 364 * DAY];
      extra.push({ kind: 'chg', label: `WoW · ${span(lw)} vs ${span(pw)}`, a: lw, b: pw });
      extra.push({ kind: 'idx', label: 'WoW index (100 = previous week)', a: lw, b: pw });
      extra.push({ kind: 'val', label: `Same week last year · ${rgText(ly)}`, m: this.sumRange(dl, ly) });
      extra.push({ kind: 'chg', label: `vs same week last year · ${span(lw)} vs ${rgText(ly)}`, a: lw, b: ly });
    } else {
      for (let mm = 0; mm <= m; mm += 1) {
        const a = Date.UTC(y, mm, 1);
        const b = mm === m ? e : Date.UTC(y, mm + 1, 1) - DAY;
        rows.push({ label: `${MONTHS[mm]} ${y}${mm === m ? ` (MTD to ${lab(e)})` : ''}`, short: MONTHS[mm], g: [a, b], m: this.sumRange(dl, [a, b]) });
      }
      extra.push({ kind: 'tot', label: `Total ${y} to date`, m: this.sumRange(dl, [Date.UTC(y, 0, 1), e]) });
      // Average of the complete months (the current month is month to date): averaged sums, ratios from those sums.
      const full = rows.slice(0, m).map(r => r.m).filter(x => x.n);
      const avg = full.length ? calc(full.reduce((s, x) => { [...SUM_KEYS, 'leads2'].forEach(k => { s[k] += (x[k] || 0) / full.length; }); return s; }, { n: 1, spend: 0, imps: 0, clicks: 0, leads: 0, leads2: 0 })) : calc(null);
      extra.push({ kind: 'tot', label: `Average per complete month (${full.length})`, m: avg });
      const cur = [Date.UTC(y, m, 1), e];
      const [py, pm] = m === 0 ? [y - 1, 11] : [y, m - 1];
      const mom = [Date.UTC(py, pm, 1), Date.UTC(py, pm, Math.min(d, daysIn(py, pm)))];
      const yoy = [Date.UTC(y - 1, m, 1), Date.UTC(y - 1, m, Math.min(d, daysIn(y - 1, m)))];
      extra.push({ kind: 'chg', label: `MoM (MTD) · ${rgText(cur)} vs ${rgText(mom)}`, a: cur, b: mom });
      extra.push({ kind: 'chg', label: `YoY (MTD) · ${rgText(cur)} vs ${rgText(yoy)}`, a: cur, b: yoy });
    }
    return { rows, extra };
  }

  // ---------- Performance by period, "Rows by" a dimension (item 3)
  prowOpts() { return [...PROW_DIMS, ...this.taxPositions().map(p => ({ v: p.v, l: p.l, pos: true }))]; }

  prowDef(v = this.vc.prow) { return PROW_DIMS.find(x => x.v === v) || (/^\d+$/.test(v) ? { v, l: `Position ${v}`, pos: true } : PROW_DIMS[0]); }

  // The latest period of the toggle against the one before, the same comparisons the Date view uses:
  // Day = end date vs the day before (DoD); Week = last complete Monday–Sunday week vs the week before (WoW);
  // Month = month to date vs the same day range of the previous month (MoM, MTD).
  periodPair() {
    const e = this.applied.end;
    const [y, m, d] = ymd(e);
    const gran = this.vc.gran;
    if (gran === 'Day') return { cur: [e, e], prev: [e - DAY, e - DAY], tag: 'DoD' };
    if (gran === 'Week') { const ls = lastSun(e); const cur = [ls - 6 * DAY, ls]; return { cur, prev: [cur[0] - 7 * DAY, cur[1] - 7 * DAY], tag: 'WoW' }; }
    const [py, pm] = m === 0 ? [y - 1, 11] : [y, m - 1];
    return { cur: [Date.UTC(y, m, 1), e], prev: [Date.UTC(py, pm, 1), Date.UTC(py, pm, Math.min(d, daysIn(py, pm)))], tag: 'MoM (MTD)' };
  }

  // The rows of both periods, grouped by the dimension (positions and Campaign from the campaign name). Publisher always
  // rides along so ROAS can use the Overview rule (revenue / spend of the publishers that report revenue in the period).
  async loadProws(tok) {
    const def = this.prowDef();
    if (def.v === 'date') return;
    const pp = this.periodPair();
    const key = JSON.stringify([def.pos ? 'campaign' : def.v, pp.cur, pp.prev]);
    if (this.d.prows && this.d.prows.key === key && (this.d.prows.cur || this.d.prows.loading)) return;
    this.setD({ prows: { key, loading: true } });
    const fld = f(def.pos ? 'campaign' : def.field);
    const dims = [...new Set([fld, f('publisher'), f('media_channel')])];
    const get = g => this.q2([...dims, ...STR_FIELDS], this.filters({ [f('date_date')]: range(g[0], g[1]) }), [`${f('total_cost')} desc`], '5000');
    const [cur, prev] = await Promise.all([get(pp.cur), get(pp.prev)]);
    if (this.stale(tok) || !this.d.prows || this.d.prows.key !== key) return;
    this.setD({ prows: { key, cur, prev, pp, capped: cur.length >= 5000 || prev.length >= 5000 } });
  }

  setProw(k, v) {
    this.vc = { ...this.vc, [k]: v };
    if (this.prowDef().v === 'date') return;
    const err = { ...(this.d.err || {}) };
    delete err.loadProws;
    this.setD({ err });
    this.run(this.tok, null, ['loadProws']);
  }

  // One row per value: summed sums of both periods (Strategic sums, so ratios come from totals), plus the Total row.
  prowModel() {
    const pr = this.d.prows;
    if (!pr || !pr.cur) return null;
    const def = this.prowDef();
    const cf = f('campaign');
    const pf = f('publisher');
    const mf = f('media_channel');
    const dl = this.applied.dl;
    const keyOf = def.pos ? (r => partOf(r[cf], dl, +def.v - 1) ?? noPos(def.v)) : (r => { const v = r[f(def.field)]; return v == null || v === '' ? '(none)' : String(v); });
    const mk = name => ({ name, cur: zeroSeg(), prev: zeroSeg(), rcur: 0, rprev: 0, rcur2: 0, rprev2: 0, mcs: new Set() });
    const map = new Map();
    const tot = mk('Total');
    [['cur', 'rcur', pr.cur], ['prev', 'rprev', pr.prev]].forEach(([side, rk, rows]) => {
      const revPubs = new Set(rows.filter(r => (num(r[STR_F.rev]) || 0) > 0).map(r => r[pf]));
      const revPubs2 = new Set(rows.filter(r => (num(r.__r2) || 0) > 0).map(r => r[pf])); // Conversion 2
      rows.forEach(r => {
        const k = keyOf(r);
        if (!map.has(k)) map.set(k, mk(k));
        const x = map.get(k);
        const sm = segSumsOf(r);
        const rs = revPubs.has(r[pf]) ? sm.spend : 0;
        const rs2 = revPubs2.has(r[pf]) ? sm.spend : 0;
        [x, tot].forEach(t => { addSums(t[side], sm); t[rk] += rs; t[`${rk}2`] += rs2; t.mcs.add(r[mf]); });
      });
    });
    const val = (sm, rs, rs2, k) => (k === 'roas' ? (sm.rev > 0 ? div(sm.rev, rs) : null) : k === 'roas2' ? (sm.rev2 > 0 ? div(sm.rev2, rs2) : null) : SEG_OF[k](sm));
    const ek = this.eff === 'roas' ? 'roas' : 'cpl';
    const cols = [...TABLE_COLS.map(k => (k === 'cpl' ? ek : k)), ...(this.c2On ? ['leads2', `${ek}2`] : [])];
    const dks = ['spend', 'leads', ek];
    const inc = this.incomplete(pr.pp.cur) || this.incomplete(pr.pp.prev);
    const fin = x => {
      const v = {};
      const p = {};
      cols.concat(dks).forEach(k => { v[k] = val(x.cur, x.rcur, x.rcur2, k); p[k] = val(x.prev, x.rprev, x.rprev2, k); });
      const d = {};
      dks.forEach(k => { d[k] = chg(k, v[k], p[k]); });
      return { name: x.name, v, p, d, inc: inc && x.mcs.has(PROGRAMMATIC), live: x.cur.spend > 0 || x.cur.imps > 0 || x.cur.leads > 0 || x.prev.spend > 0 || x.prev.imps > 0 || x.prev.leads > 0 };
    };
    const rows = [...map.values()].map(fin).filter(r => r.live);
    return { def, pp: pr.pp, rows, total: fin(tot), cols, dks, capped: pr.capped };
  }

  // Loading, error or empty: the table card alone, so Rows by and the period toggle stay where they are.
  periodShell(head, ctl, body) { return html`${head}<div class="ss-grid">${this.tile('ptable', 'Performance by period', INFO.prow, body, { lead: ctl })}</div>`; }

  renderPeriodDim(head, ctl) {
    const def = this.prowDef();
    const err = this.d.err && this.d.err.loadProws;
    if (err) return this.periodShell(head, ctl, html`<div class="ss-empty" role="alert"><b>Could not load.</b><span>${err}</span></div>`);
    const mdl = this.prowModel();
    if (!mdl) return this.periodShell(head, ctl, html`<div class="ss-sk">Loading…</div>`);
    const { pp, rows, total, cols, dks } = mdl;
    const curTxt = rgText(pp.cur);
    const prevTxt = rgText(pp.prev);
    if (!rows.length) return this.periodShell(head, ctl, this.emptyState('No data for this selection', `No delivery in ${curTxt} or ${prevTxt} for these filters.`));
    const val = (r, k) => (k === 'name' ? r.name : k.startsWith('d_') ? r.d[k.slice(2)].r : r.v[k]);
    const sorted = this.sortList('pdim', rows, val);
    const top = [...rows].sort((a, b) => (b.v.spend || 0) - (a.v.spend || 0)).slice(0, PROW_TOP);
    const short = t => (t.length > 16 ? `${t.slice(0, 15)}…` : t);
    const drillable = !def.pos;
    const openRow = (e, r) => {
      if (!drillable) return;
      const fv = r.name === '(none)' ? 'NULL' : def.v === 'campaign' ? exactCamp(r.name, this.opts.camps) : lookerValue(r.name);
      this.openMenu(e, `${esc(def.l)} <b>${esc(r.name)}</b> · ${esc(span(pp.cur))}`, { title: `${r.name}, ${span(pp.cur)}`, g: pp.cur, extra: { [f(def.field)]: fv }, skip: [def.drill], chips: [[def.l, r.name]] });
    };
    const pick = this.chartEv((e, i) => openRow(e, top[i]));
    const dcell = r => dks.map(k => (r.inc ? html`<td class="md-inc dchg" title=${INCOMPLETE_TIP}>${INCOMPLETE}</td>` : html`<td class="dchg">${this.chip(r.d[k].t, r.d[k].c)}</td>`));
    const cells = r => cols.map(k => html`<td>${M[k].f(r.v[k])}</td>`);
    const chartTitle = `Spend by ${def.l.toLowerCase()} · top ${Math.min(PROW_TOP, rows.length)} of ${rows.length}`;
    return html`${head}
      <div class="ss-grid">
        ${this.tile('pchart', chartTitle, `The ${PROW_TOP} values with the most spend in ${curTxt}: spend in that period and in ${prevTxt} (columns, left axis), and ${this.ml('leads').toLowerCase()} in ${curTxt} (line, right axis). Every value is in the table below.`, html`
          <div class="ss-lg">${this.lgi('pchart', 'bars', `Spend, ${curTxt}`, html`<i class="c1"></i>`)}${this.lgi('pchart', 'bars', `Spend, ${prevTxt}`, html`<i class="c2"></i>`)}${this.lgi('pchart', 'line', `${this.ml('leads')}, ${curTxt} (right axis)`, html`<i class="c3"></i>`)}</div>
          <div class="ss-svg" @click=${pick} @keydown=${pick} .chart=${W => combo({ W, H: 250, aria: chartTitle, labels: top.map(r => short(r.name)), bars: this.isOff('pchart', 'bars') ? [] : top.map(r => r.v.spend), bars2: this.isOff('pchart', 'bars') ? undefined : top.map(r => r.p.spend), line: this.isOff('pchart', 'line') ? null : top.map(r => r.v.leads), lfmt: usdC, rfmt: axisOf('leads') })}></div>
          ${this.srTable(chartTitle, [def.l, `Spend, ${curTxt}`, `Spend, ${prevTxt}`, this.ml('leads')], top.map(r => [r.name, M.spend.f(r.v.spend), M.spend.f(r.p.spend), M.leads.f(r.v.leads)]))}
          ${rows.length > PROW_TOP ? html`<p class="ss-cap">${rows.length - PROW_TOP} more ${rows.length - PROW_TOP === 1 ? 'value is' : 'values are'} in the table.</p>` : nothing}`)}
        ${this.tile('ptable', `${def.l} · ${pp.tag} · ${curTxt} vs ${prevTxt}`, INFO.prow, html`
          <div class="ss-tw md-ptab"><table><thead><tr>${this.th('pdim', 'name', def.l, 'l')}${cols.map(k => this.th('pdim', k, this.ml(k)))}${dks.map(k => this.th('pdim', `d_${k}`, `${this.ml(k)} % chg`))}</tr></thead>
            <tbody class="num">${sorted.map(r => html`<tr class=${drillable ? 'hit' : ''} tabindex=${drillable ? '0' : '-1'} @click=${e => openRow(e, r)} @keydown=${drillable ? this.keyOpen(e => openRow(e, r)) : null}><td class="l name" title=${r.name}><span class="md-nm" title=${r.name}>${wbrName(r.name)}</span></td>${cells(r)}${dcell(r)}</tr>`)}</tbody>
            <tfoot class="num"><tr class="md-tot"><td class="l">Total (${rows.length})</td>${cells(total)}${dcell(total)}</tr></tfoot></table></div>
          <p class="ss-cap">${curTxt} against ${prevTxt} (${pp.tag}). Every value with delivery in either period; the Total row covers all of them and follows every filter. Ratios come from summed totals${this.eff === 'roas' ? '; ROAS is revenue / spend of the publishers that report revenue in the period' : ''}. % chg: green is better, red is worse; spend is never coloured. n/a: no delivery, or a zero denominator.${mdl.capped ? ' Row limit reached: some rows may be missing.' : ''}</p>`, { lead: ctl })}
      </div>`;
  }

  renderPeriod() {
    const gran = this.vc.gran;
    const dl = this.d.daily;
    const isDay = gran === 'Day';
    const head = html`<div class="ss-vhead"><h1>Performance by period</h1><p>Daily, weekly (Monday to Sunday) and monthly totals ending ${labY(this.applied.end)}, the last day of the date range. This tab keeps its own periods and comparisons (DoD, WoW, MoM, YoY). Every ratio is computed from the summed totals of its row.</p></div>
`;
    // Rows by (first) and the Day / Week / Month toggle sit at the top left of the table card; the chart follows them.
    const ctl = html`${this.rsel('Rows by', this.prowDef().v, this.prowOpts(), v => this.setProw('prow', v), INFO.prow)}
      <div class="md-gran">${this.seg([{ v: 'Day', l: 'Day' }, { v: 'Week', l: 'Week' }, { v: 'Month', l: 'Month' }], gran, v => this.setProw('gran', v), 'Period')}</div>${this.prowDef().pos ? this.dlNote() : nothing}`;
    if (this.prowDef().v !== 'date') return this.renderPeriodDim(head, ctl);
    if (this.d.err && this.d.err.loadDaily) return this.periodShell(head, ctl, html`<div class="ss-empty" role="alert"><b>Could not load.</b><span>${this.d.err.loadDaily}</span></div>`);
    if (!dl) return this.periodShell(head, ctl, html`<div class="ss-sk">Loading…</div>`);
    const { rows, extra } = this.periodModel();
    const span1 = isDay ? 2 : 1;
    // Conversion 2 (item 8): its conversions and CPA as two more columns, only when it is set.
    const cols = [...TABLE_COLS, ...(this.c2On ? ['leads2', 'cpl2'] : [])];
    const cells = mm => cols.map(k => html`<td>${M[k].f(mm[k])}</td>`);
    const extraRow = x => {
      if (x.kind === 'tot' || x.kind === 'val') return html`<tr class=${x.kind === 'tot' ? 'md-tot' : 'md-ly'}><td class="l" colspan=${span1}>${x.label}</td>${cells(x.m)}</tr>`;
      const c = this.sumRange(dl, x.a);
      const p = this.sumRange(dl, x.b);
      if (this.incomplete(x.a) || this.incomplete(x.b)) return html`<tr class="md-cmp"><td class="l" colspan=${span1}>${x.label}</td><td class="md-inc" colspan=${cols.length} title=${INCOMPLETE_TIP}>${INCOMPLETE}</td></tr>`;
      const fn = x.kind === 'idx' ? idx : chg;
      return html`<tr class="md-cmp ${x.kind === 'idx' ? 'md-idx' : ''}"><td class="l" colspan=${span1}>${x.label}</td>${cols.map(k => { const r = fn(k, c[k], p[k]); return html`<td class=${r.c}>${r.t}</td>`; })}</tr>`;
    };
    const chartTitle = `Spend and ${this.ml('leads').toLowerCase()} by ${gran.toLowerCase()}`;
    const openRow = (e, r) => this.openMenu(e, `${gran} <b>${esc(r.label)}</b>`, { title: r.label, g: r.g });
    const pick = this.chartEv((e, i) => openRow(e, rows[i]));
    return html`${head}
      <div class="ss-grid">
        ${this.tile('pchart', chartTitle, 'Spend as columns and conversions as a line, one point per row of the table below.', html`
          <div class="ss-lg">${this.lgi('pchart', 'bars', 'Spend (left axis)', html`<i class="c1"></i>`)}${this.lgi('pchart', 'line', `${this.ml('leads')} (right axis)`, html`<i class="c3"></i>`)}</div>
          <div class="ss-svg" @click=${pick} @keydown=${pick} .chart=${W => combo({ W, H: 250, aria: chartTitle, labels: rows.map(r => r.short), bars: this.isOff('pchart', 'bars') ? [] : rows.map(r => r.m.spend), line: this.isOff('pchart', 'line') ? null : rows.map(r => r.m.leads), lfmt: usdC, rfmt: axisOf('leads') })}></div>
          ${this.srTable(chartTitle, ['Period', 'Spend', this.ml('leads')], rows.map(r => [r.label, M.spend.f(r.m.spend), M.leads.f(r.m.leads)]))}`)}
        ${this.tile('ptable', gran === 'Day' ? `Days of ${MONTHS[ymd(this.applied.end)[1]]}` : gran === 'Week' ? 'Last 8 complete weeks' : `Months of ${ymd(this.applied.end)[0]}`, 'Each period with its % changes. Green is better, red is worse; spend is never coloured. See Data & definitions.', html`
          <div class="ss-tw md-ptab"><table><thead><tr>${this.th('pdate', '__date', 'Period', 'l')}${isDay ? html`<th class="l">Day of week</th>` : nothing}${cols.map(k => this.th('pdate', k, this.ml(k)))}</tr></thead>
            <tbody class="num">${this.sortList('pdate', rows, (r, k) => (k === '__date' ? r.g[0] : r.m[k])).map(r => html`<tr class="hit" tabindex="0" @click=${e => openRow(e, r)} @keydown=${this.keyOpen(e => openRow(e, r))}><td class="l">${r.label}</td>${isDay ? html`<td class="l">${r.dow}</td>` : nothing}${cells(r.m)}</tr>`)}${extra.map(extraRow)}</tbody></table></div>
          <p class="ss-cap">${gran === 'Week' ? `Weeks run Monday to Sunday. ${lastSun(this.applied.end) < this.applied.end ? `The current week (${rgText([lastSun(this.applied.end) + DAY, this.applied.end])}) is not complete and is left out. ` : ''}Same week last year is the same dates minus 364 days, so weekdays line up.` : gran === 'Month' ? 'The current month is month to date. MoM and YoY compare the same day range of the previous month and of the same month last year.' : 'DoD compares the end date with the day before.'} n/a: no source, or a zero denominator.</p>`, { lead: ctl })}
      </div>`;
  }

  // ---------- Tab 3: Campaign Deep Dive (adapted from Reporting Suite Stokke: trend + campaign ranking)
  renderDtrend() {
    const w = this.ddWin;
    const fx = this.vc.focus;
    const src = fx ? (this.d.focus && this.d.focus.key === fx.key ? this.d.focus.daily : null) : this.d.daily;
    const a = this.vc.ddA;
    const b = this.vc.ddB;
    const gr = this.vc.ddGrain;
    // Conversion 2 (item 8): its conversions, CVR, CPA and ROAS join both selectors while it is set.
    const mets = [...DD_METRICS, ...(this.c2On ? ['leads2', 'cvr2', 'cpl2', 'roas2'] : [])];
    const head = html`<div class="ss-vc">
      ${this.vsel('Metric', 'The columns (left axis). Picking the metric of the other selector swaps the two.', a, mets.map(k => ({ v: k, l: this.ml(k) })), v => this.setDdPair('ddA', v))}
      ${this.vsel('Paired with', 'Drawn as a line on the right axis. Picking the metric of the other selector swaps the two.', b, mets.map(k => ({ v: k, l: this.ml(k) })), v => this.setDdPair('ddB', v))}
      ${this.vsel('Grain', 'Weeks run Monday to Sunday; the first and last can be partial.', gr, [{ v: 'Day', l: 'Day' }, { v: 'Week', l: 'Week' }], v => this.setVC('ddGrain', v))}</div>`;
    const usesRev = [a, b].some(k => k === 'rev' || k === 'roas');
    const usesRev2 = [a, b].includes('roas2');
    const rv = fx ? (this.d.focus && this.d.focus.key === fx.key ? this.d.focus.rev : null) : this.d.ddRev;
    const rv2 = fx ? (this.d.focus && this.d.focus.key === fx.key ? this.d.focus.rev2 : null) : this.d.ddRev2;
    const errK = fx ? 'loadFocus' : this.d.err && this.d.err.loadDdRev && usesRev ? 'loadDdRev' : 'loadDaily';
    let body;
    if (this.d.err && this.d.err[errK]) body = html`<div class="ss-empty" role="alert"><b>Could not load.</b><span>${this.d.err[errK]}</span></div>`;
    else if (!src || (usesRev && !rv) || (usesRev2 && !rv2)) body = html`<div class="ss-sk">Loading trend…</div>`;
    else {
      const bk = g => {
        const out = [];
        if (gr === 'Day') { for (let t = g[0]; t <= g[1]; t += DAY) out.push([t, t]); return out; }
        let s = g[0];
        while (s <= g[1]) { const end = Math.min(g[1], s + ((7 - dowOf(s)) % 7) * DAY); out.push([s, end]); s = end + DAY; }
        return out;
      };
      const cb = bk(w.cur);
      const pb = w.prev ? bk(w.prev) : [];
      // Revenue and ROAS per bucket from the revenue rows of the bucket's own period: ROAS = revenue / spend of the
      // publishers that report revenue in that period; a period without revenue reads n/a (never 0.00x).
      // Conversion 2's ROAS the same way, from its own revenue rows (rv2).
      const sumRev = (src2, side, g) => { let rev = 0; let rs = 0; for (let t = g[0]; t <= g[1]; t += DAY) { const x = src2[side].days.get(iso(t)); if (x) { rev += x.rev; rs += x.rs; } } return { rev, rs, has: src2[side].pubs.length > 0 }; };
      const withRev = (m, side, g) => {
        if (!m) return m;
        const o = { ...m, roas2: null };
        if (rv && rv[side]) { const x = sumRev(rv, side, g); o.rev = x.has && m.n ? x.rev : null; o.roas = x.has && x.rev > 0 ? div(x.rev, x.rs) : null; }
        if (rv2 && rv2[side]) { const x = sumRev(rv2, side, g); o.rev2 = x.has && m.n ? x.rev : null; o.roas2 = x.has && x.rev > 0 ? div(x.rev, x.rs) : null; }
        return o;
      };
      const cur = cb.map(g => withRev(this.sumRange(src, g), 'cur', g));
      const prev = cb.map((_, i) => (pb[i] ? withRev(this.sumRange(src, pb[i]), 'prev', pb[i]) : null));
      const revNote = !usesRev || !rv ? '' : !rv.cur.pubs.length ? ` ${ROAS_NA_NOTE}` : ` ROAS counts only the publishers that report revenue in each period (current: ${rv.cur.pubs.join(', ')}${rv.prev ? `; ${this.cmpShort()}: ${rv.prev.pubs.length ? rv.prev.pubs.join(', ') : 'none'}` : ''}), as on the Overview and the Strategic tab.`;
      const labels = cb.map(g => (gr === 'Day' ? lab(g[0]) : `Wk ${lab(g[0])}`));
      const inc = this.incomplete(w.cur, fx ? fx.mc : null) || this.incomplete(w.prev, fx ? fx.mc : null);
      const pick = this.chartEv((e, i) => { const g = cb[i]; this.openMenu(e, `${fx ? `<b>${esc(fx.name)}</b> · ` : ''}${gr} <b>${esc(span(g))}</b>`, { title: `${fx ? `${fx.name}, ` : ''}${span(g)}`, g, ...this.focusCtx(fx) }); });
      body = !cur.some(x => x.n) ? this.emptyState('No data for this selection', 'Try a longer period or clear a filter.') : html`
        <div class="ss-lg">${this.lgi('ddtrend', 'a', this.ml(a), html`<i class="c1"></i>`)}${w.prev ? this.lgi('ddtrend', 'a', `${this.ml(a)}, ${this.cmpShort()}`, html`<i class="c2"></i>`) : nothing}${this.lgi('ddtrend', 'b', `${this.ml(b)} (right axis)`, html`<i class="c3"></i>`)}${w.prev ? this.lgi('ddtrend', 'b', `${this.ml(b)}, ${this.cmpShort()}`, html`<i class="c4"></i>`) : nothing}</div>
        <div class="ss-svg" @click=${pick} @keydown=${pick} .chart=${W => combo({ W, H: 260, aria: `${this.ml(a)} trend`, labels, bars: this.isOff('ddtrend', 'a') ? [] : cur.map(x => x[a]), bars2: this.isOff('ddtrend', 'a') ? undefined : prev.map(x => (x ? x[a] : null)), line: this.isOff('ddtrend', 'b') ? null : cur.map(x => x[b]), line2: this.isOff('ddtrend', 'b') ? null : prev.map(x => (x ? x[b] : null)), lfmt: axisOf(a), rfmt: axisOf(b) })}></div>
        ${this.srTable(`${this.ml(a)} and ${this.ml(b)} by ${gr.toLowerCase()}`, ['Period', this.ml(a), `${this.ml(a)}, previous`, this.ml(b), `${this.ml(b)}, previous`], cb.map((g, i) => [span(g), M[a].f(cur[i][a]), M[a].f(prev[i] && prev[i][a]), M[b].f(cur[i][b]), M[b].f(prev[i] && prev[i][b])]))}
        ${inc ? html`<p class="ss-warn">⚠ ${INCOMPLETE}: ${INCOMPLETE_TIP}</p>` : nothing}
        <p class="ss-cap">${w.prev ? `${rgText(w.cur)} against ${rgText(w.prev)}, aligned by position.` : `${rgText(w.cur)}, no comparison.`}${gr === 'Week' ? ' The first and last weeks can be partial.' : ''} Ratios come from each bucket's summed totals.${revNote}</p>`;
    }
    return this.tile('ddtrend', fx ? `Trend · ${fx.name}` : 'Trend · all campaigns in scope', INFO.ddtrend, body, { head, sub: fx ? `${fx.mc}${fx.ctype ? ` · ${fx.ctype}` : ''}` : 'When did the result change?' });
  }

  // Drill context of one campaign (the same three fields the focus query uses).
  focusCtx(fx) {
    if (!fx) return {};
    const extra = { [f('campaign')]: exactCamp(fx.name, this.opts.camps), [f('media_channel')]: lookerValue(fx.mc) };
    if (fx.ctype) extra[f('channel')] = lookerValue(fx.ctype);
    return { extra, skip: ['campaign', 'media_channel', ...(fx.ctype ? ['ctype'] : [])], chips: [['Campaign', fx.name], ['Media channel', fx.mc], ...(fx.ctype ? [['Campaign Type', fx.ctype]] : [])] };
  }

  renderDrank() {
    const c = this.d.camps;
    const fx = this.vc.focus;
    let body;
    if (this.d.err && this.d.err.loadCamps) body = html`<div class="ss-empty" role="alert"><b>Could not load.</b><span>${this.d.err.loadCamps}</span></div>`;
    else if (!c) body = html`<div class="ss-sk">Loading…</div>`;
    else {
      const rows = c.rows.filter(r => r.m.spend > 0 || r.m.imps > 0);
      if (!rows.length) body = this.emptyState('No campaigns for this selection', 'Try a longer period or clear a filter.');
      else {
        // Compare metric: the bar column shows current / previous and the Δ column its % change.
        const K = this.rankKey();
        const cols = this.applied.mc === PAID_SEARCH ? DR_COLS : DR_COLS.filter(k => !DR_SEARCH.includes(k));
        const pv = r => (r.p ? r.p[K] : null);
        const okV = v => !nz(v);
        const max = Math.max(1e-9, ...rows.flatMap(r => [r.m[K], pv(r)].filter(okV)));
        const incW = this.incomplete(c.w.cur) || this.incomplete(c.w.prev);
        const val = (r, k) => (k === 'name' ? r.name : k === 'mc' ? `${r.mc}\u0001${r.ctype}` : k === '__chg' ? chg(K, r.m[K], pv(r)).r : k === '__m' ? r.m[K] : r.m[k]);
        const dTxt = d => (d.r == null ? NA : `${d.r > 0.0005 ? '▲ ' : d.r < -0.0005 ? '▼ ' : ''}${Math.abs(100 * d.r).toFixed(1)}%`);
        const vTxt = v => (okV(v) ? M[K].f(v) : '—');
        const bars = (cv, pvv, hide) => html`<span class="md-bars" aria-hidden=${hide ? 'true' : 'false'} style=${hide ? 'visibility:hidden' : ''}>${okV(cv) ? html`<b style=${`width:${((100 * cv) / max).toFixed(1)}%`}></b>` : html`<s></s>`}${okV(pvv) ? html`<i style=${`width:${((100 * pvv) / max).toFixed(1)}%`}></i>` : html`<s></s>`}</span>`;
        const fTip = v => (okV(v) ? fullF(K, v) : '—');
        const cmpCell = (cv, pvv, hide) => html`<td class="selm" title=${`Current ${fTip(cv)} · previous ${fTip(pvv)}`}><span class="md-cp">${vTxt(cv)} / ${c.w.prev ? vTxt(pvv) : '—'}</span>${bars(cv, c.w.prev ? pvv : null, hide)}</td>`;
        const sorted = this.sortList('drank', rows, val);
        const shown = this.vc.all.drank ? sorted : sorted.slice(0, 25);
        const pick = r => this.setFocus(fx && fx.key === r.key ? null : { key: r.key, name: r.name, mc: r.mc, ctype: r.ctype });
        const drill = (e, r) => {
          const on = fx && fx.key === r.key;
          this.openMenu(e, `Campaign <b>${esc(r.name)}</b>`, { title: r.name, g: c.w.cur, ...this.focusCtx({ name: r.name, mc: r.mc, ctype: r.ctype }) },
            [{ label: on ? 'Clear the trend focus' : 'Follow in the trend', note: 'Same as selecting the row', run: () => pick(r) }]);
        };
        body = html`<div class="ss-lg"><span><i class="c1"></i>${this.ml(K)}, ${rgText(c.w.cur)}</span>${c.w.prev ? html`<span><i class="md-prevsw"></i>${this.ml(K)}, ${this.cmpShort()}</span>` : nothing}</div>
          <div class="ss-tw md-rank"><table><thead><tr>${this.th('drank', 'name', 'Campaign', 'l')}${this.th('drank', 'mc', 'Channel · type', 'l')}${this.th('drank', '__m', `${this.ml(K)} (current / previous)`, 'selm')}${this.th('drank', '__chg', `Δ ${this.ml(K)}`)}${cols.map(k => this.th('drank', k, DR_HEAD[k] ? html`<span class="md-h2" title=${this.ml(k)}>${DR_HEAD[k][0]}<br>${DR_HEAD[k][1]}</span>` : this.ml(k), 'ctx'))}<th class="md-act"><span class="ss-sr">Drill</span></th></tr></thead>
          <tbody class="num">${shown.map(r => {
    const d = chg(K, r.m[K], pv(r));
    const inc = incW && r.mc === PROGRAMMATIC;
    return html`<tr class="hit ${fx && fx.key === r.key ? 'md-focus' : ''}" tabindex="0" @click=${() => pick(r)} @keydown=${e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(r); } }}>
            <td class="l name" title=${r.name}><span class="md-nm" title=${r.name}>${wbrName(r.name)}</span></td><td class="l md-mct">${r.mc || '—'}${r.ctype ? html`<span class="md-mcts">${r.ctype}</span>` : nothing}</td>
            ${cmpCell(r.m[K], pv(r), false)}
            ${inc ? html`<td class="md-inc" title=${INCOMPLETE_TIP}>${INCOMPLETE}</td>` : html`<td class="dchg">${this.chip(dTxt(d), d.c)}</td>`}
            ${cols.map(k => html`<td class="ctx" title=${fullF(k, r.m[k])}>${M[k].f(r.m[k])}</td>`)}
            <td class="md-act"><button type="button" class="ss-kebab" aria-label=${`Drill options for ${r.name}`} title="Drill by…" @click=${e => drill(e, r)} @keydown=${e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const b = e.currentTarget.getBoundingClientRect(); drill({ stopPropagation() {}, clientX: b.left, clientY: b.bottom }, r); } }}>⋯</button></td></tr>`;
  })}</tbody>
          <tfoot class="num"><tr class="md-tot">${(() => {
    const t = c.total;
    const tp = c.pTotal ? c.pTotal[K] : null;
    const d = chg(K, t[K], tp);
    const inc = incW && c.mcs.has(PROGRAMMATIC);
    return html`<td class="l name">Total (${rows.length} campaigns)</td><td class="l"></td>${cmpCell(t[K], tp, true)}
            ${inc ? html`<td class="md-inc" title=${INCOMPLETE_TIP}>${INCOMPLETE}</td>` : html`<td class="dchg">${this.chip(dTxt(d), d.c)}</td>`}
            ${cols.map(k => html`<td class="ctx" title=${fullF(k, t[k])}>${M[k].f(t[k])}</td>`)}<td class="md-act"></td>`;
  })()}</tr></tfoot></table></div>${this.moreRows('drank', rows.length)}
          <p class="ss-cap">${rows.length} campaigns with delivery. The Total row covers every campaign in scope (not only the rows shown) and follows every filter; its ratios come from summed totals${this.applied.mc === PAID_SEARCH ? ', and Impr. share and Lost IS are weighted over Paid Search delivery only' : ''}.${c.capped ? ' Row limit reached: some campaigns may be missing.' : ''} Click a column header to sort; select a row to follow the campaign in the trend (select it again to clear); ⋯ opens the drill menu. ${c.w.prev ? `The ${this.ml(K)} column shows current / previous (${this.cmpShort()}), with bars on one scale (current in colour, previous in grey); Δ is its % change${M[K].pol === 'n' ? ', not coloured' : `: green is better, red is worse${M[K].pol === 'down' ? ' (lower is better)' : ''}`}. The bar header sorts by the current value, the Δ header by the change.` : 'No comparison is selected, so the previous values and Δ read n/a.'}${baseK(K) === 'roas' ? (() => { const RP = K === 'roas2' ? { cur: c.revPubs.cur2, prev: c.revPubs.prev2 } : c.revPubs; return RP.cur.length ? ` ROAS counts only the publishers that report revenue in each period (current: ${RP.cur.join(', ')}${c.w.prev ? `; ${this.cmpShort()}: ${RP.prev.length ? RP.prev.join(', ') : 'none'}` : ''}).` : ` ${ROAS_NA_NOTE}`; })() : ''}${C2_BASE[K] ? ` Conv 2 = ${this.convLabel(2)}.` : ''} ${this.applied.mc === PAID_SEARCH ? 'Impression share and lost IS: Paid Search only; click share is on the Strategic tab and in the drills.' : 'Impr. share and Lost IS appear when Channel = Paid Search.'}</p>`;
      }
    }
    const head = html`<div class="ss-vc">${this.vsel('Compare', 'The metric shown in the bar and Δ columns.', this.vc.rankCmp, [...RANK_CMP, ...(this.c2On ? ['leads2', 'eff2'] : [])].map(k => ({ v: k, l: this.ml(k === 'eff' ? this.eff : k === 'eff2' ? `${this.eff}2` : k) })), v => this.setVC('rankCmp', v))}</div>`;
    return this.tile('drank', 'Campaign ranking', INFO.rank, body, { head, sub: 'Current against previous period, every channel' });
  }

  renderDeep() {
    const w = this.ddWin;
    const fx = this.vc.focus;
    return html`<div class="ss-vhead"><h1>Campaign Deep Dive</h1><p>Every campaign for <b>${rgText(w.cur)}</b>${w.prev ? html` against the ${this.cmpShort()} (${rgText(w.prev)})` : ' (no comparison)'}. Select a campaign to follow it in the trend.</p></div>
      <div class="md-bar">
        ${fx ? html`<span class="ss-xfpill">Campaign: <b>${fx.name}</b> · ${fx.mc}<button aria-label="Clear the campaign focus" @click=${() => this.setFocus(null)}>×</button></span>` : nothing}</div>
      <div class="ss-grid">${this.renderDtrend()}${this.renderDrank()}</div>`;
  }

  // ---------- Tab 4: Strategic (ported from Reporting Suite Stokke, "Where is the problem?")
  // The window: the date range bar's window (its logic moved to winOf, shared by every tab).
  get strWin() { return this.win; }

  // The last complete Monday–Sunday weeks up to the end of the window (sparklines, weekly line, coverage by week), as in the
  // source dashboard. They end on the last complete week of the date range.
  get strWeeks() {
    const end = lastSun(this.strWin.e);
    const out = [];
    for (let i = STR_WEEKS - 1; i >= 0; i -= 1) { const we = end - i * 7 * DAY; if (we - 6 * DAY >= this.meta.dataMin) out.push([we - 6 * DAY, we]); }
    return out;
  }

  get strKeys() { return (METRIC_SETS.find(s => s.v === this.sg.metricSet) || METRIC_SETS[0]).keys; }

  get segPos() { return this.sg.position; }

  // The field when segmenting by Media Channel or Publisher, null when segmenting by a campaign-name position.
  get segField() { return SEG_DIMS[this.segPos] ? this.segPos : null; }

  get segLabel() { return SEG_DIMS[this.segPos] || `Position ${this.segPos}`; }

  cmpText() { return this.strWin.cmp ? (this.applied.compare === 'yoy' ? 'vs same period last year' : 'vs previous period') : 'no comparison'; }

  // Date range bar (every tab): a preset applies at once; Custom starts from the current window and waits for From / To.
  setRange(key) {
    this.autoMonth = false; // the user's own choice is never overridden
    if (key === 'custom') { const w = this.win; this.applyFilter({ range: 'custom', cs: w.s, ce: w.e }); return; }
    this.applyFilter({ range: key });
  }

  setCustom(which, v) {
    const ms = parse(v);
    if (Number.isNaN(ms)) return;
    const c = Math.max(this.meta.dataMin, Math.min(this.meta.dataEnd, ms));
    const p = { range: 'custom', cs: this.applied.cs, ce: this.applied.ce, [which]: c };
    if (p.cs > p.ce) { if (which === 'cs') p.ce = p.cs; else p.cs = p.ce; }
    this.applyFilter(p);
  }

  setSg(patch) {
    const reload = 'range' in patch || 'cs' in patch || 'ce' in patch || 'compare' in patch;
    this.sg = { ...this.sg, ...patch };
    if (reload) this.reloadStr();
  }

  async reloadStr(ld = false) {
    const err = { ...(this.d.err || {}) };
    delete err.loadStr;
    delete err.loadSbd;
    this.setD({ err, str: null, sbd: null });
    await this.run(this.tok, null, ['loadStr'], ld);
  }

  // Campaign rows (campaign × media channel × publisher) for the window and the comparison, campaign × day rows for the
  // weekly sparklines, and publisher × day rows for the snapshot's mini charts. Every query: AdGroup grain + the filter bar.
  async loadStr(tok) {
    const st = (this.stok += 1);
    this.setD({ strLoading: true });
    try {
      const w = this.strWin;
      const dims = [f('campaign'), f('media_channel'), f('publisher')];
      const get = (g, lead = []) => this.q([...lead, ...dims, ...STR_FIELDS], this.filters({ [f('date_date')]: range(g[0], g[1]) }), [`${f('total_cost')} desc`], '5000');
      const weeks = this.strWeeks;
      // Four weeks per query, so each one stays well under the 5,000-row limit.
      const chunks = [];
      for (let i = 0; i < weeks.length; i += 4) { const part = weeks.slice(i, i + 4); chunks.push([part[0][0], part[part.length - 1][1]]); }
      const [cur, cmp, daily, ...wparts] = await Promise.all([
        get(w.cur), w.cmp ? get(w.cmp) : [],
        this.q([f('date_date'), f('publisher'), f('media_channel'), ...STR_FIELDS], this.filters({ [f('date_date')]: range(w.cur[0], w.cur[1]) }), [`${f('date_date')} asc`], '5000'),
        ...chunks.map(g => get(g, [f('date_date')])),
      ]);
      if (tok !== this.tok || st !== this.stok) return;
      const weekly = [];
      wparts.forEach(rows => rows.forEach(r => { const t = parse(String(r[f('date_date')]).slice(0, 10)); weekly.push({ r, wk: iso(monOf(t)) }); }));
      const capped = [cur, cmp, daily, ...wparts].some(rows => rows.length >= 5000);
      this.setD({ str: { w, weeks, cur, cmp, daily, weekly, capped } });
      if (this.sg.sel) this.run(this.tok, null, ['loadSbd']);
    } finally {
      if (st === this.stok) this.setD({ strLoading: false });
    }
  }

  // Segments: a field (Media Channel, Publisher) or the part of the campaign name at the chosen position.
  segments() {
    const sd = this.d.str;
    if (!sd) return null;
    const cf = f('campaign');
    const { byName, keyOf } = segKeyFn(this.segPos, this.applied.dl);
    const map = new Map();
    const get = n => { if (!map.has(n)) map.set(n, { name: n, cur: zeroSeg(), cmp: zeroSeg(), weeks: new Map(), campaigns: new Set(), campKeys: new Set(), mcs: new Set() }); return map.get(n); };
    // campKeys counts publisher + campaign, since the same name can run on two publishers.
    const ck = r => `${r[f('publisher')]}\u0001${r[cf]}`;
    const take = (rows, side) => rows.forEach(r => { const x = get(keyOf(r)); addSums(x[side], segSumsOf(r)); x.campaigns.add(r[cf]); x.campKeys.add(ck(r)); x.mcs.add(r[f('media_channel')]); });
    take(sd.cur, 'cur');
    take(sd.cmp, 'cmp');
    sd.weekly.forEach(({ r, wk }) => {
      const x = get(keyOf(r));
      if (!x.weeks.has(wk)) x.weeks.set(wk, zeroSeg());
      addSums(x.weeks.get(wk), segSumsOf(r));
    });
    const all = [...map.values()].filter(x => x.cur.spend > 0 || x.cmp.spend > 0).sort((a, b) => b.cur.spend - a.cur.spend);
    return { list: all.slice(0, 15), all, hidden: Math.max(0, all.length - 15), total: all.reduce((a, x) => a + x.cur.spend, 0), example: (sd.cur[0] || {})[cf] || '', segOf: byName, keyOf };
  }

  // Programmatic has missing days: a change that overlaps them, while Programmatic is in the segment, is not judged.
  strInc(mcs = null) {
    const w = this.d.str ? this.d.str.w : this.strWin;
    if (mcs && !mcs.has(PROGRAMMATIC)) return false;
    return this.incomplete(w.cur) || (!!w.cmp && this.incomplete(w.cmp));
  }

  // Snapshot totals: the sum of the campaign rows, so the snapshot and the segment rows add up. ROAS only over the
  // publishers with revenue tracked in the window (as in the reference).
  strSnap() {
    const sd = this.d.str;
    const tot = rows => rows.reduce((a, r) => addSums(a, segSumsOf(r)), zeroSeg());
    const pf = f('publisher');
    const pubs = [...new Set(sd.cur.filter(r => (num(r[STR_F.rev]) || 0) > 0).map(r => r[pf]))].sort();
    const roasOf = rows => { let sp = 0; let rv = 0; rows.forEach(r => { if (pubs.includes(r[pf])) { sp += num(r[SUMF.spend]) || 0; rv += num(r[STR_F.rev]) || 0; } }); return rv > 0 ? div(rv, sp) : null; };
    const val = (s, rows) => { const o = {}; Object.keys(SEG_OF).forEach(k => { o[k] = SEG_OF[k](s); }); o.roas = roasOf(rows); return o; };
    const byDay = new Map();
    sd.daily.forEach(r => { const d = String(r[f('date_date')]).slice(0, 10); if (!byDay.has(d)) byDay.set(d, []); byDay.get(d).push(r); });
    const days = [...byDay.keys()].sort().map(d => val(tot(byDay.get(d)), byDay.get(d)));
    const curS = tot(sd.cur);
    const prevS = sd.w.cmp ? tot(sd.cmp) : null;
    return { cur: val(curS, sd.cur), prev: prevS ? val(prevS, sd.cmp) : null, curS, prevS, days, pubs };
  }

  // A select whose options can be disabled (Breakdown by: Keyword / Search term without Paid Search delivery).
  cbSelD(label, value, opts, onChange, tip = '') {
    return html`<label class="ss-cb"><span>${label}${tip ? this.info(tip) : nothing}</span>${this.dd(label, value, opts, onChange)}</label>`;
  }

  swatch(color) { return html`<i style=${`background:${color};height:3px;width:16px;vertical-align:3px`}></i>`; }

  // The segmentation strip (Segment by, Delimiter, Metric Set, Preview). The date range and comparison are in the bar.
  renderStrBar() {
    const sg = this.segments();
    const parts = String((sg && sg.example) || '').split(this.applied.dl);
    const pos = parseInt(this.segPos, 10) - 1;
    const clearSel = s => (s && s.seg != null ? null : s);
    return html`<section class="ss-tile ss-segstrip" aria-label="Segmentation">
        ${this.cbSel('Segment by', this.segPos, this.segByOpts(), v => this.setSg({ position: v, sel: clearSel(this.sg.sel) }), INFO.segby)}
        ${this.segField ? nothing : this.dlNote()}
        <div class="ss-ms"><span class="l">Metric Set</span>${this.seg(METRIC_SETS.map(s => ({ v: s.v, l: s.l })), this.sg.metricSet, v => this.setSg({ metricSet: v }), 'Metric Set')}</div>
        ${this.segField ? nothing : html`<div class="ss-preview"><span class="pl">Preview</span><code>${parts.map((part, i) => html`${i ? this.applied.dl : ''}<b class=${i === pos ? 'hit' : ''}>${part}</b>`)}</code>${sg ? html`<span>→ segment “${sg.segOf(sg.example)}”</span>` : nothing}</div>`}
      </section>`;
  }

  renderStrSnap() {
    const keys = this.strKeys;
    const head = html`<div class="ss-sect"><h2>Pacing snapshot${this.info(INFO.pkpi)}</h2></div>`;
    if (this.d.err && this.d.err.loadStr) return html`${head}<div class="ss-empty" role="alert"><b>Snapshot could not load.</b><span>${this.d.err.loadStr}</span></div>`;
    if (!this.d.str) return html`${head}<div class="ss-kgrid">${keys.map(k => html`<article class="ss-kpi ss-loading"><div class="ss-kh"><h4>${this.ml(k)}</h4></div><div class="ss-kv">…</div></article>`)}</div>`;
    const p = this.strSnap();
    if (p.curS.spend === 0 && p.curS.clicks === 0) return html`${head}${this.emptyState('No data in this window', 'Try a longer period or clear a filter. A channel with lagging data reads empty here until its data arrives.')}`;
    // n/a rules of the reference: revenue metrics without revenue tracked, view-through without any; shares are Paid Search only.
    const hasRev = p.curS.rev > 0 || (p.prevS && p.prevS.rev > 0);
    const hasVtc = p.curS.vtc > 0 || (p.prevS && p.prevS.vtc > 0);
    const naOf = k => (M[k].value && !hasRev) || (k === 'vtc' && !hasVtc) || (SHARE_KEYS.includes(k) && nz(p.cur[k]) && (!p.prev || nz(p.prev[k])));
    const inc = this.strInc();
    return html`${head}<div class="ss-kgrid">${keys.map((k, i) => {
      const kf = KPI_F[k];
      const na = naOf(k);
      const cur = na ? null : p.cur[k];
      const cmp = na || !p.prev ? null : p.prev[k];
      const d = delta(k, cur, cmp);
      const st = p.prev && !na && !inc ? changeStatus(k, cur, cmp, p.curS.clicks) : null;
      const vals = na ? [] : p.days.map(x => x[k]);
      const on = !!this.sg.sel && this.sg.sel.k === k && this.sg.sel.seg == null;
      const pick = () => this.selectMetric(k, null);
      return html`<article class="ss-kpi ss-kpick ${on ? 'sel' : ''}" role="button" tabindex="0" aria-pressed=${on ? 'true' : 'false'} aria-label=${`${this.ml(k)}, all segments: open the detail`}
        @click=${e => { if (!e.target.closest('.ss-info')) pick(); }} @keydown=${e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(); } }}><div class="ss-kh"><h4>${this.ml(k)}${this.info(STR_DEF[k])}</h4></div>
        <div class="ss-kv" title=${na ? '' : fullF(k, cur)}>${na ? NA : kf.f(cur)}</div>
        <dl class="ss-kdl"><dt>Comparison</dt><dd>${na || !p.prev ? NA : kf.f(cmp)}</dd>${inc && p.prev && !na
    ? html`<dt>Change</dt><dd class="md-inc" title=${INCOMPLETE_TIP}>${INCOMPLETE}</dd><dt>% change</dt><dd class="md-inc" title=${INCOMPLETE_TIP}>${INCOMPLETE}</dd>`
    : html`<dt>Change</dt><dd>${this.chip(absTxt(k, d.abs), d.c)}</dd><dt>% change</dt><dd>${this.chip(pctTxt(d.pct), d.c)}</dd>`}</dl>
        <div class="ss-kc">${this.statusPill(st, k)}</div>
        <div class="ss-mini" .innerHTML=${na ? '' : miniChart(SPARK_KIND[k] || 'area', vals, `p${k}${i}`)}></div></article>`;
    })}</div>${keys.includes('roas') && hasRev ? html`<p class="ss-cap">ROAS is computed only over publishers with revenue tracked in this window (${p.pubs.join(', ') || 'none'}); the others report no revenue.</p>` : nothing}`;
  }

  renderStrHeatmap() {
    const err = this.d.err && this.d.err.loadStr;
    if (err) return html`<div class="ss-empty c12" role="alert"><b>Segments could not load.</b><span>${err}</span></div>`;
    if (!this.d.str) return html`<article class="ss-tile c12"><div class="ss-sk">Loading segments…</div></article>`;
    const sg = this.segments();
    if (!sg.list.length) return html`<article class="ss-tile c12">${this.emptyState('No spend in this window', 'Try a longer period or clear a filter.')}</article>`;
    const keys = this.strKeys;
    const hasRev = sg.all.some(x => x.cur.rev > 0 || x.cmp.rev > 0);
    const hasVtc = sg.all.some(x => x.cur.vtc > 0 || x.cmp.vtc > 0);
    const sel = this.sg.sel;
    const hasCmp = !!this.d.str.w.cmp;
    // "Drill down →" opens Campaign Deep Dive with this segment as a filter of the filter bar (Media Channel or Publisher).
    const canDrill = x => !!this.segField && x.name !== '(none)';
    return html`<article class="ss-tile c12"><div class="ss-hm">
      ${sg.list.map(x => {
    const inc = hasCmp && this.strInc(x.mcs);
    return html`<div class="ss-hrow">
        <div class="ss-hname"><div class="t" title=${x.name}>${x.name}</div>
          <div class="m">${pct(div(x.cur.spend, sg.total), 1)} of spend · ${x.campKeys.size} campaign${x.campKeys.size === 1 ? '' : 's'}</div>
          ${canDrill(x) ? html`<button class="ss-link" title=${`Open Campaign Deep Dive with ${this.segLabel} = ${x.name}`} @click=${() => this.drillInto(x)}>Drill down →</button>` : nothing}</div>
        <div class="ss-hcells" style=${`--hc:${keys.length}`}>${keys.map(k => {
    const na = (k === 'vtc' && !hasVtc) || (M[k].value && !hasRev);
    const v = na ? null : SEG_OF[k](x.cur);
    const c = !na && hasCmp ? SEG_OF[k](x.cmp) : null;
    const d = na || inc ? null : chgOf(v, c);
    const nav = na || v == null;
    const tone = M[k].pol === 'n' || nav ? 'flat' : toneOf(d, M[k].pol === 'down');
    const vals = [...x.weeks.keys()].sort().map(wk => SEG_OF[k](x.weeks.get(wk))).filter(z => z != null && Number.isFinite(z)).slice(-STR_WEEKS);
    const pick = () => this.selectMetric(k, x.name);
    const on = !!sel && sel.k === k && sel.seg === x.name;
    return html`<div class="ss-hcell ${tone} ${nav ? 'na' : ''} ${on ? 'sel' : ''}" role="button" tabindex="0" aria-pressed=${on ? 'true' : 'false'} aria-label=${`${this.ml(k)}, ${this.segLabel} = ${x.name}: open the detail`}
            @click=${pick} @keydown=${e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }}>
            <div class="hl">${this.ml(k)}</div><div class="hv" title=${nav ? '' : fullF(k, v)}>${nav ? NA : KPI_F[k].f(v)}</div><div class="hd ${tone}" title=${inc ? INCOMPLETE_TIP : ''}>${nav ? '' : inc ? INCOMPLETE : chgTxt(d)}</div>
            <div class="hs" .innerHTML=${nav ? '' : sparkSvg(vals, C.primary)}></div></div>`;
  })}</div></div>`;
  })}
      ${sg.hidden ? html`<p class="ss-cap">${sg.hidden} smaller segment${sg.hidden === 1 ? '' : 's'} not shown in the scorecards (all ${sg.all.length} are in the breakdown).</p>` : nothing}
      <p class="ss-cap">Click a scorecard to see that metric for that segment only, broken down by campaign or another dimension you choose; click a Pacing snapshot card to break it down across every segment. Impression share, lost IS and click share are Paid Search only and read n/a for segments without Paid Search delivery. Sparklines: last ${STR_WEEKS} complete Monday–Sunday weeks up to the end of the date range. ${hasCmp ? `Changes are relative % ${this.cmpText()}.` : 'No comparison is selected, so changes are not shown.'}${this.d.str.capped ? ' Some queries hit the 5,000-row limit, so the smallest rows are left out.' : ''}</p></div></article>`;
  }

  // Clicking a scorecard opens that metric filtered to its segment; a snapshot card (seg null) opens it for every segment.
  // Clicking the same card again closes the detail.
  selectMetric(k, seg = null) {
    const s = this.sg.sel;
    const on = !(s && s.k === k && s.seg === seg);
    this.sg = { ...this.sg, sel: on ? { k, seg } : null };
    this.vc = { ...this.vc, all: { ...this.vc.all, sbd: false } };
    if (!on) return;
    this.run(this.tok, null, ['loadSbd']);
    this.updateComplete.then(() => this.querySelector('.ss-celldrill')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  setBreakdown(v) {
    this.sg = { ...this.sg, by: v };
    this.vc = { ...this.vc, all: { ...this.vc.all, sbd: false } };
    this.run(this.tok, null, ['loadSbd']);
  }

  clearSegFilter() {
    if (!this.sg.sel) return;
    this.sg = { ...this.sg, sel: { ...this.sg.sel, seg: null } };
    this.run(this.tok, null, ['loadSbd']);
  }

  // The campaign rows (window and comparison) of the open detail: one segment, or every segment.
  sbdScope() {
    const sd = this.d.str;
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
    return { [f('campaign')]: camps.length ? camps.map(c => exactCamp(c, this.opts.camps)).join(',') : exactEsc('(no campaign in this segment)') };
  }

  sbdKey(sc, b) { return JSON.stringify([this.sg.sel.seg, b.v, this.segPos, this.applied.dl, this.sbdSegFilter(sc)]); }

  // Live rows for the breakdowns the campaign rows cannot give (ad group, device, keyword, search term).
  async loadSbd(tok) {
    const sel = this.sg.sel;
    if (!sel || !this.d.str) return;
    const sc = this.sbdScope();
    const b = this.bdOf(sc);
    if (b.seg) return;
    const w = this.d.str.w;
    const key = this.sbdKey(sc, b);
    if (this.d.sbd && this.d.sbd.key === key && !this.d.sbd.err) return;
    this.setD({ sbd: { key, loading: true } });
    const extra = this.sbdSegFilter(sc);
    const run = g => this.q([...b.dims.map(f), f('media_channel'), ...STR_FIELDS], this.filters({ ...extra, [f('granularity')]: b.gran, [f('date_date')]: range(g[0], g[1]) }), [`${f('total_cost')} desc`], '5000');
    try {
      const [cur, cmp] = await Promise.all([run(w.cur), w.cmp ? run(w.cmp) : []]);
      if (tok !== this.tok || !this.d.sbd || this.d.sbd.key !== key) return;
      this.setD({ sbd: { key, cur, cmp } });
    } catch (e) {
      if (tok === this.tok && this.d.sbd && this.d.sbd.key === key) this.setD({ sbd: { key, err: String(e.message || e).slice(0, 200) } });
    }
  }

  // The metric detail: the chosen metric filtered to one segment (or every segment), broken down by the chosen dimension.
  renderStrDetail() {
    const sel = this.sg.sel;
    if (!sel || !this.d.str) return nothing;
    const k = sel.k;
    const ml = this.ml(k);
    const kf = KPI_F[k];
    const w = this.d.str.w;
    const hasCmp = !!w.cmp;
    const sc = this.sbdScope();
    const b = this.bdOf(sc);
    const segTxt = sel.seg == null ? 'All segments' : `${this.segLabel} = ${sel.seg}`;
    const opts = BD_DIMS.map(o => {
      const off = o.search && sc && !(o.google ? sc.hasGoogle : sc.hasSearch);
      return { v: o.v, l: o.search ? `${o.l} (${o.search})` : o.l, dis: off ? (o.google ? 'No Google Ads Paid Search delivery in this selection' : 'No Paid Search delivery in this selection') : '' };
    });
    const head = html`<div class="ss-cdhead"><div><h3>${ml} · ${segTxt} · by ${b.l}${this.info(INFO.sdetail)}</h3>
        <p class="ss-cap">${rgText(w.cur)} ${this.cmpText()}${hasCmp ? ` (${rgText(w.cmp)})` : ''} · Conversion 1: ${this.convLabel(1)}</p></div>
      ${sel.seg != null ? html`<span class="ss-xfpill">Filter <b>${segTxt}</b><button aria-label="Clear the segment filter (show every segment)" title="Clear the segment filter" @click=${() => this.clearSegFilter()}>×</button></span>` : nothing}
      ${this.cbSelD('Breakdown by', b.v, opts, v => this.setBreakdown(v), 'The dimension the metric is split by. Keyword and Search term are Paid Search only.')}
      <button class="ss-close" title="Close" aria-label="Close the metric detail" @click=${() => { this.sg = { ...this.sg, sel: null }; }}>×</button></div>`;
    const wrap = body => html`<section class="ss-tile c12 ss-celldrill" aria-label=${`${ml} detail`}>${head}${body}</section>`;
    if (!sc) return wrap(html`<div class="ss-sk">Loading…</div>`);
    if (sel.seg != null && !sc.cur.length && !sc.cmp.length) return wrap(this.emptyState('No data for this segment', `${segTxt} has no spend in this window or the comparison window.`));

    const cf = f('campaign');
    const pf = f('publisher');
    const val = v => (v == null || v === '' ? '(none)' : String(v));
    let src;
    let keyOf;
    let subOf = () => '';
    if (b.seg) {
      src = sc;
      if (b.v === 'campaign') { keyOf = r => `${val(r[cf])}\u0001${val(r[pf])}`; subOf = r => val(r[pf]); }
      else if (b.pos) { const i = parseInt(b.pos, 10) - 1; keyOf = r => { const part = String(r[cf] || '').split(this.applied.dl)[i]; return part != null && part.trim() !== '' ? part.trim() : `(no position ${b.pos})`; }; }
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
    src.cur.forEach(r => addSums(get(r).cur, segSumsOf(r)));
    src.cmp.forEach(r => addSums(get(r).cmp, segSumsOf(r)));
    const list = [...map.values()].filter(x => [x.cur, x.cmp].some(s => s.spend || s.imps || s.clicks || s.leads));
    const seen = new Map();
    list.forEach(x => seen.set(x.name, (seen.get(x.name) || 0) + 1));
    list.forEach(x => { x.lab = x.sub && seen.get(x.name) > 1 ? `${x.name} · ${x.sub}` : x.name; });
    const tot = { cur: zeroSeg(), cmp: zeroSeg() };
    list.forEach(x => { addSums(tot.cur, x.cur); addSums(tot.cmp, x.cmp); });
    const hasRev = tot.cur.rev > 0 || tot.cmp.rev > 0;
    const hasVtc = tot.cur.vtc > 0 || tot.cmp.vtc > 0;
    const share = SHARE_KEYS.includes(k);
    // The whole table is n/a when the metric does not apply to this breakdown or this selection.
    const reason = share && !sc.hasSearch ? 'Impression share, lost IS and click share are Paid Search only, and this selection has no Paid Search delivery.'
      : share && !b.seg ? 'Impression share, lost IS and click share are reported for whole campaigns: choose Campaign, Publisher, Media Channel or a position.'
        : b.gran !== GRAN && !b.seg && STR_CONV.includes(k) ? `The ${b.l.toLowerCase()} grain carries no conversions, so ${ml} is n/a here.`
          : M[k].value && !hasRev ? 'No revenue is tracked in this selection, so this metric is n/a.'
            : k === 'vtc' && !hasVtc ? 'No view-through conversions are reported in this selection.' : '';
    const metricOf = s => (reason ? null : SEG_OF[k](s));
    const inc = hasCmp && this.strInc(sel.seg == null ? null : (sc.seg ? sc.seg.mcs : new Set()));
    const rowOf = (x, name) => { const v = metricOf(x.cur); const c = hasCmp ? metricOf(x.cmp) : null; return { x, name, v, c, d: delta(k, v, c), st: hasCmp && !inc ? changeStatus(k, v, c, x.cur.clicks) : null }; };
    const rows = list.map(x => rowOf(x, x.name))
      .sort((p, q) => (nz(p.v) ? 1 : 0) - (nz(q.v) ? 1 : 0) || (nz(p.v) ? 0 : q.v - p.v) || q.x.cur.spend - p.x.cur.spend);
    const total = rowOf(tot, 'Total');
    const showAll = this.vc.all && this.vc.all.sbd;
    const shown = showAll ? rows : rows.slice(0, 15);
    const spendTot = tot.cur.spend;
    const fmt = v => (nz(v) ? NA : M[k].f(v));

    // Weekly line of the filtered segment (or of every segment): last complete weeks, from the campaign rows.
    const wk = new Map();
    (sel.seg != null ? (sc.seg ? [sc.seg] : []) : sc.sg.all).forEach(x => x.weeks.forEach((s, wd) => { if (!wk.has(wd)) wk.set(wd, zeroSeg()); addSums(wk.get(wd), s); }));
    const weeks = [...wk.keys()].sort();
    const trendOk = !(share && !sc.hasSearch) && !(M[k].value && !hasRev) && !(k === 'vtc' && !hasVtc);
    const tvals = weeks.map(wd => SEG_OF[k](wk.get(wd)));
    const trend = trendOk && weeks.length > 1 && tvals.some(v => !nz(v)) ? html`<div class="ss-lg"><span>${this.swatch(C.primary)}${ml} · ${segTxt}</span></div>
      <div class="ss-svg" .chart=${W => lineChart({ W, aria: `${ml} by week, ${segTxt}`, labels: weeks.map(wd => `Wk ${lab(parse(wd))}`), fmt: strAxis(k), series: [{ name: segTxt, color: C.primary, w: 2.2, values: tvals }] })}></div>
      <p class="ss-cap">Weekly line: ${sel.seg != null ? 'this segment' : 'every segment'}, last ${STR_WEEKS} complete Monday–Sunday weeks up to the end of the date range.</p>` : nothing;

    let body;
    if (!list.length) body = this.emptyState('No rows', `No ${b.l.toLowerCase()} values with delivery in this selection.`);
    else {
      const top = rows.filter(r => !nz(r.v)).slice(0, 12);
      const shareRows = [...rows.slice(0, 7).map(r => ({ name: r.x.lab, v: r.x.cur.spend })), ...(rows.length > 7 ? [{ name: 'Other', v: rows.slice(7).reduce((a, r) => a + r.x.cur.spend, 0) }] : [])].filter(r => r.v > 0);
      const shareTotal = shareRows.reduce((a, r) => a + r.v, 0);
      const chgCells = r => (inc && hasCmp && !reason
        ? html`<td class="md-inc" title=${INCOMPLETE_TIP}>${INCOMPLETE}</td><td class="md-inc" title=${INCOMPLETE_TIP}>${INCOMPLETE}</td>`
        : html`<td class=${r.d.c}>${absTxtT(k, r.d.abs)}</td><td class=${r.d.c}>${pctTxt(r.d.pct)}</td>`);
      const cell = r => html`<td title=${nz(r.v) ? '' : fullF(k, r.v)}>${fmt(r.v)}</td><td>${hasCmp ? fmt(r.c) : NA}</td>${chgCells(r)}<td class="l">${this.statusPill(r.st, k)}</td>${k === 'spend' ? nothing : html`<td title=${fullF('spend', r.x.cur.spend)}>${M.spend.f(r.x.cur.spend)}</td>`}<td>${pct(div(r.x.cur.spend, spendTot), 1)}</td>`;
      const ownGrain = !b.seg && b.gran !== GRAN;
      body = html`
        ${reason ? html`<p class="ss-warn">${reason}</p>` : nothing}
        ${reason || !top.length ? nothing : html`<div class="ss-cdgrid">
          <div><div class="ss-lg"><span><i class="c1"></i>This window</span>${hasCmp ? html`<span><i class="c2"></i>Comparison</span>` : nothing}</div>
            <div class="ss-svg" .chart=${W => (LONG_BD.includes(b.v)
    ? hbarChart({ W, aria: `${ml} by ${b.l.toLowerCase()}, ${segTxt}`, labels: top.map(r => r.x.lab), bars: top.map(r => r.v), bars2: hasCmp ? top.map(r => r.c) : null, fmt: strAxis(k) })
    : combo({ W, H: 260, aria: `${ml} by ${b.l.toLowerCase()}, ${segTxt}`, labels: top.map(r => r.x.lab), allLabels: true, bars: top.map(r => r.v), bars2: hasCmp ? top.map(r => r.c) : null, lfmt: strAxis(k), rfmt: () => '' }))}></div></div>
          ${shareRows.length > 1 ? html`<div class="ss-donut"><div class="ss-svg dn-svg" .innerHTML=${donutSvg(shareRows, shareTotal, 'Spend', usdC, SERIES)}></div>
            <ul class="ss-dleg">${shareRows.map((r, i) => html`<li><i style="background:${SERIES[i % SERIES.length]}"></i><span class="n" title=${r.name}>${r.name}</span><b>${usdC(r.v)}</b><em>${pct(shareTotal ? r.v / shareTotal : 0, 1)}</em></li>`)}</ul></div>` : nothing}
        </div>`}
        ${trend}
        <div class="ss-tw"><table><thead><tr><th class="l">${b.l}</th><th>${ml}</th><th>Comparison</th><th>Change</th><th>% change</th><th class="l">Status</th>${k === 'spend' ? nothing : html`<th>Spend</th>`}<th>Share of spend</th></tr></thead>
          <tbody class="num">${shown.map(r => html`<tr><td class="l name" title=${r.x.sub ? `${r.name} · ${r.x.sub}` : r.name}><span class="md-nm" title=${r.name}>${wbrName(r.name)}</span>${r.x.sub ? html`<span class="ss-sub">${r.x.sub}</span>` : nothing}</td>${cell(r)}</tr>`)}</tbody>
          <tfoot class="num"><tr><td class="l name"><b>Total</b></td>${cell(total)}</tr></tfoot></table></div>
        ${this.moreRows('sbd', rows.length, 15)}
        <p class="ss-cap">${rows.length} ${b.l.toLowerCase()} value${rows.length === 1 ? '' : 's'}, sorted by ${ml} in this window${rows.length > 15 && !showAll ? ' (top 15 shown)' : ''}. Ratios are rebuilt from summed totals.
          ${ownGrain ? `Read from the ${b.gran} grain (Paid Search only), so the total can differ from the scorecard.` : 'The rows add up to the scorecard.'}
          ${!b.seg && src.cur.length >= 5000 ? ' Largest 5,000 rows by spend.' : ''}
          ${k === 'roas' && sel.seg == null ? ' The Total divides revenue by all spend; the ROAS snapshot card counts only publishers with revenue tracked, so the two can differ.' : ''}</p>`;
    }
    return wrap(body);
  }

  // ---------- coverage by week and by segment (Paid Search only)
  coverageRows(sg) {
    // Segments with no spend in the window are not in sg.all, but their weeks still count: read every weekly row.
    const all = new Map();
    this.d.str.weekly.forEach(({ r, wk }) => { if (!all.has(wk)) all.set(wk, zeroSeg()); addSums(all.get(wk), segSumsOf(r)); });
    const wl = [...all.keys()].sort();
    return { wl, weekly: wl.map(wk => { const x = all.get(wk); return { is: SEG_OF.is(x), lr: SEG_OF.rl(x), lb: SEG_OF.bl(x) }; }), bySeg: sg.all.filter(x => x.cur.sImps > 0 || x.cmp.sImps > 0).slice(0, 10) };
  }

  renderCovWeekly() {
    const sg = this.segments();
    let body;
    if (this.d.err && this.d.err.loadStr) body = html`<div class="ss-empty" role="alert"><b>Could not load.</b><span>${this.d.err.loadStr}</span></div>`;
    else if (!sg) body = html`<div class="ss-sk">Loading…</div>`;
    else {
      const c = this.coverageRows(sg);
      const ok = c.weekly.some(x => !nz(x.is));
      body = !ok ? this.emptyState('No Paid Search coverage in this selection', 'Impression share exists only for Paid Search (Google Ads, Microsoft Ads). Clear the Channel or Publisher filter to see it.') : html`
        <div class="ss-lg"><span><i style="background:${C.primary}"></i>Impression share</span><span><i style="background:${C.compare}"></i>Lost to rank</span><span><i style="background:${C.muted}"></i>Lost to budget</span></div>
        <div class="ss-svg" .chart=${W => stackSvg({ W, aria: 'Search coverage by week', labels: c.wl.map(wk => `Wk ${lab(parse(wk))}`), series: [{ name: 'Impression share', color: C.primary, values: c.weekly.map(x => x.is) }, { name: 'Lost to rank', color: C.compare, values: c.weekly.map(x => x.lr) }, { name: 'Lost to budget', color: C.muted, values: c.weekly.map(x => x.lb) }] })}></div>
        ${this.srTable('Search coverage by week', ['Week of', 'Impression share', 'Lost to rank', 'Lost to budget'], c.wl.map((wk, i) => [labY(parse(wk)), shareF(c.weekly[i].is), shareF(c.weekly[i].lr), shareF(c.weekly[i].lb)]))}
        <p class="ss-cap">Share of eligible impressions, from the coverage fields: Paid Search only (Google Ads, Microsoft Ads). Last ${STR_WEEKS} complete Monday–Sunday weeks up to the end of the date range. ${IS_WEIGHT_NOTE}</p>`;
    }
    return this.tile('scovw', 'Search coverage by week', INFO.scov, body, { cls: 'c6', sub: 'How much eligible demand are we capturing?' });
  }

  renderCovSeg() {
    const sg = this.segments();
    const hasCmp = !!this.strWin.cmp;
    let body;
    if (this.d.err && this.d.err.loadStr) body = html`<div class="ss-empty" role="alert"><b>Could not load.</b><span>${this.d.err.loadStr}</span></div>`;
    else if (!sg) body = html`<div class="ss-sk">Loading…</div>`;
    else {
      const c = this.coverageRows(sg);
      body = !c.bySeg.length ? this.emptyState('No Paid Search segments in this selection', 'Impression share exists only for Paid Search (Google Ads, Microsoft Ads). Try a longer period or clear the Channel or Publisher filter.') : html`
        <div class="ss-lg"><span><i class="c1"></i>This window</span>${hasCmp ? html`<span><i class="c2"></i>Comparison</span>` : nothing}</div>
        <div class="ss-svg" .chart=${W => combo({ W, H: 240, aria: 'Impression share by segment', labels: c.bySeg.map(x => x.name), allLabels: true, bars: c.bySeg.map(x => SEG_OF.is(x.cur)), bars2: hasCmp ? c.bySeg.map(x => SEG_OF.is(x.cmp)) : null, lfmt: v => pct(v, 0), rfmt: () => '' })}></div>
        ${this.srTable('Impression share by segment', ['Segment', 'This window', 'Comparison'], c.bySeg.map(x => [x.name, shareF(SEG_OF.is(x.cur)), hasCmp ? shareF(SEG_OF.is(x.cmp)) : NA]))}
        <p class="ss-cap">Top 10 segments by spend among those with Paid Search delivery; impression share is a Paid Search metric, so other segments are not shown. Competitor auction insights (overlap, outranking, who is moving) are not in this model yet.</p>`;
    }
    return this.tile('scovs', `Impression share by segment · ${this.cmpText()}`, 'Paid Search impressions over eligible impressions for each segment, this window against the comparison window.', body, { cls: 'c6', sub: 'Which segments lose the most coverage?' });
  }

  // "Drill down →": Campaign Deep Dive with the segment as a filter of the filter bar.
  async drillInto(x) {
    const patch = this.segPos === 'media_channel' ? { mc: x.name } : { pub: x.name };
    this.tab = 'deep';
    this.menu = null;
    this.vc = { ...this.vc, focus: null };
    await this.applyFilter(patch);
    window.scrollTo?.({ top: 0 });
  }

  renderStrategic() {
    return html`<div class="ss-vhead"><h1>Strategic</h1><p class="ss-q">Where is the problem?</p><p>Every budget segment, by ${this.segField ? html`<b>${this.segLabel.toLowerCase()}</b>` : html`<b>position ${this.segPos}</b> of the campaign name`}. Click a metric to see it filtered to that segment, with a breakdown you choose. Red cells moved the wrong way by 10% or more ${this.cmpText()}. Conversions on this tab are Conversion 1 (${this.convLabel(1)})${this.c2On ? '; Conversion 2 is not shown here' : ''}.</p></div>
      ${this.renderStrBar()}
      ${this.strInc() ? html`<p class="ss-warn">⚠ ${INCOMPLETE}: ${INCOMPLETE_TIP}</p>` : nothing}
      <div class="ss-grid">
        <div class="c12 ss-snap">${this.renderStrSnap()}</div>
        ${this.renderStrHeatmap()}
        ${this.renderStrDetail()}
        ${this.renderCovWeekly()}${this.renderCovSeg()}
      </div>`;
  }

  // ---------- chrome
  renderFilters() {
    const a = this.applied;
    const o = this.opts;
    const all = list => [{ v: '', l: 'All' }, ...list.map(x => ({ v: x, l: x }))];
    return html`<section class="ss-fbar md-fbar ${this.fbCompact ? 'compact' : ''}" aria-label="Filters">
      ${this.renderRangeBar()}
      <div class="md-frow">
        ${this.fSel('Channel', a.mc, all(o.mcs), v => this.applyFilter({ mc: v }), INFO.mc)}
        ${this.fSel('Publisher', a.pub, all(this.pubsFor(a.mc)), v => this.applyFilter({ pub: v }), INFO.pub)}
        ${this.fSel('Campaign Type', a.ctype, all(o.ctypes), v => this.applyFilter({ ctype: v }), INFO.ctype)}
        ${this.fSel('Device', a.dev, all(o.devs), v => this.applyFilter({ dev: v }), INFO.dev)}
        ${this.renderConvPickers()}
        ${this.renderTaxToggle()}
      </div>
      ${this.taxOpen ? this.renderTaxRow() : nothing}
    </section>`;
  }

  // Taxonomy: a toggle in the filter bar (with the number of active position filters) and, when open, a row with the
  // shared delimiter and one single-select per position that holds a value in the data.
  renderTaxToggle() {
    const n = this.taxActive().length;
    const t = `Taxonomy logic${n ? ` · ${n}` : ''}`;
    return html`<div class="md-taxp ${n ? 'on' : ''}">
      <button type="button" class="ss-btn md-taxb" aria-expanded=${this.taxOpen && !this.fbCompact ? 'true' : 'false'}
      aria-label=${`${t}: ${n ? `${n} position filter${n > 1 ? 's' : ''} active` : 'no position filter'}`}
      @click=${() => this.taxToggle()}>${t}</button>${this.info(INFO.tax)}</div>`;
  }

  // Compact mode hides the taxonomy row; its toggle scrolls back up to the full card and opens the row there.
  taxToggle() {
    if (!this.fbCompact) { this.taxOpen = !this.taxOpen; return; }
    this.taxOpen = true;
    this.querySelector('.ss-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  renderTaxRow() {
    const a = this.applied;
    const l = this.taxCamps();
    return html`<div class="md-taxrow" role="group" aria-label="Taxonomy filters">
      ${this.fSel('Delimiter', a.dl, DELIMITERS, v => this.setDelimiter(v), INFO.taxdl, 'md-dlm')}
      ${this.taxPositions().map((p, i) => this.fSel(p.l, a.pos[p.v] || '', [{ v: '', l: 'All' }, ...p.vals.map(x => ({ v: x, l: x }))], v => this.setPos(p.v, v), ''))}
      ${l ? html`<span class="md-note">${l.length} of ${this.opts.camps.length} campaign names match</span><button type="button" class="ss-link" @click=${() => this.applyFilter({ pos: {} })}>Clear positions</button>` : nothing}
    </div>`;
  }

  // Date range and comparison: the first row of the sticky bar, on every tab (same pills as Reporting Suite Stokke).
  renderRangeBar() {
    const a = this.applied;
    const w = this.win;
    const P = strPresets(this.meta.dataEnd);
    const av = { prev: prevWin(a.range, w.s, w.n)[0] >= this.meta.dataMin ? '' : 'Requires more history before the selected range', yoy: w.s - 364 * DAY >= this.meta.dataMin ? '' : 'Requires a full year of history for this selection' };
    const ranges = RANGE_PILLS.map(([v, l]) => ({ v, l, title: v === 'custom' ? 'Pick a start and an end date' : P[v].label }));
    const cmps = CMP_PILLS.map(o => ({ ...o, dis: av[o.v] || '' }));
    const dateIn = (which, label) => html`<input type="date" .value=${iso(which === 'cs' ? w.s : w.e)} min=${iso(this.meta.dataMin)} max=${iso(this.meta.dataEnd)} aria-label=${label}
      @change=${e => { if (e.target.value) this.setCustom(which, e.target.value); }} />`;
    return html`<div class="md-daterow" role="group" aria-label="Date range and comparison">
      <div class="ss-pill md-pg"><span class="l">Date range${this.info(INFO.range)}</span>${this.seg(ranges, a.range, v => this.setRange(v), 'Date range')}</div>
      ${a.range === 'custom' ? html`<span class="ss-dates">${dateIn('cs', 'From')}${dateIn('ce', 'To')}</span>` : nothing}
      <div class="ss-pill md-pg"><span class="l">Compare${this.info(INFO.compare)}</span>${this.seg(cmps, a.compare, v => this.applyFilter({ compare: v }), 'Compare')}</div>
      <div class="ss-cwin" role="status" aria-live="polite"><b>${rgText(w.cur)}</b> ${w.cmp ? html`<i>vs</i> <b class="cmp">${rgText(w.cmp)}</b>` : html`<i>${a.compare === 'none' ? 'no comparison' : w.why}</i>`}</div>
      <div class="md-notes">${this.monthNote() ? html`<span class="md-note md-mnote" role="note">${this.monthNote()}</span>` : nothing}<span class="md-note" role="note">${LAG_NOTE}</span></div></div>`;
  }

  // Start-of-month note of the date bar: why November is shown (automatic Last month), or that MTD is very short.
  monthNote() {
    const r = monthRule(this.meta.dataEnd);
    if (!r.on) return '';
    const only = `${monthName(r.cur)} has only ${r.days} ${r.days === 1 ? 'day' : 'days'} of data so far`;
    if (this.applied.range === 'lm' && this.autoMonth) return `${only}, showing ${monthName(r.prev)} (complete month).`;
    if (this.applied.range === 'mtd') return `${only}.`;
    return '';
  }

  renderFootnote() {
    return html`<footer class="ss-foot">
      <details><summary>Data &amp; definitions</summary>
        <h4>Data</h4>
        <ul><li>${GLOSS.src}</li><li>${GLOSS.status}</li><li>${GLOSS.gaps(this.meta.gaps.length)}</li></ul>
        <h4>Dates</h4>
        <ul><li>${GLOSS.range}</li><li>${GLOSS.compare}</li><li>${GLOSS.weeks}</li></ul>
        <h4>Filters</h4>
        <ul><li>${GLOSS.mc}</li><li>${GLOSS.taxpos}</li><li>${GLOSS.taxdl(this.applied.dl)}</li></ul>
        <h4>Conversions</h4>
        <ul><li>${GLOSS.conv}</li><li>Conversion types: every conversion type in the data that has conversions (${this.opts.types.length} now), the same list as in the Pacing dashboard. Static, Keyword and Search Term Metrics rows carry spend, not conversions, and are left out. Each type counts on every publisher that reports it. ${CONV_DEFAULT_TXT} ${CONV_OVERLAP}</li><li>${GLOSS.cpsum}</li></ul>
        <h4>Metrics</h4>
        <ul><li>${GLOSS.spend}</li><li>Impressions, Clicks: as reported by each publisher.</li><li>${GLOSS.leads}</li><li>${GLOSS.rev}</li>
          <li>${GLOSS.ctr} ${GLOSS.cpc} ${GLOSS.cpm} ${GLOSS.cpl} ${GLOSS.cvr}</li><li>${GLOSS.roas}</li><li>${GLOSS.aov} ${GLOSS.vtc}</li>
          <li>${['is', 'rl', 'bl', 'cs'].map(k => GLOSS[k].replace(' Paid Search only.', '')).join(' ')} Paid Search only.</li></ul>
        <h4>Tiles and controls</h4>
        <ul><li>Performance snapshot: ${TILE_DEFS.snap} ${TILE_DEFS.snapBy}</li><li>Budget pacing: ${TILE_DEFS.pace}</li><li>Trends by channel: ${TILE_DEFS.trend}</li>
          <li>+ Add metrics: ${TILE_DEFS.add}</li><li>Performance by period, Rows by: ${TILE_DEFS.prow}</li><li>Performance by period table: comparison rows show the % change of each column. In the index row, 100 = same as the previous week; green is better and red is worse (for CPA, CPC and CPM lower is better). Spend is never coloured.</li><li>Campaign ranking, Compare: the metric of the bar column (current / previous) and of the Δ column. CPA becomes ROAS when the Overview efficiency switch is on ROAS.</li><li>Campaign Deep Dive trend: ${TILE_DEFS.ddtrend}</li><li>Campaign ranking: ${TILE_DEFS.rank}</li>
          <li>Strategic, Segment by: ${TILE_DEFS.segby}</li><li>Strategic, Pacing snapshot: ${TILE_DEFS.pkpi}</li><li>Strategic, metric detail: ${TILE_DEFS.sdetail}</li><li>Search coverage by week: ${TILE_DEFS.scov}</li>
          <li>Taxonomy: ${TILE_DEFS.tax}</li><li>Filters: ${TILE_DEFS.ctype} ${TILE_DEFS.dev}</li><li>Conversion 1 now: ${this.convSel(1).join(', ') || 'none'} (${this.convKeys(1).join('; ') || 'no conversion in the data'}).</li></ul>
        <h4>Rules</h4>
        <ul><li>${GLOSS.ratios} ${GLOSS.na}</li><li>${GLOSS.badges}</li></ul>
      </details>
      <p>Data through ${labY(this.meta.dataEnd)} · ${LAG_NOTE}</p></footer>`;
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
    this.drawCharts();
    this.fbHold();
    // Ask the data (ported from reporting-suite-checkr): Vega-Lite charts from the agent, drawn once in the DOM.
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

  // ---------- Compact sticky filter bar (self-contained pattern; meant to be copied to the Pacing app as is).
  // Markup: the filter card (.md-fbar) is the sticky element; it sits right after the header (.ss-top) in a flex column.
  // State: one Boolean property (fbCompact) that adds the .compact class; the CSS block "Compact sticky filter bar"
  // does the rest (one row, labels and notes hidden, smaller pills).
  // Rule: compact once the page has scrolled past the card's full height, i.e. once the card's natural top (the header
  // bottom + the column gap) is above the viewport by more than that height; back to full 24 px earlier (hysteresis).
  // No layout jump: while compact, the card gets a bottom margin equal to (full height - compact height), so the
  // content below keeps its position and the scroll position does not change.
  fbCheck() {
    const top = this.querySelector('.ss-top'), card = this.querySelector('.md-fbar');
    if (!top || !card) return;
    const shell = card.parentElement;
    const gap = parseFloat(getComputedStyle(shell).rowGap) || 0;
    const stick = parseFloat(getComputedStyle(card).top) || 0;
    const natural = top.getBoundingClientRect().bottom + gap; // where the card would be without sticky
    const full = this._fbFull || card.getBoundingClientRect().height;
    const compact = natural < stick - full + (this.fbCompact ? 24 : 0);
    if (compact !== !!this.fbCompact) this.fbCompact = compact;
  }

  fbHold() {
    const card = this.querySelector('.md-fbar');
    if (!card) return;
    if (!this.fbCompact) { card.style.marginBottom = ''; this._fbFull = card.getBoundingClientRect().height; return; }
    card.style.marginBottom = `${Math.max(0, (this._fbFull || 0) - card.getBoundingClientRect().height)}px`;
  }

  toggleTheme() {
    this.dark = !this.dark;
    this.setAttribute('data-theme', this.dark ? 'dark' : 'light');
    this.isDark = this.dark;
  }

  styles() {
    return html`<style>
      media-deep-dive-stokke-app { display: block; min-height: 100vh; position: relative; overflow: clip; isolation: isolate; box-sizing: border-box;
        ${brandTokens()} ${chartTokens('light')}
        color: var(--ink); font-family: ${BRAND.font}; font-size: 14px; --app-primary: #BF451C;
        background: var(--page-bg); }
      media-deep-dive-stokke-app[data-theme="dark"] { color-scheme: dark; ${brandTokens('dark')} ${chartTokens('dark')}
        --app-bg: #1A1B1C; --app-card-bg: #232426; --app-border: #3A3B3E; --app-text: #F1F1F2; --app-muted: #B4B7BA; --app-input-bg: #232426; --app-primary: #F3875C; background-color: #161718; }
      media-deep-dive-stokke-app * { box-sizing: border-box; }
      media-deep-dive-stokke-app .ss-bg { display: none; position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
      media-deep-dive-stokke-app .ss-bg i { position: absolute; border-radius: 50%; filter: blur(70px); opacity: .75; }
      media-deep-dive-stokke-app .ss-bg i:nth-child(1) { width: 560px; height: 560px; left: -140px; top: -120px; background: var(--blob-1); opacity: .30; }
      media-deep-dive-stokke-app .ss-bg i:nth-child(2) { width: 620px; height: 620px; right: -200px; top: 120px; background: var(--blob-2); opacity: .22; }
      media-deep-dive-stokke-app .ss-bg i:nth-child(3) { width: 520px; height: 520px; left: 30%; bottom: -260px; background: var(--blob-3); opacity: .18; }
      media-deep-dive-stokke-app .ss-bg i:nth-child(4) { width: 700px; height: 300px; left: -300px; top: 42%; background: var(--blob-4); opacity: .20; border-radius: 40%; transform: rotate(-12deg); }
      media-deep-dive-stokke-app .ss-shell { max-width: 1480px; margin: 0 auto; padding: 18px 18px 28px; display: flex; flex-direction: column; gap: 14px; min-width: 0; }
      media-deep-dive-stokke-app button { font-family: inherit; }
      media-deep-dive-stokke-app .nc { color: var(--mut); }
      media-deep-dive-stokke-app .ss-tile, media-deep-dive-stokke-app .ss-kpi, media-deep-dive-stokke-app .ss-top, media-deep-dive-stokke-app .ss-fbar {
        background: var(--glass); border: 1px solid var(--line); border-radius: 18px;
        box-shadow: none; }
      media-deep-dive-stokke-app .ss-top { display: flex; align-items: center; gap: 18px; padding: 12px 18px; flex-wrap: wrap; }
      media-deep-dive-stokke-app .ss-mark { width: 30px; height: 30px; border-radius: 10px; background: var(--ind); box-shadow: none; flex: none; }
      media-deep-dive-stokke-app .ss-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
      media-deep-dive-stokke-app .ss-brand h1 { font-size: 16px; font-weight: 700; margin: 0; letter-spacing: -.01em; }
      media-deep-dive-stokke-app .ss-brand p { margin: 1px 0 0; font-size: 11.5px; color: var(--mut); }
      media-deep-dive-stokke-app .ss-tabs { display: flex; gap: 4px; padding: 4px; border-radius: 14px; background: var(--bg); border: 1px solid var(--line); }
      media-deep-dive-stokke-app .ss-tabs button { border: 0; background: transparent; padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 600; color: var(--ink2); cursor: pointer; }
      media-deep-dive-stokke-app .ss-tabs button[aria-selected="true"] { background: var(--card); color: var(--ind); box-shadow: inset 0 -3px 0 var(--accent), inset 0 0 0 1px var(--line); }
      media-deep-dive-stokke-app .ss-live { margin-left: auto; display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: var(--ink2); padding: 5px 11px; border-radius: 99px; background: var(--card); border: 1px solid var(--line); }
      media-deep-dive-stokke-app .ss-live i { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); }
      media-deep-dive-stokke-app .ss-fbar { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; padding: 12px 14px; }
      media-deep-dive-stokke-app .ss-pill, media-deep-dive-stokke-app .ss-vcs { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
      media-deep-dive-stokke-app .ss-pill.off { opacity: .5; }
      media-deep-dive-stokke-app .ss-pill .l, media-deep-dive-stokke-app .ss-vcs > span { font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); display: flex; align-items: center; gap: 5px; }
      media-deep-dive-stokke-app select, media-deep-dive-stokke-app input[type=date], media-deep-dive-stokke-app .ss-dd-btn { font: inherit; font-size: 13px; color: var(--ink); color-scheme: light; background: var(--card); border: 1px solid var(--rule); border-radius: 12px; padding: 7px 28px 7px 11px; min-width: 130px; max-width: 220px; outline: none; }
      media-deep-dive-stokke-app select:disabled, media-deep-dive-stokke-app .ss-dd-btn:disabled { cursor: not-allowed; }
      media-deep-dive-stokke-app input[type=date] { padding-right: 8px; min-width: 0; }
      media-deep-dive-stokke-app .ss-pill.wide select, media-deep-dive-stokke-app .ss-pill.wide .ss-dd-btn { max-width: 250px; }
      media-deep-dive-stokke-app select:focus-visible, media-deep-dive-stokke-app button:focus-visible, media-deep-dive-stokke-app [tabindex]:focus-visible, media-deep-dive-stokke-app input:focus-visible, media-deep-dive-stokke-app .ss-dd-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
      media-deep-dive-stokke-app .ss-dates { display: flex; gap: 6px; }
      media-deep-dive-stokke-app .ss-sp { flex: 1; }
      media-deep-dive-stokke-app .ss-btn { border: 1px solid var(--rule); background: var(--card); color: var(--ink2); border-radius: 12px; padding: 8px 15px; font-weight: 600; font-size: 13px; cursor: pointer; }
      media-deep-dive-stokke-app .ss-btn.primary { background: var(--ind); border-color: transparent; color: var(--card); box-shadow: none; }
      media-deep-dive-stokke-app .ss-btn:disabled { opacity: .45; cursor: not-allowed; box-shadow: none; }
      media-deep-dive-stokke-app .ss-unapplied { font-size: 11.5px; color: var(--amber); font-weight: 600; opacity: 0; transition: opacity .2s; }
      media-deep-dive-stokke-app .ss-unapplied.on { opacity: 1; }
      media-deep-dive-stokke-app .ss-xfbar { display: flex; gap: 8px; flex-wrap: wrap; }
      media-deep-dive-stokke-app .ss-xfpill { display: inline-flex; gap: 6px; align-items: center; padding: 5px 6px 5px 12px; border-radius: 99px; background: var(--navy-tint); border: 1px solid var(--ind); font-size: 12px; color: var(--ink2); }
      media-deep-dive-stokke-app .ss-xfpill button { border: 0; background: var(--chip); width: 20px; height: 20px; border-radius: 50%; cursor: pointer; color: var(--ind); }
      media-deep-dive-stokke-app .ss-vhead h1 { margin: 2px 0 2px; font-size: 22px; letter-spacing: -.02em; }
      media-deep-dive-stokke-app .ss-vhead p { margin: 0; color: var(--ink2); font-size: 13px; }
      media-deep-dive-stokke-app .ss-vhead p.ss-q { color: var(--ind); font-size: 15px; font-weight: 600; margin-bottom: 2px; }
      media-deep-dive-stokke-app .ss-score { justify-content: flex-start; padding-bottom: 14px; }
      media-deep-dive-stokke-app .ss-kpi.ss-score .ss-kc { white-space: normal; overflow: visible; text-overflow: clip; line-height: 1.4; align-items: flex-start; }
      media-deep-dive-stokke-app .ss-score .ss-kv { font-size: 34px; }
      media-deep-dive-stokke-app .ss-scorelist { margin-top: auto; padding-top: 12px; row-gap: 5px; }
      media-deep-dive-stokke-app .ss-score .ss-kc { margin-top: 10px; }
      media-deep-dive-stokke-app .ss-score .ss-kh { margin-bottom: 12px; }
      media-deep-dive-stokke-app .ss-bar { margin-top: 14px; }
      media-deep-dive-stokke-app .ss-bar-h { font-size: 12px; font-weight: 600; color: var(--ink2); margin-bottom: 8px; }
      media-deep-dive-stokke-app .ss-bar-t { position: relative; height: 10px; border-radius: 99px; background: var(--chip); }
      media-deep-dive-stokke-app .ss-bar-f { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 99px; min-width: 2px; }
      media-deep-dive-stokke-app .ss-bar-m { position: absolute; top: -5px; bottom: -5px; width: 0; border-left: 2px dashed var(--ink); transform: translateX(-1px); }
      media-deep-dive-stokke-app .ss-bar-s { display: flex; justify-content: space-between; gap: 8px; margin-top: 7px; font-size: 11px; color: var(--mut); font-variant-numeric: tabular-nums; }
      media-deep-dive-stokke-app .ss-bar-l { display: flex; align-items: center; gap: 6px; margin-top: 4px; font-size: 11px; color: var(--mut); }
      media-deep-dive-stokke-app .ss-bar-l i { display: inline-block; width: 0; height: 12px; border-left: 2px dashed var(--ink); }
      media-deep-dive-stokke-app .ss-fbar-slim { justify-content: flex-start; }
      media-deep-dive-stokke-app .ss-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 14px; align-items: stretch; }
      media-deep-dive-stokke-app .ss-grid > .c12 { grid-column: span 12; } media-deep-dive-stokke-app .ss-grid > .c7 { grid-column: span 7; } media-deep-dive-stokke-app .ss-grid > .c6 { grid-column: span 6; } media-deep-dive-stokke-app .ss-grid > .c5 { grid-column: span 5; }
      media-deep-dive-stokke-app .ss-tile { padding: 16px 18px; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
      media-deep-dive-stokke-app .ss-th { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
      media-deep-dive-stokke-app .ss-tt h3 { margin: 0; font-size: 16px; font-weight: 700; letter-spacing: -.01em; display: flex; align-items: center; gap: 7px; }
      media-deep-dive-stokke-app .ss-tt p { margin: 3px 0 0; font-size: 12px; color: var(--mut); }
      media-deep-dive-stokke-app .ss-tr { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; }
      media-deep-dive-stokke-app .ss-vc { display: flex; gap: 10px; flex-wrap: wrap; align-items: flex-end; }
      media-deep-dive-stokke-app .ss-vcs select, media-deep-dive-stokke-app .ss-vcs .ss-dd-btn { min-width: 120px; padding: 5px 26px 5px 10px; font-size: 12.5px; border-radius: 10px; }
      media-deep-dive-stokke-app .ss-xf { display: inline-flex; gap: 6px; align-items: center; font-size: 11.5px; color: var(--ink2); cursor: pointer; padding-bottom: 5px; }
      media-deep-dive-stokke-app .ss-xf input { accent-color: var(--ind); }
      media-deep-dive-stokke-app .ss-info { display: inline-grid; place-items: center; width: 15px; height: 15px; border-radius: 50%; font-size: 10px; font-weight: 700; font-style: normal; text-transform: none; letter-spacing: 0; color: var(--ind); background: var(--navy-tint); cursor: help; position: relative; flex: none; }
      media-deep-dive-stokke-app .ss-sect { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
      media-deep-dive-stokke-app .ss-sect h2 { margin: 0; font-size: 16px; display: flex; align-items: center; gap: 7px; }
      media-deep-dive-stokke-app .ss-sect-r { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; }
      media-deep-dive-stokke-app .ss-seg { display: inline-flex; padding: 3px; gap: 2px; border-radius: 12px; background: var(--bg); border: 1px solid var(--line); flex-wrap: wrap; }
      media-deep-dive-stokke-app .ss-seg button { border: 0; background: transparent; padding: 5px 11px; border-radius: 9px; font-size: 12.5px; font-weight: 600; color: var(--ink2); cursor: pointer; }
      media-deep-dive-stokke-app .ss-seg button[aria-pressed="true"] { background: var(--card); color: var(--ink); box-shadow: inset 0 -2px 0 var(--accent), inset 0 0 0 1px var(--line); }
      media-deep-dive-stokke-app .ss-seg button:disabled { opacity: .4; cursor: not-allowed; }
      media-deep-dive-stokke-app .ss-pwin { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
      media-deep-dive-stokke-app .ss-kgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(185px, 100%), 1fr)); gap: 14px; }
      media-deep-dive-stokke-app .ss-kpi { padding: 14px 16px 0; display: flex; flex-direction: column; gap: 2px; min-width: 0; overflow: hidden; }
      media-deep-dive-stokke-app .ss-kh { display: flex; justify-content: space-between; align-items: center; }
      media-deep-dive-stokke-app .ss-kh h4 { margin: 0; font-size: 13.5px; font-weight: 650; color: var(--ink2); }
      media-deep-dive-stokke-app .ss-kebab { border: 0; background: transparent; font-size: 17px; color: var(--mut); cursor: pointer; border-radius: 8px; width: 24px; height: 24px; }
      media-deep-dive-stokke-app .ss-kv { font-size: 27px; font-weight: 750; letter-spacing: -.02em; line-height: 1.15; }
      media-deep-dive-stokke-app .ss-kd { font-size: 12px; font-weight: 600; } media-deep-dive-stokke-app .ss-kd.good { color: var(--good); } media-deep-dive-stokke-app .ss-kd.bad { color: var(--bad); } media-deep-dive-stokke-app .ss-kd .nc { font-weight: 400; }
      media-deep-dive-stokke-app .ss-kc { font-size: 11.5px; color: var(--mut); display: flex; gap: 6px; align-items: center; flex-wrap: wrap; min-height: 22px; }
      media-deep-dive-stokke-app .ss-kdl { display: grid; grid-template-columns: auto 1fr; gap: 1px 12px; margin: 4px 0 2px; font-size: 12px; } media-deep-dive-stokke-app .ss-kdl dt { color: var(--mut); } media-deep-dive-stokke-app .ss-kdl dd { margin: 0; text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; } media-deep-dive-stokke-app .ss-kdl dd.good { color: var(--good); } media-deep-dive-stokke-app .ss-kdl dd.bad { color: var(--bad); }
      media-deep-dive-stokke-app .ss-mini { margin: 6px -16px 0; height: 66px; } media-deep-dive-stokke-app .ss-mini svg { width: 100%; height: 100%; display: block; }
      media-deep-dive-stokke-app .ss-nospark { font-size: 11px; color: var(--mut); padding: 22px 16px; }
      media-deep-dive-stokke-app .ss-kpi.ss-ph { padding-bottom: 14px; gap: 6px; border-style: dashed; background: var(--bg); }
      media-deep-dive-stokke-app .ss-kpi.ss-ph .ss-kv { color: var(--mut); }
      media-deep-dive-stokke-app .ss-pillbadge { display: inline-block; padding: 3px 10px; border-radius: 99px; font-size: 11px; font-weight: 700; color: var(--amber); background: var(--warm-tint); border: 1px solid var(--warm-line); align-self: flex-start; }
      media-deep-dive-stokke-app .ss-fbar .ss-pillbadge { align-self: center; }
      media-deep-dive-stokke-app .ss-needs { margin: 0; font-size: 11.5px; color: var(--mut); line-height: 1.4; }
      media-deep-dive-stokke-app .ss-tile.ss-ph { border-style: dashed; background: var(--bg); }
      media-deep-dive-stokke-app .ss-skel { height: 130px; border-radius: 14px; background: var(--bg); padding: 10px; } media-deep-dive-stokke-app .ss-skel svg { width: 100%; height: 100%; }
      media-deep-dive-stokke-app .ss-sig { display: inline-flex; gap: 6px; align-items: center; font-size: 11px; font-weight: 650; padding: 2px 9px; border-radius: 99px; white-space: nowrap; }
      media-deep-dive-stokke-app .ss-sig i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
      media-deep-dive-stokke-app .ss-sig.watch { color: var(--amber); background: var(--warm-tint); } media-deep-dive-stokke-app .ss-sig.good { color: var(--good); background: var(--green-tint); } media-deep-dive-stokke-app .ss-sig.bad { color: var(--bad); background: var(--rose-tint); } media-deep-dive-stokke-app .ss-sig.neutral { color: var(--ind); background: var(--navy-tint); } media-deep-dive-stokke-app .ss-sig.stable { color: var(--mut); background: var(--stone-tint); }
      media-deep-dive-stokke-app .ss-lg { display: flex; gap: 16px; flex-wrap: wrap; font-size: 12px; color: var(--ink2); }
      media-deep-dive-stokke-app .ss-lg i { display: inline-block; width: 11px; height: 11px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
      media-deep-dive-stokke-app .ss-lg i.c1 { background: var(--ind); } media-deep-dive-stokke-app .ss-lg i.c2 { background: var(--sky); } media-deep-dive-stokke-app .ss-lg i.c3 { background: var(--teal); height: 3px; vertical-align: 3px; } media-deep-dive-stokke-app .ss-lg i.c4 { background: var(--sky); height: 3px; vertical-align: 3px; }
      media-deep-dive-stokke-app .ss-svg { min-width: 0; } media-deep-dive-stokke-app .ss-svg svg { width: 100%; height: auto; display: block; overflow: visible; }
      media-deep-dive-stokke-app .ss-svg .gl line { stroke: var(--line); } media-deep-dive-stokke-app .ss-svg .ax { font-size: 11px; fill: var(--mut); }
      media-deep-dive-stokke-app .ss-svg .b-cur { fill: url(#cb); cursor: pointer; } media-deep-dive-stokke-app .ss-svg .b-cmp { fill: var(--sky); } media-deep-dive-stokke-app .ss-svg .b-cur:hover { filter: brightness(1.12); }
      media-deep-dive-stokke-app .ss-svg .l-cur { stroke: var(--teal); stroke-width: 2.4; stroke-linejoin: round; } media-deep-dive-stokke-app .ss-svg .l-cmp { stroke: var(--sky); stroke-width: 1.8; stroke-dasharray: 5 4; }
      media-deep-dive-stokke-app .ss-svg .pt { cursor: pointer; } media-deep-dive-stokke-app .ss-svg .pt:hover { r: 5; }
      media-deep-dive-stokke-app .ss-svg .dn { cursor: pointer; } media-deep-dive-stokke-app .ss-svg .dn:hover { filter: brightness(1.1); } media-deep-dive-stokke-app .dn-v { font-size: 20px; font-weight: 750; fill: var(--ink); } media-deep-dive-stokke-app .dn-l { font-size: 10.5px; fill: var(--mut); }
      media-deep-dive-stokke-app .g-v { font-size: 26px; font-weight: 750; fill: var(--ink); } media-deep-dive-stokke-app .g-l { font-size: 11px; fill: var(--mut); }
      media-deep-dive-stokke-app .hx-c { font-size: 24px; font-weight: 750; fill: var(--ink); } media-deep-dive-stokke-app .hx-cl { font-size: 9.5px; fill: var(--mut); }
      media-deep-dive-stokke-app .ss-pchart .ss-svg { max-width: 560px; }
      media-deep-dive-stokke-app .ss-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; padding: 0; }
      media-deep-dive-stokke-app .ss-sortb { border: 0; background: transparent; font: inherit; letter-spacing: inherit; text-transform: inherit; color: inherit; cursor: pointer; padding: 0; display: inline-flex; gap: 4px; align-items: center; } media-deep-dive-stokke-app .ss-sortb:hover { color: var(--ind); } media-deep-dive-stokke-app .ss-sortb i { font-style: normal; font-size: 8px; color: var(--ind); }
      media-deep-dive-stokke-app .ss-lbl { font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); display: inline-flex; align-items: center; gap: 5px; }
      media-deep-dive-stokke-app .ss-kh h4 { display: flex; align-items: center; gap: 6px; }
      media-deep-dive-stokke-app .ss-xf + .ss-info { margin-bottom: 5px; }
      media-deep-dive-stokke-app .ss-tile.c6 td.name { max-width: 130px; } media-deep-dive-stokke-app .ss-tile.c6 th, media-deep-dive-stokke-app .ss-tile.c6 td { padding-left: 7px; padding-right: 7px; } media-deep-dive-stokke-app .ss-tile.c6 .cell { width: 34px; margin-right: 6px; }
      media-deep-dive-stokke-app .ss-modal-grid { min-height: 420px; }
      media-deep-dive-stokke-app .ss-review { margin: 6px 0; padding-left: 20px; line-height: 1.55; } media-deep-dive-stokke-app .ss-review li { margin: 4px 0; }
      media-deep-dive-stokke-app .ss-warn { margin: 2px 0 0; font-size: 11.5px; font-weight: 600; color: var(--amber); }
      media-deep-dive-stokke-app .ss-convwarn { font-size: 11.5px; font-weight: 600; color: var(--amber); white-space: nowrap; cursor: help; align-self: center; }
      media-deep-dive-stokke-app .ss-convinfo { font-size: 12px; color: var(--mut); cursor: help; align-self: center; }
      media-deep-dive-stokke-app .ss-grid > .ss-layer { grid-column: span 12; padding: 6px 4px 0; } media-deep-dive-stokke-app .ss-layer h2 { margin: 6px 0 0; font-size: 15px; letter-spacing: -.01em; } media-deep-dive-stokke-app .ss-layer p { margin: 2px 0 0; font-size: 12px; color: var(--mut); }
      media-deep-dive-stokke-app .ss-camphead { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; } media-deep-dive-stokke-app .ss-camphead div { display: flex; flex-direction: column; gap: 2px; } media-deep-dive-stokke-app .ss-camphead b { font-size: 12px; color: var(--mut); font-weight: 600; } media-deep-dive-stokke-app .ss-camphead span { font-size: 22px; font-weight: 750; letter-spacing: -.02em; } media-deep-dive-stokke-app .ss-camphead em { font-style: normal; font-size: 12px; font-weight: 600; } media-deep-dive-stokke-app .ss-camphead em.good { color: var(--good); } media-deep-dive-stokke-app .ss-camphead em.bad { color: var(--bad); }
      media-deep-dive-stokke-app .ss-bubwrap { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; align-items: center; } media-deep-dive-stokke-app .ss-bub { max-width: 380px; } media-deep-dive-stokke-app .bb { cursor: pointer; } media-deep-dive-stokke-app .bb:hover circle { stroke: var(--ink); } media-deep-dive-stokke-app .bb-v { font-size: 17px; font-weight: 800; fill: var(--on); } media-deep-dive-stokke-app .bb-l { font-size: 14px; font-weight: 700; fill: var(--on); }
      media-deep-dive-stokke-app .ss-dleg li { cursor: pointer; } media-deep-dive-stokke-app .ss-dleg small { font-size: 10.5px; margin-left: 4px; } media-deep-dive-stokke-app .ss-dleg small.good { color: var(--good); } media-deep-dive-stokke-app .ss-dleg small.bad { color: var(--bad); }
      media-deep-dive-stokke-app .ss-split2 { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); gap: 14px; align-items: center; }
      media-deep-dive-stokke-app .ss-cap { margin: 0; font-size: 11.5px; color: var(--mut); }
      media-deep-dive-stokke-app .ss-split { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 18px; align-items: start; }
      media-deep-dive-stokke-app .ss-donut { display: grid; grid-template-columns: minmax(150px, 220px) minmax(0, 1fr); gap: 16px; align-items: center; }
      media-deep-dive-stokke-app .ss-dleg { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }
      media-deep-dive-stokke-app .ss-dleg li { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto 52px; gap: 8px; align-items: center; font-size: 12.5px; }
      media-deep-dive-stokke-app .ss-dleg i { width: 10px; height: 10px; border-radius: 50%; } media-deep-dive-stokke-app .ss-dleg .n { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } media-deep-dive-stokke-app .ss-dleg em { font-style: normal; color: var(--mut); text-align: right; }
      media-deep-dive-stokke-app .ss-tw { overflow: auto; max-height: 360px; border-radius: 12px; min-width: 0; }
      media-deep-dive-stokke-app table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
      media-deep-dive-stokke-app th { position: sticky; top: 0; background: var(--bg); font-size: 10.5px; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); padding: 8px 10px; text-align: right; white-space: nowrap; z-index: 1; }
      media-deep-dive-stokke-app td { padding: 8px 10px; text-align: right; border-top: 1px solid var(--rule); white-space: nowrap; }
      media-deep-dive-stokke-app th.l, media-deep-dive-stokke-app td.l { text-align: left; } media-deep-dive-stokke-app td.name { max-width: 210px; overflow: hidden; text-overflow: ellipsis; font-weight: 600; }
      media-deep-dive-stokke-app td.good { color: var(--good); font-weight: 600; } media-deep-dive-stokke-app td.bad { color: var(--bad); font-weight: 600; }
      media-deep-dive-stokke-app tr.hit { cursor: pointer; } media-deep-dive-stokke-app tr.hit:hover td { background: var(--bg); } media-deep-dive-stokke-app tr.sel td { background: var(--navy-tint); }
      media-deep-dive-stokke-app .ss-dual { display: flex; align-items: center; gap: 12px; min-width: 330px; }
      media-deep-dive-stokke-app .ss-dlab { order: -1; flex: none; min-width: 9.5em; text-align: left; white-space: nowrap; font-variant-numeric: tabular-nums; }
      media-deep-dive-stokke-app .ss-dlab em { font-style: normal; color: var(--mut); }
      media-deep-dive-stokke-app .ss-dbars { position: relative; flex: 1 1 60%; min-width: 160px; height: 14px; }
      media-deep-dive-stokke-app .ss-dbars i { position: absolute; left: 0; display: block; height: 6px; min-width: 3px; border-radius: 3px; }
      media-deep-dive-stokke-app .ss-dbars i[style*="width:0.0%"] { min-width: 0; }
      media-deep-dive-stokke-app .ss-dcur { top: 0; background: var(--ind); }
      media-deep-dive-stokke-app .ss-dcmp { top: 8px; background: var(--sky); }
      media-deep-dive-stokke-app .ss-xt td.selm, media-deep-dive-stokke-app .ss-xt th.selm { min-width: 390px; text-align: left; }
      media-deep-dive-stokke-app .ss-xt .ss-dual { min-width: 370px; }
      media-deep-dive-stokke-app .ss-xt .ss-dbars { flex: 0 0 200px; min-width: 200px; }
      media-deep-dive-stokke-app .cell { display: inline-block; width: 54px; height: 6px; border-radius: 4px; background: var(--track); margin-right: 8px; vertical-align: middle; overflow: hidden; } media-deep-dive-stokke-app .cell b { display: block; height: 100%; background: var(--ind); }
      media-deep-dive-stokke-app td.spark { padding: 2px 10px; }
      media-deep-dive-stokke-app .ss-fsteps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; text-align: left; }
      media-deep-dive-stokke-app .ss-fsteps div { display: flex; flex-direction: column; gap: 2px; } media-deep-dive-stokke-app .ss-fsteps span { font-size: 12px; color: var(--ink2); } media-deep-dive-stokke-app .ss-fsteps b { font-size: 22px; letter-spacing: -.02em; } media-deep-dive-stokke-app .ss-fsteps em { font-style: normal; font-size: 11.5px; color: var(--mut); border: 1px solid var(--rule); border-radius: 8px; padding: 1px 8px; align-self: flex-start; }
      media-deep-dive-stokke-app .ss-fshape { height: 150px; } media-deep-dive-stokke-app .ss-fshape svg { height: 100%; }
      media-deep-dive-stokke-app .ss-fbar { display: flex; justify-content: space-between; gap: 10px; padding: 9px 14px; border-radius: 12px; background: var(--bg); border: 1px solid var(--line); font-size: 12.5px; } media-deep-dive-stokke-app .ss-fbar b { color: var(--good); }
      media-deep-dive-stokke-app .ss-insight { background: var(--card); }
      media-deep-dive-stokke-app .ss-insight-b { display: grid; grid-template-columns: minmax(0, 1fr) 110px; gap: 12px; align-items: center; flex: 1; }
      media-deep-dive-stokke-app .ss-iline { margin: 0 0 8px; font-size: 15px; line-height: 1.45; font-weight: 600; color: var(--ink); } media-deep-dive-stokke-app .ss-isub { margin: 0; font-size: 12px; color: var(--ink2); }
      media-deep-dive-stokke-app .ss-spark { color: var(--vio); }
      media-deep-dive-stokke-app .ss-ring { width: 100px; height: 100px; border-radius: 50%; background: var(--ind); -webkit-mask: radial-gradient(circle, transparent 46%, #000 48%); mask: radial-gradient(circle, transparent 46%, #000 48%); box-shadow: none; justify-self: center; }
      media-deep-dive-stokke-app .ss-feed { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
      media-deep-dive-stokke-app .ss-feed li { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 9px 4px; border-top: 1px solid var(--rule); } media-deep-dive-stokke-app .ss-feed li:first-child { border-top: 0; }
      media-deep-dive-stokke-app .ss-feed i { width: 9px; height: 9px; border-radius: 50%; background: var(--ind); } media-deep-dive-stokke-app .ss-feed i.good { background: var(--good); } media-deep-dive-stokke-app .ss-feed i.bad { background: var(--bad); }
      media-deep-dive-stokke-app .ss-feed b { display: block; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } media-deep-dive-stokke-app .ss-feed span { font-size: 11.5px; color: var(--mut); }
      media-deep-dive-stokke-app .ss-cov { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 3fr) minmax(0, 6fr); gap: 16px; align-items: start; }
      media-deep-dive-stokke-app .ss-covv { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; } media-deep-dive-stokke-app .ss-covv .ss-svg { max-width: 260px; width: 100%; }
      media-deep-dive-stokke-app .ss-hexleg { list-style: none; margin: 4px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; text-align: left; } media-deep-dive-stokke-app .ss-hexleg li { display: grid; grid-template-columns: 12px minmax(0, 1fr) auto; gap: 8px; align-items: center; } media-deep-dive-stokke-app .ss-hexleg i { width: 12px; height: 12px; border-radius: 2px; box-shadow: inset 0 0 0 1.5px var(--ind); } media-deep-dive-stokke-app .ss-hexleg b { font-weight: 800; font-variant-numeric: tabular-nums; }
      media-deep-dive-stokke-app .ss-empty, media-deep-dive-stokke-app .ss-sk { display: flex; flex-direction: column; gap: 4px; align-items: center; justify-content: center; text-align: center; padding: 28px 16px; border-radius: 14px; background: var(--bg); color: var(--mut); font-size: 13px; min-height: 90px; }
      media-deep-dive-stokke-app .ss-empty b { color: var(--ink2); }
      media-deep-dive-stokke-app .ss-foot { font-size: 12px; color: var(--mut); } media-deep-dive-stokke-app .ss-foot summary { cursor: pointer; font-weight: 600; color: var(--ink2); padding: 4px 0; } media-deep-dive-stokke-app .ss-foot ul { margin: 8px 0; padding-left: 18px; line-height: 1.6; }
      media-deep-dive-stokke-app .ss-foot details[open] { background: var(--bg); border: 1px solid var(--line); border-radius: 14px; padding: 8px 16px 12px; margin: 6px 0; } media-deep-dive-stokke-app .ss-foot h4 { margin: 12px 0 4px; font-size: 12.5px; color: var(--ink2); } media-deep-dive-stokke-app .ss-foot p { line-height: 1.55; margin: 4px 0; } media-deep-dive-stokke-app .ss-foot code { font-size: 11px; background: var(--hov); padding: 1px 5px; border-radius: 5px; color: var(--ink2); }
      media-deep-dive-stokke-app .ss-def { max-width: 760px; margin: 6px 0; } media-deep-dive-stokke-app .ss-def td, media-deep-dive-stokke-app .ss-def th { white-space: normal; padding: 5px 10px; font-size: 11.5px; } media-deep-dive-stokke-app .ss-def th { position: static; }
      media-deep-dive-stokke-app .ss-menu { position: fixed; z-index: 100; min-width: 230px; max-width: 280px; padding: 8px; border-radius: 14px; background: var(--card); border: 1px solid var(--line); box-shadow: 0 8px 24px -12px var(--shd); }
      media-deep-dive-stokke-app .ss-menu h4 { margin: 4px 8px 8px; font-size: 12px; color: var(--ink2); font-weight: 500; } media-deep-dive-stokke-app .ss-menu .sep { height: 1px; background: var(--rule); margin: 6px 0; }
      media-deep-dive-stokke-app .ss-menu button { display: flex; flex-direction: column; align-items: flex-start; width: 100%; text-align: left; border: 0; background: transparent; padding: 7px 10px; border-radius: 9px; cursor: pointer; font-size: 13px; color: var(--ink); } media-deep-dive-stokke-app .ss-menu button:hover:not(:disabled) { background: var(--hov); } media-deep-dive-stokke-app .ss-menu button:disabled { opacity: .5; cursor: not-allowed; } media-deep-dive-stokke-app .ss-menu small { font-size: 11px; color: var(--mut); }
      media-deep-dive-stokke-app .ss-modal { position: fixed; inset: 0; z-index: 120; background: var(--ov); display: grid; place-items: center; padding: 16px; }
      media-deep-dive-stokke-app .ss-mbox { width: min(1000px, 100%); max-height: calc(100vh - 32px); display: flex; flex-direction: column; border-radius: 20px; background: var(--card); border: 1px solid var(--line); box-shadow: 0 12px 40px -20px var(--shd); overflow: hidden; }
      media-deep-dive-stokke-app .ss-mhead { display: flex; justify-content: space-between; gap: 12px; padding: 16px 20px 8px; } media-deep-dive-stokke-app .ss-mhead h3 { margin: 0; font-size: 17px; } media-deep-dive-stokke-app .ss-mhead p { margin: 4px 0 0; font-size: 12px; color: var(--mut); } media-deep-dive-stokke-app .ss-x { border: 0; background: var(--hov); width: 30px; height: 30px; border-radius: 50%; font-size: 18px; cursor: pointer; color: var(--ind); }
      media-deep-dive-stokke-app .ss-mctx { display: flex; gap: 8px; flex-wrap: wrap; padding: 0 20px 10px; } media-deep-dive-stokke-app .ss-mctx span { font-size: 11.5px; padding: 3px 10px; border-radius: 99px; background: var(--stone-tint); color: var(--ink2); } media-deep-dive-stokke-app .ss-mctx span.click { background: var(--hov2); }
      media-deep-dive-stokke-app .ss-mbody { padding: 0 20px; overflow: auto; min-height: 120px; flex: 1; } media-deep-dive-stokke-app .ss-mbody .ss-tw { max-height: none; }
      media-deep-dive-stokke-app .ss-mfoot { display: flex; gap: 10px; align-items: center; padding: 12px 20px; font-size: 12px; color: var(--mut); border-top: 1px solid var(--rule); } media-deep-dive-stokke-app .ss-mfoot .grow { flex: 1; }
      @media (max-width: 1100px) {
        media-deep-dive-stokke-app .ss-grid > .c7, media-deep-dive-stokke-app .ss-grid > .c6, media-deep-dive-stokke-app .ss-grid > .c5 { grid-column: span 12; }
        media-deep-dive-stokke-app .ss-split { grid-template-columns: minmax(0, 1fr); } media-deep-dive-stokke-app .ss-cov { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } media-deep-dive-stokke-app .ss-cov .ss-covl { grid-column: span 2; }
        media-deep-dive-stokke-app th.ctx:nth-last-child(-n+3), media-deep-dive-stokke-app td.ctx:nth-last-child(-n+3) { display: none; }
      }
      @media (max-width: 800px) {
        media-deep-dive-stokke-app .ss-shell { padding: 10px; } media-deep-dive-stokke-app th.sparkh, media-deep-dive-stokke-app td.spark { display: none; } media-deep-dive-stokke-app td.name { max-width: 130px; } media-deep-dive-stokke-app td.ex { max-width: 110px; overflow: hidden; text-overflow: ellipsis; } media-deep-dive-stokke-app .ss-cov { grid-template-columns: minmax(0, 1fr); } media-deep-dive-stokke-app .ss-cov .ss-covl { grid-column: auto; }
        media-deep-dive-stokke-app .ss-bubwrap, media-deep-dive-stokke-app .ss-split2 { grid-template-columns: minmax(0, 1fr); }
        media-deep-dive-stokke-app .ss-donut { grid-template-columns: minmax(0, 1fr); } media-deep-dive-stokke-app .ss-insight-b { grid-template-columns: minmax(0, 1fr); } media-deep-dive-stokke-app .ss-ring { display: none; }
        media-deep-dive-stokke-app .ss-live { margin-left: 0; } media-deep-dive-stokke-app th.ctx, media-deep-dive-stokke-app td.ctx { display: none; } media-deep-dive-stokke-app .ss-tabs { width: 100%; } media-deep-dive-stokke-app .ss-tabs button { flex: 1; padding: 8px 6px; font-size: 12px; }
        media-deep-dive-stokke-app .ss-fsteps b { font-size: 18px; } media-deep-dive-stokke-app select, media-deep-dive-stokke-app .ss-dd-btn { max-width: 100%; min-width: 0; } media-deep-dive-stokke-app .ss-pill { flex: 1 1 140px; min-width: 150px; }
      }
      media-deep-dive-stokke-app .ss-segcfg { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; }
      media-deep-dive-stokke-app .ss-preview { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 12.5px; color: var(--mut); padding-bottom: 6px; }
      media-deep-dive-stokke-app .ss-preview .pl { text-transform: uppercase; font-size: 11px; letter-spacing: .06em; font-weight: 700; }
      media-deep-dive-stokke-app .ss-preview code { background: var(--bg); border: 1px solid var(--line); border-radius: 6px; padding: 3px 8px; color: var(--ink); }
      media-deep-dive-stokke-app .ss-preview b { font-weight: 400; } media-deep-dive-stokke-app .ss-preview b.hit { font-weight: 700; color: var(--ind); text-decoration: underline; }
      media-deep-dive-stokke-app .ss-hm { display: flex; flex-direction: column; min-width: 0; }
      media-deep-dive-stokke-app .ss-hrow { display: grid; grid-template-columns: minmax(150px, 190px) minmax(0, 1fr); gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--rule); align-items: stretch; }
      media-deep-dive-stokke-app .ss-hrow:first-child { padding-top: 0; }
      media-deep-dive-stokke-app .ss-hname .t { font-weight: 700; font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      media-deep-dive-stokke-app .ss-hname .m { color: var(--mut); font-size: 12px; margin-top: 2px; }
      media-deep-dive-stokke-app .ss-hcells { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 8px; }
      media-deep-dive-stokke-app .ss-hcell { border: 1px solid var(--line); border-radius: 12px; padding: 8px 10px; cursor: pointer; background: var(--card); display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      media-deep-dive-stokke-app .ss-hcell:hover { box-shadow: 0 0 0 1px var(--ind); } media-deep-dive-stokke-app .ss-hcell.sel { box-shadow: 0 0 0 2px var(--ind); }
      media-deep-dive-stokke-app .ss-hcell.good { background: var(--green-tint); border-color: var(--good); } media-deep-dive-stokke-app .ss-hcell.bad { background: var(--rose-tint); border-color: var(--bad); }
      media-deep-dive-stokke-app .ss-hcell .hl { font-size: 11.5px; font-weight: 700; color: var(--ink2); }
      media-deep-dive-stokke-app .ss-hcell .hv { font-size: 18px; font-weight: 750; letter-spacing: -.02em; line-height: 1.2; }
      media-deep-dive-stokke-app .ss-hcell .hd { font-size: 12px; font-weight: 600; color: var(--ink2); } media-deep-dive-stokke-app .ss-hcell .hd.good { color: var(--good); } media-deep-dive-stokke-app .ss-hcell .hd.bad { color: var(--bad); }
      media-deep-dive-stokke-app .ss-hcell .hs svg { width: 96px; max-width: 100%; height: 26px; display: block; }
      media-deep-dive-stokke-app .ss-celldrill { border-color: var(--ind); }
      media-deep-dive-stokke-app .ss-cdhead { display: flex; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
      media-deep-dive-stokke-app .ss-cdhead > div:first-child { flex: 1; min-width: 220px; } media-deep-dive-stokke-app .ss-cdhead h3 { margin: 0; font-size: 16px; }
      media-deep-dive-stokke-app .ss-close { border: none; background: none; font-size: 24px; line-height: 1; cursor: pointer; color: var(--mut); padding: 0 4px 6px; }
      media-deep-dive-stokke-app .ss-cdgrid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(380px, 100%), 1fr)); align-items: center; }
      @media (max-width: 800px) { media-deep-dive-stokke-app .ss-hrow { grid-template-columns: minmax(0, 1fr); } }
      media-deep-dive-stokke-app .ss-link { background: none; border: none; color: var(--ind); cursor: pointer; padding: 0; margin-top: 6px; font: inherit; font-size: 13px; font-weight: 600; }
      media-deep-dive-stokke-app .ss-link:hover { text-decoration: underline; }
      media-deep-dive-stokke-app a.ss-srclink { display: inline-block; margin-top: 8px; text-decoration: none; } /* Ask the data (ported) */
      media-deep-dive-stokke-app .ss-xgrid1 { min-width: 0; }
      media-deep-dive-stokke-app .ss-xgrid { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); align-items: start; }
      media-deep-dive-stokke-app .ss-svg .b-cur.sel { stroke: var(--accent); stroke-width: 2.5; }
      @media (max-width: 1100px) { media-deep-dive-stokke-app .ss-xgrid { grid-template-columns: minmax(0, 1fr); } }
      media-deep-dive-stokke-app .ss-tw { max-height: none; }
      media-deep-dive-stokke-app .ss-tw table th:first-child, media-deep-dive-stokke-app .ss-tw table td:first-child { position: sticky; left: 0; z-index: 2; background: var(--card); box-shadow: inset -1px 0 0 var(--line); }
      media-deep-dive-stokke-app .ss-tw table th:first-child { background: var(--bg); z-index: 3; }
      media-deep-dive-stokke-app .ss-tw tr.hit:hover td:first-child { background: var(--bg); } media-deep-dive-stokke-app .ss-tw tr.sel td:first-child { background: var(--navy-tint); }
      media-deep-dive-stokke-app main > .ss-vhead { margin-bottom: 14px; }
      media-deep-dive-stokke-app .ss-snap > .ss-cap { margin-top: 10px; }
      media-deep-dive-stokke-app .ss-flat .ss-kc { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      media-deep-dive-stokke-app .ss-kgrid { grid-template-columns: repeat(6, minmax(0, 1fr)); }
      media-deep-dive-stokke-app .ss-kgrid.ss-k5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }
      media-deep-dive-stokke-app .ss-hcells { grid-template-columns: repeat(var(--hc, 8), minmax(0, 1fr)); }
      @media (max-width: 1100px) {
        media-deep-dive-stokke-app .ss-kgrid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        media-deep-dive-stokke-app .ss-kgrid.ss-k5 { grid-template-columns: repeat(6, minmax(0, 1fr)); }
        media-deep-dive-stokke-app .ss-kgrid.ss-k5 > :nth-child(-n+3) { grid-column: span 2; }
        media-deep-dive-stokke-app .ss-kgrid.ss-k5 > :nth-child(n+4) { grid-column: span 3; }
        media-deep-dive-stokke-app .ss-hcells { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      }
      @media (max-width: 560px) {
        media-deep-dive-stokke-app .ss-kgrid, media-deep-dive-stokke-app .ss-kgrid.ss-k5 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        media-deep-dive-stokke-app .ss-kgrid.ss-k5 > :nth-child(n) { grid-column: auto; }
        media-deep-dive-stokke-app .ss-kgrid.ss-k5 > :last-child { grid-column: span 2; }
        media-deep-dive-stokke-app .ss-hcells { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      media-deep-dive-stokke-app .ss-kpi.ss-flat { padding-bottom: 14px; gap: 4px; }
      media-deep-dive-stokke-app .ss-stat.good { background: var(--green-tint); border-color: var(--good); }
      media-deep-dive-stokke-app .ss-stat.warn { background: var(--warm-tint); border-color: var(--amber); }
      media-deep-dive-stokke-app .ss-stat.bad { background: var(--rose-tint); border-color: var(--bad); }
      media-deep-dive-stokke-app .ss-kd.warn { color: var(--amber); }
      media-deep-dive-stokke-app .ss-owner summary { cursor: pointer; font-weight: 700; font-size: 16px; padding: 2px 0; }
      media-deep-dive-stokke-app .ss-owner .ss-config { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; margin: 12px 0 8px; }
      media-deep-dive-stokke-app .ss-owner input[type=number] { font: inherit; font-size: 13px; color: var(--ink); background: var(--card); border: 1px solid var(--rule); border-radius: 12px; padding: 7px 11px; width: 200px; max-width: 100%; outline: none; }
      media-deep-dive-stokke-app .ss-chat { display: flex; flex-direction: column; gap: 10px; }
      media-deep-dive-stokke-app .ss-chat-bar { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
      media-deep-dive-stokke-app .ss-chat-bar code { display: block; margin-top: 6px; font-size: 11px; color: var(--mut); background: var(--bg); border: 1px solid var(--line); border-radius: 6px; padding: 4px 8px; overflow-wrap: anywhere; } media-deep-dive-stokke-app .ss-chat-ctx { flex: 1; min-width: 0; font-size: 12.5px; color: var(--ink2); } media-deep-dive-stokke-app .ss-chat-ctx details { margin-top: 2px; } media-deep-dive-stokke-app .ss-chat-ctx summary { cursor: pointer; font-size: 11.5px; color: var(--mut); width: fit-content; }
      media-deep-dive-stokke-app .ss-chat-input { display: flex; gap: 8px; }
      media-deep-dive-stokke-app .ss-chat-input textarea { flex: 1; resize: vertical; border: 1px solid var(--rule); border-radius: 10px; padding: 10px; font: inherit; font-size: 13px; color: var(--ink); background: var(--card); }
      media-deep-dive-stokke-app .ss-chat-input button { border: none; border-radius: 10px; background: var(--ind); color: var(--card); padding: 0 20px; font-weight: 600; cursor: pointer; }
      media-deep-dive-stokke-app .ss-chat-input button:disabled { opacity: .45; cursor: default; }
      media-deep-dive-stokke-app .ss-chat-log { border: 1px solid var(--line); border-radius: 10px; padding: 14px; min-height: 360px; max-height: 680px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; background: var(--card); }
      media-deep-dive-stokke-app .ss-chat-empty { color: var(--mut); font-size: 13px; display: flex; flex-direction: column; gap: 10px; }
      media-deep-dive-stokke-app .ss-chat-sugg { display: flex; flex-wrap: wrap; gap: 8px; }
      media-deep-dive-stokke-app .ss-chip-btn { border: 1px solid var(--rule); background: var(--card); color: var(--ink2); border-radius: 99px; padding: 6px 12px; font-size: 12.5px; cursor: pointer; }
      media-deep-dive-stokke-app .ss-msg { display: flex; } media-deep-dive-stokke-app .ss-msg.user { justify-content: flex-end; }
      media-deep-dive-stokke-app .ss-msg > div { border-radius: 12px; padding: 10px 12px; font-size: 13px; max-width: 85%; }
      media-deep-dive-stokke-app .ss-msg.user > div { background: var(--navy-tint); color: var(--ink); }
      media-deep-dive-stokke-app .ss-msg.agent > div { background: var(--bg); width: 85%; }
      media-deep-dive-stokke-app .ss-msg.error > div { background: var(--rose-tint); color: var(--bad); }
      media-deep-dive-stokke-app .ss-typing { color: var(--mut); font-style: italic; }
      media-deep-dive-stokke-app .ss-md p { margin: 0 0 6px; } media-deep-dive-stokke-app .ss-md h4 { margin: 8px 0 4px; font-size: 13px; }
      media-deep-dive-stokke-app .ss-md table, media-deep-dive-stokke-app .ss-table-wrap table { border-collapse: collapse; font-size: 12px; margin: 6px 0; }
      media-deep-dive-stokke-app .ss-md th, media-deep-dive-stokke-app .ss-md td, media-deep-dive-stokke-app .ss-table-wrap th, media-deep-dive-stokke-app .ss-table-wrap td { border: 1px solid var(--line); padding: 4px 8px; text-align: left; position: static; background: none; }
      media-deep-dive-stokke-app .ss-vega { width: 100%; min-height: 240px; margin-top: 8px; }
      media-deep-dive-stokke-app .ss-data summary { cursor: pointer; font-size: 12px; color: var(--mut); margin-top: 6px; }
      media-deep-dive-stokke-app .ss-table-wrap { overflow: auto; max-height: 260px; }
      /* ---- Strategic: sticky period bar, segment strip, Metric Set ---- */
      media-deep-dive-stokke-app .ss-sticky { position: sticky; top: 6px; z-index: 30; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; min-height: 44px; padding: 6px 14px; border-radius: 12px; background: color-mix(in srgb, var(--card) 94%, transparent); border: 1px solid var(--line); box-shadow: 0 6px 18px -10px var(--shd); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); }
      media-deep-dive-stokke-app .ss-cb { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
      media-deep-dive-stokke-app .ss-cb > span, media-deep-dive-stokke-app .ss-ms > .l { font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); white-space: nowrap; }
      media-deep-dive-stokke-app .ss-cb select, media-deep-dive-stokke-app .ss-sticky input[type=date], media-deep-dive-stokke-app .ss-cb .ss-dd-btn { font-size: 12.5px; padding: 4px 26px 4px 9px; border-radius: 10px; min-width: 0; }
      media-deep-dive-stokke-app .ss-sticky input[type=date] { padding-right: 6px; }
      media-deep-dive-stokke-app .ss-cwin { font-size: 12.5px; color: var(--ink2); white-space: nowrap; } media-deep-dive-stokke-app .ss-cwin b { color: var(--ink); } media-deep-dive-stokke-app .ss-cwin b.cmp { color: var(--mut); } media-deep-dive-stokke-app .ss-cwin i { font-style: normal; color: var(--mut); }
      media-deep-dive-stokke-app .ss-sticky .ss-cb select, media-deep-dive-stokke-app .ss-sticky .ss-cb .ss-dd-btn { width: auto; max-width: 150px; text-overflow: ellipsis; }
      media-deep-dive-stokke-app .ss-sticky .ss-cb:last-of-type select, media-deep-dive-stokke-app .ss-sticky .ss-cb:last-of-type .ss-dd-btn { max-width: 160px; }
      media-deep-dive-stokke-app .ss-sticky .ss-sp { flex: 1 1 0; min-width: 0; }
      @media (min-width: 1200px) { media-deep-dive-stokke-app .ss-sticky { flex-wrap: nowrap; gap: 6px 12px; padding: 6px 12px; } media-deep-dive-stokke-app .ss-sticky .ss-cb { gap: 5px; flex: 0 0 auto; } media-deep-dive-stokke-app .ss-sticky .ss-cb > span { font-size: 9.5px; letter-spacing: .04em; } media-deep-dive-stokke-app .ss-sticky .ss-cwin { font-size: 12px; } }
      media-deep-dive-stokke-app .ss-segstrip { flex-direction: row; flex-wrap: wrap; align-items: center; gap: 8px 18px; padding: 8px 14px; }
      media-deep-dive-stokke-app .ss-segstrip .ss-preview { padding-bottom: 0; margin-left: auto; }
      media-deep-dive-stokke-app .ss-deepstrip .ss-cb select, media-deep-dive-stokke-app .ss-deepstrip .ss-cb .ss-dd-btn { width: auto; max-width: 260px; text-overflow: ellipsis; }
      media-deep-dive-stokke-app .ss-deepstrip .ss-xfbar { margin-left: auto; }
      media-deep-dive-stokke-app .ss-ms { display: flex; align-items: center; gap: 8px; min-width: 0; }
      media-deep-dive-stokke-app .ss-hcell.na .hv { color: var(--mut); font-weight: 600; }
      media-deep-dive-stokke-app .ss-hcell.na .hd, media-deep-dive-stokke-app .ss-hcell.na .hs { visibility: hidden; }
      media-deep-dive-stokke-app .ss-celldrill { scroll-margin-top: 70px; }
      media-deep-dive-stokke-app .ss-logo { display: inline-flex; flex: none; } media-deep-dive-stokke-app .ss-logo-dark { display: none; }
      media-deep-dive-stokke-app[data-theme="dark"] .ss-logo-light { display: none; } media-deep-dive-stokke-app[data-theme="dark"] .ss-logo-dark { display: inline-flex; }
      media-deep-dive-stokke-app .ss-theme { display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 99px; border: 1px solid var(--line); background: var(--card); color: var(--ink2); cursor: pointer; padding: 0; flex: none; }
      media-deep-dive-stokke-app .ss-theme:hover { background: var(--hov); color: var(--ink); } media-deep-dive-stokke-app .ss-theme:focus-visible { outline: 2px solid var(--ind); outline-offset: 2px; }
    </style>`;
  }


  // Layout additions of this app only. Colours come from the copied theme tokens.
  extraStyles() {
    const T = elementName;
    return html`<style>
      /* ==== Pacing dashboard look (Reporting Suite Stokke, dashboard 68): its theme layer copied verbatim from
         apps/reporting-suite-stokke (read-only), then the few rules that map it onto this app's own components. ==== */
      ${T} .ss-tipfloat { display: none; position: fixed; z-index: 2147483647; left: 0; top: 0; width: max-content; max-width: min(280px, calc(100vw - 16px)); pointer-events: none; padding: 9px 11px; border-radius: 12px; background: var(--tip); color: var(--card); font-size: 12px; font-weight: 400; line-height: 1.4; text-align: left; white-space: normal; overflow-wrap: break-word; box-shadow: 0 12px 26px -10px var(--shd); }
      ${T} .ss-tipfloat.on { display: block; }
      /* ---- Theme: Yelp Paid Media AI App. Component rules copied from apps/yelp-reference (renderStyles), mapped onto
         the Stokke classes; every colour is a BRAND token, so the dark theme follows. Yelp class in brackets. ---- */
      ${T} { background: var(--page-bg); background-attachment: fixed; line-height: 1.45; -webkit-font-smoothing: antialiased; }
      /* Fluid width (John 1): the full window up to 1920px, 32px side gutters */
      ${T} .ss-shell { max-width: 1920px; padding: 24px 32px 48px; gap: 16px; }
      /* Header [.yl-head .yl-brand .yl-title .yl-subtitle]: on the page, no card; a divider between the logo and the name */
      ${T} .ss-top { background: none; border: 0; border-radius: 0; box-shadow: none; padding: 0 0 2px; gap: 20px; }
      ${T} .ss-brand { gap: 18px; }
      ${T} .ss-brand > div { border-left: 1px solid var(--line); padding-left: 18px; min-width: 0; }
      ${T} .ss-brand h1 { font-size: 20px; font-weight: 700; letter-spacing: -.2px; }
      ${T} .ss-brand p { margin: 0; font-size: 13px; color: var(--mut); }
      ${T} .ss-live { background: none; border: 0; padding: 4px 0; font-size: 13px; color: var(--mut); }
      ${T} .ss-live i { background: var(--fresh); } ${T} .ss-live i.stale { background: var(--stale); }
      ${T} .ss-theme { width: 32px; height: 32px; border: 1px solid var(--line); background: var(--card); color: var(--mut); }
      ${T} .ss-theme:hover { border-color: var(--ink); background: var(--card); color: var(--ink); }
      /* Tabs [.yl-tabs]: soft rounded track; the active tab is white with a small shadow, not red */
      ${T} .ss-tabs { gap: 4px; padding: 4px; border-radius: 999px; background: var(--soft); border: 0; flex-wrap: wrap; }
      ${T} .ss-tabs button { padding: 8px 18px; border-radius: 999px; font-size: 14px; font-weight: 600; color: var(--mut); }
      ${T} .ss-tabs button:hover { color: var(--ink); }
      /* Selected state (Group 3): a light orange pill, dark orange text and a 1px orange border; inactive = plain text */
      ${T} .ss-tabs button[aria-selected="true"], ${T} .ss-tabs button[aria-selected="true"]:hover { background: var(--pill-on-bg); color: var(--pill-on-ink); box-shadow: inset 0 0 0 1px var(--pill-on-line); }
      /* Cards [.yl-card]: 16px radius, 1px line, faint double shadow, 20px 22px padding, 16px gaps */
      ${T} .ss-tile, ${T} .ss-kpi { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); }
      ${T} .ss-tile { padding: 20px 22px; }
      ${T} .ss-kpi { padding: 20px 22px 0; gap: 4px; }
      ${T} .ss-kpi.ss-flat, ${T} .ss-kpi.ss-ph, ${T} .ss-score { padding-bottom: 20px; }
      ${T} .ss-mini { margin: 6px -22px 0; }
      ${T} .ss-grid, ${T} .ss-kgrid, ${T} .ss-cdgrid, ${T} .ss-xgrid, ${T} .ss-split2 { gap: 16px; }
      ${T} .ss-tile.ss-ph, ${T} .ss-kpi.ss-ph { background: var(--card); border-style: dashed; box-shadow: none; }
      /* Section and card headings [.yl-sec h2 / p, .yl-card-head h3 / p, .yl-note] */
      ${T} .ss-vhead h1 { font-size: 20px; font-weight: 700; letter-spacing: -.2px; }
      ${T} .ss-vhead p { color: var(--mut); font-size: 13px; }
      ${T} .ss-vhead p.ss-q { color: var(--q-ink); font-size: 15px; font-weight: 700; }
      ${T} .ss-sect h2, ${T} .ss-layer h2 { font-size: 18px; font-weight: 700; letter-spacing: -.2px; }
      ${T} .ss-layer p { font-size: 13px; color: var(--mut); }
      ${T} .ss-tile.ss-segstrip { padding: 10px 22px; }
      ${T} .ss-tt h3, ${T} .ss-cdhead h3 { font-size: 15px; font-weight: 700; letter-spacing: 0; }
      ${T} .ss-tt p { font-size: 12px; color: var(--mut); margin-top: 2px; }
      ${T} .ss-cap, ${T} .ss-needs, ${T} .ss-nospark { font-size: 12px; color: var(--faint); }
      /* Filter bar [.yl-filterbar]: translucent white with blur; labels in the Yelp small uppercase heading [.yl-info-h] */
      ${T} .ss-fbar { display: flex; flex-wrap: wrap; justify-content: flex-start; align-items: flex-end; gap: 10px; padding: 14px 22px; border-radius: var(--radius); background: var(--bar-bg); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border: 1px solid var(--line); box-shadow: var(--shadow); font-size: 14px; }
      ${T} .ss-sticky { background: var(--bar-bg); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); padding: 8px 16px; }
      ${T} .ss-pill .l, ${T} .ss-vcs > span, ${T} .ss-cb > span, ${T} .ss-ms > .l, ${T} .ss-lbl, ${T} .ss-preview .pl { font-size: 11px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; color: var(--faint); }
      /* Filter pills [.yl-f-btn]: white, 1px line, fully rounded; hover #CFCFCF; open = ink border; active filter tinted [.yl-f.on] */
      ${T} select, ${T} input[type=date], ${T} .ss-owner input[type=number] { font-size: 13px; font-weight: 600; color: var(--ink); background-color: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 7px 28px 7px 14px; transition: border-color .15s, background .15s; }
      ${T} input[type=date], ${T} .ss-owner input[type=number] { padding-right: 12px; }
      ${T} select:hover:not(:disabled), ${T} input[type=date]:hover { border-color: var(--line-hov); }
      ${T} select:focus, ${T} input[type=date]:focus { border-color: var(--ink); }
      ${T} .ss-cb select, ${T} .ss-sticky input[type=date], ${T} .ss-vcs select { font-size: 12.5px; padding: 5px 26px 5px 12px; border-radius: 999px; }
      ${T} .ss-sticky input[type=date] { padding-right: 8px; }
      ${T} .ss-pill.on select, ${T} .ss-vcs.on select, ${T} .ss-cb.on select { background-color: var(--red-bg); border-color: var(--red-line); color: var(--red-ink); }
      ${T}[data-theme="dark"] select, ${T}[data-theme="dark"] input[type=date] { color-scheme: dark; }
      /* Applied-filter chips [.yl-tag]: soft, fully rounded, 12px, name in sub 600, a white 20px remove circle */
      ${T} .ss-xfpill { gap: 6px; padding: 3px 4px 3px 12px; border-radius: 999px; background: var(--soft); border: 0; font-size: 12px; color: var(--ink); max-width: 100%; overflow-wrap: anywhere; }
      ${T} .ss-xfpill b { font-weight: 600; color: var(--mut); }
      ${T} .ss-xfpill button { border: 0; background: var(--card); width: 20px; height: 20px; border-radius: 50%; font-size: 10px; padding: 0; color: var(--ink); flex: none; }
      /* Segmented controls [.yl-seg]: soft track, 12px 600 buttons, the active one white with a small shadow */
      ${T} .ss-seg { gap: 4px; padding: 3px; border-radius: 999px; background: var(--soft); border: 0; }
      ${T} .ss-seg button { padding: 5px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; color: var(--mut); }
      ${T} .ss-seg button:hover:not(:disabled) { color: var(--ink); }
      ${T} .ss-seg button[aria-pressed="true"], ${T} .ss-seg button[aria-pressed="true"]:hover:not(:disabled) { background: var(--pill-on-bg); color: var(--pill-on-ink); box-shadow: inset 0 0 0 1px var(--pill-on-line); }
      /* Badges [.yl-chip]: fully rounded, 2px 10px, 12px 600; good / bad / warn tints; neutral and stable are the soft grey chip */
      ${T} .ss-sig, ${T} .ss-chip, ${T} .ss-pillbadge { display: inline-flex; align-items: center; align-self: flex-start; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; border: 0; background: var(--soft); color: var(--mut); }
      ${T} .ss-sig i { display: none; }
      ${T} .ss-sig.good, ${T} .ss-chip.good { background: var(--good-bg); color: var(--good); }
      ${T} .ss-sig.bad, ${T} .ss-chip.bad { background: var(--bad-bg); color: var(--bad); }
      ${T} .ss-sig.watch, ${T} .ss-chip.warn, ${T} .ss-pillbadge { background: var(--warn-bg); color: var(--amber); }
      ${T} .ss-sig.neutral, ${T} .ss-sig.stable { background: var(--neu-bg); color: var(--neu); }
      /* Change chips (Group 3): ▲/▼ values coloured by meaning; grey for spend, impressions, clicks and low volume */
      ${T} .ss-chg { display: inline-flex; align-items: center; padding: 1px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; line-height: 1.5; white-space: nowrap; font-style: normal; background: var(--neu-bg); color: var(--neu); font-variant-numeric: tabular-nums; }
      ${T} .ss-chg.good { background: var(--good-bg); color: var(--good); } ${T} .ss-chg.bad { background: var(--bad-bg); color: var(--bad); }
      ${T} .ss-kdl dd .ss-chg { font-size: 11.5px; }
      ${T} .ss-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
      /* Info button [.yl-info-btn]: white circle, 1px line, italic serif "i" */
      ${T} .ss-info { width: 22px; height: 22px; border: 1px solid var(--line); background: var(--card); color: var(--mut); font-size: 12px; font-weight: 700; font-style: italic; font-family: Georgia, serif; line-height: 20px; }
      ${T} .ss-info:hover, ${T} .ss-info:focus-visible { border-color: var(--ink); color: var(--ink); }
      /* Tooltips, menus and the modal [.yl-pop]: white popover, 1px line, 14px radius, 0 12px 32px shadow */
      ${T} .ss-tipfloat { background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 14px; box-shadow: var(--shadow-pop); padding: 10px 12px; font-size: 13px; }
      ${T} .ss-menu { border-radius: 14px; box-shadow: var(--shadow-pop); padding: 8px; }
      ${T} .ss-menu button { border-radius: 8px; } ${T} .ss-menu button:hover:not(:disabled) { background: var(--soft); }
      ${T} .ss-mbox { border-radius: var(--radius); box-shadow: var(--shadow-pop); }
      ${T} .ss-x { width: 28px; height: 28px; border: 0; background: var(--soft); color: var(--mut); font-size: 16px; }
      ${T} .ss-mctx span { background: var(--soft); color: var(--ink); } ${T} .ss-mctx span.click { background: var(--red-bg); color: var(--red-ink); }
      /* Buttons: primary [.yl-done] ink fill; secondary [.yl-btn] white with a line border; link [.yl-link] red-ink */
      ${T} .ss-btn { border: 1px solid var(--line); background: var(--card); color: var(--ink); border-radius: 999px; padding: 7px 16px; font-size: 13px; font-weight: 600; }
      ${T} .ss-btn:hover:not(:disabled) { border-color: var(--ink); }
      ${T} .ss-btn.primary { background: var(--ink); border-color: var(--ink); color: var(--card); }
      ${T} .ss-chip-btn { border: 1px solid var(--line); background: var(--card); color: var(--ink); border-radius: 16px; padding: 5px 12px; font-size: 13px; text-align: left; }
      ${T} .ss-chip-btn:hover { border-color: var(--ink); }
      ${T} .ss-link, ${T} .ss-preview b.hit { color: var(--red-ink); }
      ${T} .ss-sortb:hover, ${T} .ss-sortb i, ${T} th[aria-sort="ascending"] .ss-sortb, ${T} th[aria-sort="descending"] .ss-sortb { color: var(--accent-ink); }
      ${T} .ss-close { color: var(--mut); }
      ${T} .ss-unapplied { color: var(--red-ink); }
      ${T} .ss-xf input, ${T} input[type=checkbox] { accent-color: var(--accent-fill); }
      ${T} select:focus-visible, ${T} button:focus-visible, ${T} [tabindex]:focus-visible, ${T} input:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
      /* KPI text [.yl-kpi-label / -value / -chg] */
      ${T} .ss-kh h4 { font-size: 13px; font-weight: 600; color: var(--mut); }
      ${T} .ss-kv, ${T} .ss-score .ss-kv { font-size: 30px; font-weight: 700; letter-spacing: -.5px; line-height: 1.15; }
      ${T} .ss-kd { font-size: 13px; font-weight: 600; } ${T} .ss-kd .nc { color: var(--mut); font-weight: 400; }
      ${T} .ss-kc { font-size: 12px; color: var(--mut); }
      ${T} .ss-camphead span { font-size: 22px; font-weight: 700; } ${T} .ss-camphead b { font-size: 13px; color: var(--mut); }
      ${T} .ss-hcell .hv { font-weight: 700; }
      /* Status cards keep the Yelp good / warn / bad tints */
      ${T} .ss-stat.good { background: var(--good-bg); border-color: var(--line); } ${T} .ss-stat.warn { background: var(--warn-bg); border-color: var(--line); } ${T} .ss-stat.bad { background: var(--bad-bg); border-color: var(--line); }
      /* Main KPI card (Group 3): a white card with a thin orange top accent and the value in ink; status and change chips
         keep their own colours. No fill, no gradient. */
      ${T} .ss-kpi.ss-hero, ${T} .ss-kpi.ss-hero.ss-stat { background: var(--card); border: 1px solid var(--line); border-top: 3px solid var(--accent); color: var(--ink); box-shadow: var(--shadow); }
      ${T} .ss-kpi.ss-hero .ss-kv { color: var(--ink); }
      /* Progress bars [.yl-pace-track / -mark]: soft 8px track, solid 2px ink marker */
      ${T} .ss-bar-t { height: 8px; background: var(--soft); }
      ${T} .ss-bar-m { border-left-style: solid; top: -5px; bottom: -5px; }
      ${T} .ss-bar-l i { border-left-style: solid; }
      /* Share bars [.yl-share-track]: 6px soft track, accent fill; comparison bars in the comparison grey */
      ${T} .cell { height: 6px; border-radius: 999px; background: var(--soft); } ${T} .cell b { background: var(--c-bar); border-radius: 999px; }
      ${T} .ss-dcur { background: var(--c-bar); } ${T} .ss-dcmp { background: var(--sky); }
      ${T} .ss-lg i.c1 { background: var(--c-bar); } ${T} .ss-lg i.c3 { background: var(--c-primary); } ${T} .ss-hexleg i { box-shadow: inset 0 0 0 1.5px var(--ind); }
      /* Selects size to the selected text (min 180px, max 360px); the full option name is in the title tooltip */
      ${T} .ss-fbar select, ${T} .ss-sticky select, ${T} .ss-srow2 select, ${T} .ss-segstrip select { field-sizing: content; width: auto; min-width: 180px; max-width: 360px; text-overflow: ellipsis; }
      ${T} .ss-pill.wide select, ${T} .ss-sticky .ss-cb select, ${T} .ss-sticky .ss-cb:last-of-type select, ${T} .ss-srow2 .ss-cb select { max-width: 360px; }
      ${T} .ss-sticky { flex-wrap: wrap; }
      @media (max-width: 560px) { ${T} .ss-fbar select, ${T} .ss-sticky select, ${T} .ss-srow2 select, ${T} .ss-segstrip select { min-width: 0; max-width: 100%; } }
      /* Tables [.yl-table]: header 12px 600 sub on the card, no fill; 1px line rows; hover soft; selected red-bg; total row ink rule */
      ${T} table { font-size: 13px; }
      ${T} th { background: var(--card); font-size: 12px; font-weight: 600; letter-spacing: 0; text-transform: none; color: var(--mut); padding: 10px 12px; border-bottom: 1px solid var(--line); }
      ${T} td { padding: 12px; border-top: 1px solid var(--line); }
      ${T} thead + tbody tr:first-child td { border-top: 0; }
      ${T} tr.hit:hover td, ${T} .ss-tw tr.hit:hover td:first-child { background: var(--soft); }
      ${T} tr.sel td, ${T} .ss-tw tr.sel td:first-child { background: var(--red-bg); } ${T} tr.sel td.name { color: var(--red-ink); }
      ${T} .ss-tw table th:first-child { background: var(--card); }
      ${T} .ss-celldrill tfoot td, ${T} tr.total td { border-top: 1px solid var(--ink); font-weight: 700; }
      ${T} .ss-def th { background: none; }
      /* Strategic heat cells and the metric detail [.yl-drill]: hover line, selected = accent ring, the detail card has a 3px accent top rule */
      ${T} .ss-hcell { border-radius: 12px; }
      ${T} .ss-hcell:hover, ${T} .ss-kpi.ss-kpick:hover { box-shadow: 0 0 0 1px var(--line-hov); }
      ${T} .ss-hcell.sel, ${T} .ss-kpi.ss-kpick.sel { box-shadow: 0 0 0 2px var(--red); }
      /* Strategic cells (Group 3): white card; wrong way = 1px red border, right way = 1px green border, the change as a chip */
      ${T} .ss-hcell.good, ${T} .ss-hcell.bad { background: var(--card); }
      ${T} .ss-hcell.good { border-color: var(--good); } ${T} .ss-hcell.bad { border-color: var(--bad); }
      ${T} .ss-hcell .hd { margin-top: 1px; }
      ${T} .ss-celldrill { border-color: var(--line); border-top: 3px solid var(--red); }
      ${T} .ss-svg .b-cur.sel { stroke: var(--ink); }
      /* Lines over bars: the same width and round points as the Overview line charts */
      ${T} .ss-svg .l-cur { stroke-width: 2.2; stroke-linecap: round; }
      ${T} .ss-svg .l-cur.alt { stroke: var(--l-alt); }
      ${T} .ss-svg .l-cmp { stroke: var(--l-cmp-ink); }
      ${T} .ss-svg .l-pt { fill: var(--teal); pointer-events: none; } ${T} .ss-svg .l-pt.cmp { fill: var(--l-cmp-ink); } ${T} .ss-svg .l-pt.alt { fill: var(--l-alt); }
      ${T} .ss-lg i.c4 { background: none; height: 0; border-top: 2px dashed var(--l-cmp-ink); vertical-align: 3px; } ${T} .ss-lg i.c5 { background: var(--l-alt); height: 3px; vertical-align: 3px; }
      ${T} .ss-preview code { background: var(--card); border-color: var(--line); border-radius: 6px; }
      /* Empty / loading / error [.yl-empty, .yl-error] */
      ${T} .ss-empty, ${T} .ss-sk { background: var(--soft); border-radius: 12px; color: var(--mut); padding: 28px; }
      ${T} .ss-empty[role="alert"] { background: var(--bad-bg); color: var(--bad); } ${T} .ss-empty[role="alert"] b { color: var(--bad); }
      ${T} .ss-skel { background: var(--soft); border-radius: 12px; }
      ${T} .ss-foot details[open] { background: var(--card); border-radius: var(--radius); box-shadow: var(--shadow); }
      ${T} .ss-foot code { background: var(--soft); }
      /* Ask the data [.yl-chat-*, .yl-msg]: white log with 10px radius; user bubble ink with white text; agent soft; error #FBDADA;
         send button in the accent with white text */
      ${T} .ss-chat-log { background: var(--card); border: 1px solid var(--line); border-radius: 10px; }
      ${T} .ss-chat-bar code { background: var(--card); border-color: var(--line); }
      ${T} .ss-chat-input textarea { border: 1px solid var(--line); border-radius: 10px; }
      ${T} .ss-chat-input button { background: var(--accent-fill); color: var(--accent-on); border-radius: 10px; padding: 0 18px; }
      ${T} .ss-msg > div { border-radius: 12px; padding: 10px 14px; line-height: 1.45; }
      ${T} .ss-msg.user > div { background: var(--ink); color: var(--card); white-space: pre-wrap; }
      ${T} .ss-msg.agent > div { background: var(--soft); }
      ${T} .ss-msg.error > div { background: var(--err-bg); color: var(--err-ink); }
      ${T} .ss-md th, ${T} .ss-md td, ${T} .ss-table-wrap th, ${T} .ss-table-wrap td { border: 0; border-bottom: 1px solid var(--line); padding: 4px 8px; }
      /* Grey text directly on the page background (header subtitle, data-through, section intros, layer intros, footnotes) */
      ${T} .ss-top .ss-brand p, ${T} .ss-top .ss-live, ${T} .ss-vhead p:not(.ss-q), ${T} .ss-layer p,
      ${T} main > .ss-cap, ${T} .ss-grid > .ss-cap, ${T} .ss-foot, ${T} .ss-foot summary { color: var(--page-mut); }
      /* ---- Group 4 ---- */
      /* Chart tooltips: multi-line floating tip, hover / focus targets, the vertical guide on line charts */
      ${T} .ss-tipfloat { white-space: pre-line; }
      ${T} .ss-svg .ss-hit, ${T} .hs .ss-hit { cursor: pointer; outline: none; }
      ${T} .ss-svg .ss-hit:focus-visible { stroke: var(--ink); stroke-width: 1; stroke-dasharray: 2 2; }
      ${T} .ss-tipfloat .ss-chg { padding: 0 7px; font-size: 11.5px; vertical-align: 1px; }
      ${T} .ss-svg [data-tip]:not(.ss-hit):focus-visible { outline: 2px solid var(--ink); outline-offset: 1px; }
      ${T} th .ss-info { margin-left: 4px; vertical-align: middle; width: 18px; height: 18px; line-height: 16px; font-size: 11px; }
      /* Name columns take the remaining width and cut with an ellipsis; the full name is in the floating tip */
      ${T} .ss-tw td.name, ${T} .ss-tile.c6 .ss-tw td.name { max-width: var(--nw, 320px); width: auto; }
      ${T} .ss-tw th.namecol { min-width: 160px; }
      ${T} td.ex { max-width: 220px; overflow: hidden; text-overflow: ellipsis; }
      ${T} .ss-hname .t:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; border-radius: 4px; }
      /* Column resize handle on the right edge of a header */
      ${T} .ss-colrs { position: absolute; top: 0; right: 0; width: 8px; height: 100%; cursor: col-resize; z-index: 2; touch-action: none; }
      ${T} .ss-colrs::after { content: ''; position: absolute; top: 28%; bottom: 28%; right: 3px; width: 1px; background: var(--line); }
      ${T} th:hover .ss-colrs::after, ${T} .ss-colrs:focus-visible::after { background: var(--accent); width: 2px; }
      ${T} .ss-colrs:focus-visible { outline: none; }
      /* Date and Compare pill groups in the sticky bar */
      ${T} .ss-pg .ss-seg { flex-wrap: wrap; }
      ${T} .ss-pg .ss-seg button { padding: 4px 10px; white-space: nowrap; }
      /* Per-tile loading: the last data stays, dimmed, with a spinner, until the new data arrives (John 32) */
      ${T} .ss-upd { position: relative; }
      ${T} .ss-upd::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: color-mix(in srgb, var(--card) 55%, transparent); pointer-events: none; z-index: 4; }
      ${T} .ss-upd::before { content: ''; position: absolute; top: 14px; right: 14px; width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--line); border-top-color: var(--accent); animation: ss-spin .8s linear infinite; z-index: 5; }
      @keyframes ss-spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { ${T} .ss-upd::before, ${T} .ss-kwbusy i { animation-duration: 2.4s; } }
      @media (max-width: 720px) {
        ${T} .ss-shell { padding: 16px 16px 32px; }
        ${T} .ss-brand > div { display: none; }
      }
      @media (max-width: 800px) { ${T} .ss-tabs button { flex: 1; padding: 8px 6px; font-size: 12px; } }
      /* ---- Mapping onto this app's components ---- */
      /* Filter card: Pacing's filter bar (labels above, 13px pill dropdowns, min 180px), kept sticky; rows: dates, filters, taxonomy */
      ${T} .ss-fbar.md-fbar { position: sticky; top: 6px; z-index: 30; flex-direction: column; align-items: stretch; gap: 10px; }
      ${T} .md-daterow, ${T} .md-frow, ${T} .md-taxrow { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; min-width: 0; }
      ${T} .md-daterow { column-gap: 16px; }
      ${T} .md-daterow > .ss-cwin, ${T} .md-daterow > .md-note, ${T} .md-daterow > .ss-dates, ${T} .md-taxrow > .md-note, ${T} .md-taxrow > .ss-link { align-self: flex-end; padding-bottom: 6px; }
      ${T} .ss-pill .l { display: flex; align-items: center; gap: 5px; white-space: nowrap; }
      ${T} .md-pg .ss-seg { flex-wrap: wrap; } ${T} .md-pg .ss-seg button { padding: 4px 10px; white-space: nowrap; }
      ${T} .ss-dd-btn { grid-template-columns: minmax(0, 1fr); }
      ${T} .ss-pill .ss-dd-btn { font-size: 13px; padding: 7px 30px 7px 14px; min-width: 180px; max-width: 360px; }
      ${T} .ss-cb .ss-dd-btn, ${T} .ss-vcs .ss-dd-btn { font-size: 12.5px; padding: 5px 28px 5px 12px; }
      ${T} .ss-pill.on .ss-dd-btn, ${T} .ss-cb.on .ss-dd-btn { background-color: var(--red-bg); border-color: var(--red-line); color: var(--red-ink); }
      ${T} .ss-pill.md-dlm.on .ss-dd-btn { background-color: var(--card); border-color: var(--line); color: var(--ink); } /* the delimiter is a setting, not a filter */
      /* Taxonomy logic: Pacing's .ss-btn pill (no label above, no chevron), bottom-aligned with the dropdowns */
      ${T} .md-taxp { display: flex; align-items: center; gap: 6px; align-self: flex-end; min-height: 36px; }
      ${T} .md-taxb { white-space: nowrap; }
      ${T} .md-taxb[aria-expanded="true"] { border-color: var(--ink); }
      ${T} .md-taxp.on .md-taxb { background: var(--red-bg); border-color: var(--red-line); color: var(--red-ink); }
      ${T} .md-taxrow .ss-pill .ss-dd-btn { min-width: 130px; }
      /* As Pacing: a filter dropdown is as wide as its selected value (min 180px, max 360px), not as its widest option */
      ${T} .ss-pill .ss-dd-btn > .z { display: none; }
      ${T} .ss-pill .ss-dd .ss-dd-btn { grid-template-columns: minmax(0, 1fr); } /* Pacing's button: no 17px native-arrow column in the filter card */
      ${T} .md-notes { display: flex; flex-direction: column; gap: 2px; align-self: flex-end; flex: 1 1 180px; min-width: 0; max-width: 340px; padding-bottom: 2px; }
      ${T} .ss-pill.md-pg { align-items: flex-start; gap: 3px; }
      ${T} .md-notes .md-note { max-width: none; font-size: 11px; line-height: 1.3; }
      /* ---- Compact sticky filter bar (pattern; JS in fbCheck / fbHold). Full card at the top of the page; once scrolled
         past it, one row: date range and Compare pills, then the dropdowns; labels, notes, the date line and the
         taxonomy row hidden. Every name stays in the tooltip and aria-label of its button. ---- */
      ${T} .md-fbar.compact { flex-direction: row; flex-wrap: wrap; align-items: center; gap: 6px; padding: 8px 12px; }
      ${T} .md-fbar.compact .md-daterow, ${T} .md-fbar.compact .md-frow { display: contents; }
      ${T} .md-fbar.compact .ss-pill > .l, ${T} .md-fbar.compact .md-notes, ${T} .md-fbar.compact .ss-cwin, ${T} .md-fbar.compact .md-taxrow { display: none; }
      ${T} .md-fbar.compact .ss-pill { gap: 0; }
      ${T} .md-fbar.compact .ss-pill, ${T} .md-fbar.compact .ss-dates { animation: md-fbin .18s ease; }
      @keyframes md-fbin { from { opacity: .35; } to { opacity: 1; } }
      @media (prefers-reduced-motion: reduce) { ${T} .md-fbar.compact .ss-pill, ${T} .md-fbar.compact .ss-dates { animation: none; } }
      ${T} .md-fbar.compact .md-pg .ss-seg { padding: 2px; gap: 1px; flex-wrap: nowrap; }
      ${T} .md-fbar.compact .md-pg .ss-seg button { padding: 4px 6px; font-size: 11px; }
      ${T} .md-fbar.compact .md-pg + .md-pg { margin-right: 6px; }
      ${T} .md-fbar.compact .ss-pill .ss-dd-btn { min-width: 0; max-width: 120px; font-size: 12px; padding: 5px 24px 5px 10px; }
      @media (max-width: 1400px) { ${T} .md-fbar.compact .ss-pill .ss-dd-btn { max-width: 170px; } } /* two rows here anyway: room for full values */
      ${T} .md-fbar.compact .md-taxp { min-height: 0; } ${T} .md-fbar.compact .md-taxp > .ss-info { display: none; } ${T} .md-fbar.compact .md-taxb { font-size: 12px; padding: 5px 12px; } /* goes back up to the full card and opens the row */
      ${T} .md-fbar.compact .ss-pill .ss-dd-btn::after { right: 10px; }
      ${T} .md-fbar.compact .ss-pill.md-named .ss-dd-btn { color: var(--mut); font-weight: 500; }
      ${T} .md-fbar.compact .ss-dates input { font-size: 12px; padding: 4px 8px; }
      /* ---- Conversion picker (portable; see CONVERSION PICKER). The closed button reuses the filter dropdown look. ---- */
      ${T} .cp { position: relative; }
      ${T} .cp-btn { text-align: left; }
      ${T} .cp-pop { position: absolute; top: calc(100% + 6px); left: 0; z-index: 85; width: min(460px, calc(100vw - 32px)); display: flex; flex-direction: column; gap: 8px; padding: 12px; background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 14px; box-shadow: var(--shadow-pop); text-transform: none; letter-spacing: normal; font-weight: 400; font-size: 13px; }
      ${T} .cp-pop.r { left: auto; right: 0; }
      ${T} .cp-q { font: inherit; font-size: 13px; color: var(--ink); background: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 7px 12px; width: 100%; box-sizing: border-box; }
      ${T} .cp-list { list-style: none; margin: 0; padding: 0; max-height: 340px; overflow: auto; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
      ${T} .cp-list li label { display: flex; align-items: center; gap: 8px; padding: 5px 4px; cursor: pointer; border-radius: 6px; }
      ${T} .cp-list li label:hover { background: var(--soft); }
      ${T} .cp-list li label span { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      ${T} .cp-list input { accent-color: var(--ink); flex: 0 0 auto; margin: 0; }
      ${T} .cp-h { position: sticky; top: 0; z-index: 1; background: var(--card); padding: 8px 4px 4px; font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); }
      ${T} .cp-h small { margin-left: 8px; font-size: 11px; font-weight: 500; letter-spacing: 0; text-transform: none; }
      ${T} .cp-n { font-style: normal; font-size: 12px; color: var(--mut); font-variant-numeric: tabular-nums; }
      ${T} .cp-zero label, ${T} .cp-n.z { color: var(--faint); }
      ${T} .cp-tag { font-size: 10.5px; color: var(--mut); }
      ${T} .cp-none { padding: 8px 4px; color: var(--mut); }
      ${T} .cp-foot { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--mut); flex-wrap: wrap; }
      ${T} .cp-sp { flex: 1 1 0; }
      ${T} .cp-foot .ss-link { margin: 0; }
      ${T} .cp-foot .ss-link:disabled { opacity: .45; cursor: not-allowed; text-decoration: none; }
      /* "Data through": Pacing's plain text with a dot; still the button that opens the data status panel */
      ${T} .md-stat { margin-left: auto; position: relative; display: inline-flex; }
      ${T} .md-statb { margin-left: 0; font: inherit; font-size: 13px; cursor: pointer; } ${T} .md-statb:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
      ${T} .md-statb i { background: var(--mut); } ${T} .md-statb i.ok { background: var(--fresh); } ${T} .md-statb i.warn { background: var(--stale); }
      /* (i) next to a button (+ Add metrics) */
      ${T} .md-add { display: inline-flex; align-items: center; gap: 6px; }
      /* Data status pill and panel. Dot: green = every publisher OK (or low last day only), amber = a publisher behind or missing. */
      ${T} .md-statp { position: absolute; right: 0; top: calc(100% + 8px); z-index: 80; width: min(860px, calc(100vw - 32px)); max-height: min(70vh, 560px); overflow: auto; background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 14px; box-shadow: var(--shadow-pop); padding: 14px 16px; font-size: 12.5px; }
      ${T} .md-statp h4 { margin: 0 0 4px; font-size: 14px; } ${T} .md-statp p { margin: 6px 0; line-height: 1.45; color: var(--ink2); }
      ${T} .md-statt { overflow-x: auto; } ${T} .md-statt table { width: 100%; border-collapse: collapse; } ${T} .md-statt th { position: static; font-size: 10.5px; white-space: normal; vertical-align: bottom; line-height: 1.3; }
      ${T} .md-statt td, ${T} .md-statt th { padding: 6px 8px; }
      ${T} .md-st { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
      ${T} .md-st.ok { background: var(--good-bg); color: var(--good); } ${T} .md-st.info { background: var(--neu-bg); color: var(--neu); } ${T} .md-st.warn { background: var(--warn-bg); color: var(--amber); }
      ${T} .md-statn { font-size: 12px; }
      /* Pacing dashboard look (colours only; layout and sizes stay this app's): the soft page gradient, the selected tab and
         pill as a light orange pill with dark orange text, current-period bars in the light orange bar colour. */
      ${T} { background: var(--page-bg); background-attachment: fixed; }
      ${T} .ss-tabs button[aria-selected="true"], ${T} .ss-tabs button[aria-selected="true"]:hover { background: var(--pill-on-bg); color: var(--pill-on-ink); box-shadow: inset 0 0 0 1px var(--pill-on-line); }
      ${T} .ss-seg button[aria-pressed="true"], ${T} .ss-seg button[aria-pressed="true"]:hover:not(:disabled) { background: var(--pill-on-bg); color: var(--pill-on-ink); box-shadow: inset 0 0 0 1px var(--pill-on-line); }
      ${T} .ss-lg i.c1, ${T} .md-bars b { background: var(--c-bar); }
      /* Neutral and stable badges in the Pacing grey (--neu), never the orange accent: spend, impressions and clicks stay neutral. */
      ${T} .ss-sig.neutral, ${T} .ss-sig.stable { background: var(--neu-bg); color: var(--neu); }
      /* Campaign names in tables: up to 2 lines, then an ellipsis; the full name in the title of the cell and of the text. */
      ${T} td.name { white-space: normal; text-overflow: clip; }
      ${T} .md-nm { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; overflow-wrap: break-word; word-break: normal; line-height: 1.3; white-space: normal; }
      ${T} .md-nm2, ${T} .md-nm2 .ag-cell-value, ${T} .md-nm2 .ag-cell-wrapper { line-height: 1.3 !important; }
      ${T} .md-nm2 .ag-cell-value { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: break-word; word-break: normal; white-space: normal; padding: 6px 0; }
      /* Ranking: media channel with the campaign type below, smaller and muted. */
      ${T} .md-rank .md-bars { width: 60px; } ${T} .md-h2 { display: inline-block; line-height: 1.25; white-space: nowrap; }
      ${T} td.md-mct { white-space: nowrap; line-height: 1.3; } ${T} .md-mcts { display: block; font-size: 11px; color: var(--mut); }
      /* Previous period: one grey everywhere (bars, lines, legend swatches), as the ranking's previous bar. */
      ${T} .ss-svg .b-cmp { fill: var(--mut); fill-opacity: .45; }
      ${T} .ss-svg .l-cmp { stroke: var(--mut); stroke-opacity: .7; }
      ${T} .ss-lg i.c2 { background: var(--mut); opacity: .45; } ${T} .ss-lg i.c4 { background: var(--mut); opacity: .7; }
      /* Dropdown of the Pacing dashboard (Reporting Suite Stokke): white pill, chevron, white list, selected option in the accent colour with a check.
         The widths and paddings come from the select rules above; the button is as wide as its widest option plus the 17px a native select keeps for its arrow, so every control keeps its width. */
      ${T} .ss-dd { position: relative; display: inline-block; min-width: 0; max-width: 100%; vertical-align: middle; }
      ${T} .ss-dd-btn { display: inline-grid; grid-template-columns: minmax(0, 1fr) 17px; align-items: center; text-align: left; cursor: pointer; position: relative; line-height: 1.35; font-weight: 600; background: var(--card); border-color: var(--line); border-radius: 999px !important; transition: border-color .15s; box-sizing: border-box; }
      ${T} .ss-dd-btn > span { grid-area: 1 / 1 / 2 / 2; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      ${T} .ss-dd-btn > .z { visibility: hidden; height: 0; }
      ${T} .ss-dd-btn::after { content: ''; position: absolute; right: 12px; top: 50%; width: 6px; height: 6px; margin-top: -5px; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor; transform: rotate(45deg); opacity: .7; }
      ${T} .ss-dd-btn:hover:not(:disabled) { border-color: var(--rule); }
      ${T} .ss-dd.open .ss-dd-btn { border-color: var(--ink); }
      ${T} .ss-dd-pop { display: none; position: fixed; z-index: 90; width: max-content; max-width: min(380px, calc(100vw - 32px)); max-height: 320px; overflow: auto; overscroll-behavior: contain; margin: 0; padding: 6px; list-style: none; background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 14px; box-shadow: var(--shadow-pop); font-size: 13px; font-weight: 400; letter-spacing: normal; text-transform: none; text-align: left; white-space: normal; outline: none; box-sizing: border-box; }
      ${T} .ss-dd.open .ss-dd-pop { display: block; }
      ${T} .ss-dd-pop li { position: relative; padding: 7px 30px 7px 10px; border-radius: 8px; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.35; }
      ${T} .ss-dd-pop li.act { background: var(--hov); }
      ${T} .ss-dd-pop li[aria-selected="true"] { color: var(--accent); font-weight: 600; }
      ${T} .ss-dd-pop li[aria-selected="true"]::after { content: ''; position: absolute; right: 12px; top: 50%; width: 4px; height: 8px; margin-top: -6px; border-right: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: rotate(45deg); }
      ${T} .ss-dd-pop li[aria-disabled="true"] { color: var(--mut); opacity: .6; cursor: not-allowed; }
      ${T} .md-dlnote { font-size: 12px; color: var(--mut); }
      ${T} .md-dlnote code { padding: 0 4px; border: 1px solid var(--line); border-radius: 4px; }
      ${T} .md-ptab th .ss-sortb, ${T} .md-rank tfoot td { white-space: nowrap; }
      ${T} tfoot tr.md-tot td { font-weight: 700; border-top: 1px solid var(--ink); }
      ${T} .md-ptab td.dchg { white-space: nowrap; }
      ${T} .md-pg { display: flex; align-items: center; gap: 6px; }
      ${T} .md-shot { display: flex; flex-direction: column; gap: 12px; }
      ${T} .md-shot > .ss-sect { margin-bottom: -2px; }
      /* Scorecards: the platform group and the conversion group share one row while both fit (the default 4 + 3 cards on a desktop
         width); each group grows with its card count, and a group wraps to its own line when it no longer fits. */
      ${T} .md-kwrap { display: flex; flex-wrap: wrap; gap: 14px; align-items: stretch; }
      ${T} .md-kgrp { --n: 4; flex: var(--n) 1 calc(var(--n) * 150px + (var(--n) - 1) * 12px + 22px); min-width: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; padding: 11px 0; position: relative; }
      ${T} .md-kgrp.md-conv { padding: 11px 10px 10px; border: 1px solid var(--line); border-radius: 16px; }
      ${T} .md-kgrp .ss-kdl { column-gap: 8px; }
      ${T} .md-kgrp .ss-kdl dd { white-space: nowrap; }
      ${T} .md-kgrp .ss-kdl dd .ss-chg { padding: 1px 6px; } /* 2px less per side than Pacing's chip, so 4 + 3 cards stay in one row at 1366 */
      /* Conversion blocks (item 8): Conversion 1 next to the platform group; Conversion 2 on a second row under it */
      ${T} .md-kcol { flex: 3 1 calc(3 * 150px + 2 * 12px + 22px); min-width: 0; display: flex; flex-direction: column; gap: 22px; }
      ${T} .md-kcol > .md-kgrp { flex: none; }
      ${T} .md-kwrap.md-has2 > .md-plat { align-self: flex-start; }
      ${T} .md-glab { position: absolute; top: -9px; left: 12px; padding: 0 8px; border-radius: 999px; background: var(--soft); font-size: 11px; line-height: 18px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; color: var(--faint); }
      @media (max-width: 560px) { ${T} .md-kgrp { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      ${T} .md-add { position: relative; }
      ${T} .md-addb { font: inherit; font-size: 13px; font-weight: 600; color: var(--ink); background: var(--card); border: 1px dashed var(--line-hov); border-radius: 999px; padding: 5px 14px; cursor: pointer; }
      ${T} .md-addb:hover, ${T} .md-addb[aria-expanded="true"] { border-color: var(--ink); border-style: solid; }
      ${T} .md-addp { position: absolute; z-index: 60; top: calc(100% + 6px); left: 0; width: 250px; padding: 8px; border-radius: 14px; background: var(--card); border: 1px solid var(--line); box-shadow: var(--shadow-pop); }
      ${T} .md-addh { margin: 2px 6px 6px; font-size: 12px; color: var(--ink2); font-weight: 600; }
      ${T} .md-addi { display: flex; gap: 9px; align-items: flex-start; padding: 6px; border-radius: 9px; font-size: 13px; color: var(--ink); cursor: pointer; }
      ${T} .md-addi:hover:not(.dis) { background: var(--soft); }
      ${T} .md-addi.dis { opacity: .55; cursor: not-allowed; }
      ${T} .md-addi input { margin: 2px 0 0; accent-color: var(--accent-fill); }
      ${T} .md-addi span { display: flex; flex-direction: column; }
      ${T} .md-addi small { font-size: 11px; color: var(--mut); }
      ${T} .md-addf { margin: 6px 6px 2px; font-size: 11px; line-height: 1.4; color: var(--mut); }
      ${T} .md-na .ss-kv { color: var(--mut); }
      ${T} .md-nanote { margin: 8px 0 0; font-size: 12px; line-height: 1.4; color: var(--mut); }
      ${T} .md-psnap { max-height: none; }
      ${T} .md-psnap td { padding: 6px 10px; font-variant-numeric: tabular-nums; }
      ${T} .md-psnap td.md-per { font-weight: 600; }
      ${T} .md-psnap td.md-dt, ${T} .md-psnap td.na { color: var(--mut); }
      ${T} .md-psnap tr.md-grp td { background: var(--bg); font-weight: 700; font-size: 12px; padding-top: 9px; }
      ${T} .md-note { font-size: 11px; color: var(--mut); max-width: 230px; line-height: 1.25; }
      ${T} .md-stack { display: flex; flex-direction: column; gap: 16px; }
      /* Table-card controls (Rows by + period toggle): a row under the title, above the table, filter-card size (Pacing .ss-pill) */
      ${T} .md-tlead { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px 14px; margin: 0 0 4px; }
      ${T} .md-tlead .md-gran { display: flex; align-items: center; min-height: 36px; }
      ${T} .md-tlead .md-dlnote { align-self: center; margin-top: 18px; }
      ${T} .md-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 0 0 14px; }
      ${T} .md-row2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 3fr); gap: 14px; align-items: stretch; }
      @media (max-width: 1000px) { ${T} .md-row2 { grid-template-columns: minmax(0, 1fr); } }
      ${T} .md-paceb { display: flex; flex-direction: column; gap: 6px; padding: 8px 0; }
      ${T} .md-plab { font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); }
      ${T} .md-big { font-size: 30px; font-weight: 750; letter-spacing: -.02em; color: var(--ink); }
      ${T} .md-pacet { border-collapse: collapse; width: 100%; margin: 4px 0 6px; font-size: 13px; }
      ${T} .md-pacet th, ${T} .md-pacet td { position: static; background: transparent; padding: 6px 0; border-top: 1px solid var(--rule); font-size: 12.5px; letter-spacing: 0; text-transform: none; white-space: nowrap; }
      ${T} .md-pacet th { text-align: left; font-weight: 600; color: var(--ink2); }
      ${T} .md-pacet td { text-align: right; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; }
      ${T} .md-psub { display: block; font-size: 11px; font-weight: 500; color: var(--mut); }
      ${T} .md-target { align-self: flex-start; font-size: 12px; font-weight: 600; color: var(--ink2); background: var(--stone-tint); border: 1px dashed var(--line); border-radius: 99px; padding: 3px 10px; }
      ${T} .md-vs { font-size: 11.5px; color: var(--mut); margin-top: 2px; }
      ${T} .md-inc, ${T} td.md-inc { color: var(--amber); font-weight: 600; }
      ${T} td.md-inc { text-align: left; }
      ${T} .ss-tw.md-ptab, ${T} .ss-tw.md-rank { max-height: none; }
      ${T} tr.md-tot td { font-weight: 700; border-top: 1px solid var(--ink); }
      ${T} tr.md-ly td { color: var(--ink2); font-style: italic; }
      ${T} tr.md-cmp td { background: var(--bg); font-weight: 600; }
      ${T} tr.md-cmp td.good { color: var(--good); } ${T} tr.md-cmp td.bad { color: var(--bad); }
      ${T} tr.md-idx td.good { background: var(--green-tint); } ${T} tr.md-idx td.bad { background: var(--rose-tint); }
      ${T} tr.md-focus td { background: var(--navy-tint) !important; }
      ${T} .md-bars { display: inline-flex; flex-direction: column; gap: 2px; width: 90px; margin-right: 8px; vertical-align: middle; }
      ${T} .md-bars b, ${T} .md-bars i { display: block; height: 6px; border-radius: 3px; min-width: 1px; }
      ${T} .md-bars b { background: var(--ind); } ${T} .md-bars i { background: var(--mut); opacity: .45; } ${T} .md-bars s { display: block; height: 6px; }
      ${T} .md-cp { display: inline-block; min-width: 12.5em; text-align: right; white-space: nowrap; margin-right: 8px; vertical-align: middle; } ${T} .ss-lg i.md-prevsw { background: var(--mut); opacity: .45; }
      ${T} .ss-tw.md-rank td.selm { white-space: nowrap; text-align: left; }
      /* Ranking only: 9px side padding (Pacing's table cells use 12px), so all columns fit without horizontal scroll at 1366 */
      ${T} .ss-tw.md-rank th, ${T} .ss-tw.md-rank td { padding-left: 9px; padding-right: 9px; }
      ${T} .ss-svg .md-hit { cursor: pointer; } ${T} .ss-svg .md-hit:hover { opacity: .75; }
      ${T} .ss-svg [data-i]:focus-visible { outline: 2px solid var(--ink); outline-offset: 1px; }
      ${T} .ss-kpi.md-drill { cursor: pointer; } ${T} .ss-kpi.md-drill:hover { box-shadow: 0 0 0 1px var(--line-hov), var(--shadow); } ${T} .ss-kpi.md-drill:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
      ${T} .ss-kpi .ss-kdl dd.md-inc { color: var(--amber); }
      ${T} .ss-kpi.md-drill { padding-bottom: 12px; }
      ${T} .ss-svg .l-cmp { stroke: var(--mut); stroke-opacity: .7; stroke-width: 2.1; stroke-dasharray: 6 4; } /* previous period: grey, as everywhere */
      ${T} .ss-lg i.c4 { background: var(--mut); opacity: .7; }
      ${T} .ss-svg .pt:hover { r: 6; }
      ${T} .ss-lg .md-lgi { border: 0; background: none; font: inherit; color: inherit; padding: 2px 6px; margin: -2px -6px; border-radius: 6px; cursor: pointer; text-align: left; }
      ${T} .ss-lg .md-lgi:hover { background: var(--soft); } ${T} .ss-lg .md-lgi:focus-visible { outline: 2px solid var(--ink); outline-offset: 1px; }
      ${T} .ss-lg .md-lgi.off { opacity: .45; text-decoration: line-through; } ${T} .ss-lg .md-lgi.off i { filter: grayscale(1); }
      ${T} .ss-kpi.ss-kpick { cursor: pointer; } ${T} .ss-kpi.ss-kpick:hover { box-shadow: 0 0 0 1px var(--line-hov); } ${T} .ss-kpi.ss-kpick.sel { box-shadow: 0 0 0 2px var(--red); }
      ${T} .ss-kpi.ss-kpick:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
      ${T} .ss-celldrill .ss-sub { display: block; font-size: 11px; font-weight: 400; color: var(--mut); overflow: hidden; text-overflow: ellipsis; }
      ${T} .ss-svg .hb-cur { fill: var(--c-primary); } ${T} .ss-svg .hbl { font-size: 12px; fill: var(--ink2); }
      ${T} .ss-tw td.md-inc { color: var(--amber); }
      ${T} th.md-act, ${T} td.md-act { width: 34px; padding-left: 2px; padding-right: 6px; text-align: center; }
      ${loaderCss(T)}
    </style>`;
  }

  // ===== ASK THE DATA — ported from reporting-suite-checkr (methods) =====
  // The tab an answer links to (rule documented at SRC_DEEP_FIELDS). `fields` are the field names of the agent's query.
  sourceTab(question, fields) {
    const base = fields.map(n => String(n).toLowerCase().split('.').pop());
    if (base.some(n => SRC_DEEP_FIELDS.includes(n))) return 'deep';
    if (base.some(n => SRC_PERIOD_FIELDS.includes(n))) return 'period';
    if (base.some(n => SRC_STRAT_FIELDS.includes(n))) return 'strategic';
    const hit = SRC_TEXT.find(([, re]) => re.test(String(question || '')));
    return hit ? hit[0] : 'overview';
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
    const w = winOf(a, this.meta);
    const P = strPresets(this.meta.dataEnd);
    const parts = [TAB_LABELS[tab], a.range === 'custom' ? `${lab(w.s)}–${labY(w.e)}` : (P[a.range] || {}).label || a.range];
    const chips = this.filterChips(a);
    chips.forEach(([, v]) => parts.push(v));
    parts.push(convWord(this.convSel(1, a)));
    if (this.convSel(2, a).length) parts.push(`Conv 2 ${convWord(this.convSel(2, a))}`);
    return { tab, applied: a, text: `See it in ${parts.join(' · ')}`, url: ASK_HREF };
  }

  // The link's target from the agent's MAIN query (see "Answer scope"): tab, filter bar, grain, campaign focus, and the
  // label of what is applied. Whatever the query used that this app cannot show is listed as not applied. Null when the
  // response has no query or cannot be read: the link then keeps the selection the question was asked with.
  answerScope(question, msgs, asked, charts) {
    try {
      const qs = asQueries(msgs);
      const q = asMain(qs, charts);
      if (!q) return null;
      const a = asked.applied;
      const meta = this.meta;
      const ap = structuredClone(a);
      const vc = {};
      const skipped = [];
      const notes = [];
      let focus = null;
      const today = asToday();
      // Period: the query's window (rows win over the filter), as a preset when it is one, else a custom range.
      const { w, grain, dv } = asQueryWindow(q, today);
      if (w) {
        const s = Math.max(w[0], meta.dataMin);
        const e = Math.min(w[1], meta.dataEnd);
        if (s <= e) {
          const P = strPresets(meta.dataEnd);
          const k = Object.keys(P).find(x => Math.max(P[x].s, meta.dataMin) === s && P[x].e === e);
          Object.assign(ap, k ? { range: k, cs: null, ce: null } : { range: 'custom', cs: s, ce: e });
          // Comparison: another query of the answer on the window right before, or one year before.
          const ws = qs.filter(x => x !== q).map(x => asQueryWindow(x, today).w).filter(Boolean);
          if (ws.some(x => x[1] === s - AS_DAY)) ap.compare = 'prev';
          else if (ws.some(x => Math.abs(x[0] - (s - 364 * AS_DAY)) <= AS_DAY || new Date(x[0]).getUTCFullYear() === new Date(s).getUTCFullYear() - 1 && Math.abs(x[0] + 365 * AS_DAY - s) <= AS_DAY)) ap.compare = 'yoy';
        } else skipped.push('period (outside the data)');
      } else if (dv != null) skipped.push(`period "${dv}"`);
      // Conversion 1: the listed types the query's exact pairs belong to (the pairs must lie within the available types).
      const cv = asConv(q, this.opts.actKeys);
      if (cv.keys) {
        const m = convTypesOfKeys(cv.keys, this.opts.types);
        if (m && m.types.length) {
          const sel = convSelOf(m.types, this.opts.types, []);
          if (!m.exact) skipped.push(`the publisher limit of the answer's conversion (the dashboard counts ${m.types.join(' + ')} on every publisher that reports ${m.types.length === 1 ? 'it' : 'them'})`);
          const c2 = this.convSel(2, a);
          if (c2.length && cpSame(sel, c2) && !cpSame(sel, this.convSel(1, a))) { ap.c1 = sel; ap.c2 = null; } else ap.c1 = sel;
        } else skipped.push(`conversion actions not in the dashboard's conversion types: ${cv.keys.join(', ')}`);
      } else if (cv.all) skipped.push('all conversions (not a conversion option here)');
      else if (cv.bad) skipped.push(cv.bad);
      // Filter bar: the query's value, or none when the query does not filter that field (its numbers include everything).
      [['mc', 'media_channel', this.opts.mcs, 'Channel'], ['pub', 'publisher', this.opts.pubs, 'Publisher'], ['ctype', 'channel', this.opts.ctypes, 'Campaign type'],
        ['dev', 'device_group', this.opts.devs, 'Device']].forEach(([k, base, list, l]) => {
        const o = asOne(q, base);
        if (o.v != null && (list || []).includes(o.v)) ap[k] = o.v;
        else { ap[k] = ''; if (o.v != null || o.bad) skipped.push(`${l} "${o.v ?? o.bad}"`); }
      });
      // Campaign: the campaign-name filters of the question when the query used exactly their campaigns; one campaign
      // becomes the Campaign Deep Dive focus; anything else is listed.
      const cq = asFilter(q, 'campaign');
      if (cq == null || cq === '') ap.pos = {};
      else {
        const l = asList(cq);
        const tc = this.taxCamps(a);
        if (l && tc && asSameSet(l, tc)) ap.pos = a.pos;
        else {
          ap.pos = {};
          if (l && l.length === 1 && this.opts.camps.includes(l[0])) focus = l[0];
          else skipped.push(l && l.length > 1 ? `${l.length} campaigns` : `campaign "${cq}"`);
        }
      }
      const done = new Set(['granularity', 'date_date', 'conversion_key_filter', 'conversion_key', 'conversion_type_filter', 'conversion_type', 'media_channel', 'publisher', 'channel', 'device_group', 'campaign', 'client']);
      Object.keys(q.filters).map(asBase).filter(b => !done.has(b)).forEach(b => skipped.push(`${b.replace(/_/g, ' ')} filter`));
      // Tab (same rules as before, on the main query) and its grain.
      const tab = focus ? 'deep' : this.sourceTab(question, q.fields);
      if (grain && tab === 'period') {
        if (grain === 'Quarter') { vc.gran = 'Month'; skipped.push('quarterly grain'); } else vc.gran = grain;
      } else if (grain && tab === 'deep') {
        if (['Day', 'Week'].includes(grain)) vc.ddGrain = grain; else skipped.push(`${grain.toLowerCase()} grain`);
      }
      // What Performance by period shows for that grain: its periods end on the last day of the range.
      const win = winOf(ap, meta);
      if (tab === 'period' && vc.gran) {
        const e = win.e;
        const [y, m] = ymd(e);
        const shown = vc.gran === 'Week' ? [lastSun(e) - 55 * DAY, lastSun(e)] : vc.gran === 'Day' ? [Date.UTC(y, m, 1), e] : [Date.UTC(y, 0, 1), e];
        if (shown[0] !== win.s || shown[1] !== win.e) notes.push(`this tab shows ${vc.gran === 'Week' ? 'the 8 complete weeks' : vc.gran === 'Day' ? 'the days of the month' : 'the months of the year'} to ${labY(shown[1])}`);
      }
      const P = strPresets(meta.dataEnd);
      const period = ap.range === 'custom' ? `${lab(win.s)}–${labY(win.e)}` : (P[ap.range] || {}).label || ap.range;
      const parts = [TAB_LABELS[tab], period];
      if (tab === 'period' && vc.gran) parts.push(AS_GRAIN_WORD[vc.gran]);
      if (tab === 'deep' && vc.ddGrain && vc.ddGrain !== 'Day') parts.push(AS_GRAIN_WORD[vc.ddGrain]);
      this.filterChips(ap).forEach(([, v]) => parts.push(v));
      if (focus) parts.push(focus);
      parts.push(convWord(this.convSel(1, ap)));
      if (this.convSel(2, ap).length) parts.push(`Conv 2 ${convWord(this.convSel(2, ap))}`);
      const title = [`Applies: ${parts.slice(1).join(' · ')}${ap.compare !== 'none' ? ` (vs ${ap.compare === 'yoy' ? 'last year' : 'previous period'})` : ''}.`,
        ...(notes.length ? [`Note: ${notes.join('; ')}.`] : []), ...(skipped.length ? [`Not applied: ${skipped.join('; ')}.`] : [])].join(' ');
      return { tab, applied: ap, vc, focus, scoped: true, text: `See it in ${parts.join(' · ')}${skipped.length ? ' (partly)' : ''}`, title, url: ASK_HREF,
        main: { name: q.name, fields: q.fields, filters: q.filters, sorts: q.sorts } };
    } catch (e) {
      return null;
    }
  }

  // Chart words of an answer (see asRelabel): the word of the conversion the link applies, and CPA.
  chartWords(msgs, applied) { return asChartWords(asQueries(msgs), convWord(this.convSel(1, applied))); }

  // Same window: switch tab and apply the answer's scope (or the selection the question was asked with).
  async openSource(src) {
    if (!src) return;
    const next = structuredClone(src.applied);
    next.end = winOf(next, this.meta).e;
    const same = JSON.stringify(next) === JSON.stringify(this.applied);
    this.menu = null; this.cp = null;
    if (src.scoped) this.vc = { ...this.vc, ...(src.vc || {}), focus: null };
    if (same) this.setTab(src.tab);
    else {
      this.tab = src.tab;
      this.applied = next;
      await this.refresh();
    }
    if (src.focus) {
      const r = ((this.d.camps && this.d.camps.rows) || []).filter(x => x.name === src.focus).sort((x, y) => ((y.m && y.m.spend) || 0) - ((x.m && x.m.spend) || 0))[0];
      if (r) this.setFocus({ key: r.key, name: r.name, mc: r.mc, ctype: r.ctype });
    }
    try { window.scrollTo({ top: 0 }); } catch (e) { /* no window scroll */ }
  }

  // The selection in the filter bar, sent as a preamble so the agent answers for the same slice.
  chatContext() {
    const a = this.applied;
    const w = this.win;
    const P = strPresets(this.meta.dataEnd);
    const parts = [];
    parts.push(`period = ${a.range === 'custom' ? 'Custom range' : (P[a.range] || {}).label || a.range} (${iso(w.s)} to ${iso(w.e)}; Looker filter date_date = ${range(w.s, w.e)}, end date excluded)`);
    if (w.cmp) parts.push(`compare with ${a.compare === 'yoy' ? 'same period last year' : 'previous period'} (${iso(w.cmp[0])} to ${iso(w.cmp[1])}; Looker filter date_date = ${range(w.cmp[0], w.cmp[1])})`);
    if (a.mc) parts.push(`media channel = ${a.mc}`);
    if (a.pub) parts.push(`publisher = ${a.pub}`);
    if (a.ctype) parts.push(`campaign type = ${a.ctype}`);
    if (a.dev) parts.push(`device = ${a.dev}`);
    const tc = this.taxCamps(a);
    if (tc) parts.push(`campaign = ${tc.length ? this.campNames(tc, '; ') : 'none (no campaign matches the campaign name filters)'} (campaign name filters: ${this.taxActive(a).map(([p, v]) => `position ${p} = ${v}`).join(', ')}, name split on "${a.dl}")`);
    // The conversion as an explicit filter instruction, so the agent counts exactly what the app counts.
    const conv = (n) => {
      const keys = this.convKeys(n);
      const l = this.convSel(n).join(' + ');
      if (!keys.length) return `${l}: no matching conversion action in the data, so its conversions are 0`;
      return `${l}: filter conversion_key_filter = ${keys.map(convEsc).join(',')} (exact Publisher / Conversion Type pairs of these conversion types; never filter it by conversion type name) and use the _filtered measures (total_conversions_filtered, cpa_filtered, conversion_rate_filtered); spend stays unfiltered`;
    };
    parts.push(`conversion = ${conv(1)}`);
    if (this.c2On) parts.push(`second conversion (Conversion 2, only when I ask about it; run it as a separate query) = ${conv(2)}`);
    // Every other conversion option that has pairs for this client, with its exact pairs: a question that names one is
    // filtered by exactly those pairs (and its answer maps back onto the picker).
    const sel = [...this.convSel(1), ...this.convSel(2)];
    const others = this.opts.types.filter(t => !sel.includes(t.v));
    if (others.length) parts.push(`other conversion types in this dashboard (when my question names one, filter conversion_key_filter = exactly its pairs) = ${others.map(t => `${t.v}: ${t.keys.map(convEsc).join(',')}`).join(' | ')}`);
    return `[App context: ${parts.join('; ')}. Use this unless my question names something else.]`;
  }

  // Campaign names for the chat: at most 20, then "and N more".
  campNames(c, sep) {
    return c.length > 20 ? `${c.slice(0, 20).join(sep)}${sep}and ${c.length - 20} more` : c.join(sep);
  }

  // Plain-language version of chatContext() for the page; the raw text is still what the agent receives.
  chatSummary() {
    const a = this.applied;
    const w = this.win;
    const P = strPresets(this.meta.dataEnd);
    const period = a.range === 'custom' ? 'Custom range' : (P[a.range] || {}).label || a.range;
    const parts = [`${period} (${lab(w.s)}–${lab(w.e)})${w.cmp ? ` vs ${this.cmpShort()}` : ''}`];
    this.filterChips(a).forEach(([k, v]) => parts.push(`${k}: ${v}`));
    parts.push(`Conversion 1: ${this.convLabel(1)}`);
    if (this.c2On) parts.push(`Conversion 2: ${this.convLabel(2)}`);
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

  async ask(text) {
    const question = String(text || '').trim();
    const hooks = this.constructor.askHooks;
    if (!question || this.chatBusy || !hooks) return;
    this.draft = '';
    // The selection the question is asked with (the agent gets it in chatContext); its answer links to the same one.
    const asked = { applied: structuredClone(this.applied) };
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
      const denied = /not found|forbidden|permission|40[34]/i.test(msg);
      this.chat = [...this.chat, { role: 'error', text: denied ? `You don't have access to the Ask the data agent yet. Ask the dashboard owner to share it with you. (${msg})` : `Could not get an answer: ${msg}` }];
    } finally {
      this.chatBusy = false;
      this.updateComplete.then(() => {
        const log = this.querySelector('.ss-chat-log');
        if (log) log.scrollTop = 0;
      });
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
              <div>Ask anything about ${BRAND.clientName}’s cross-channel performance (${PUBLISHERS_TEXT}). For example:</div>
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
                ${m.src ? html`<a class="ss-link ss-srclink" href=${m.src.url} title=${m.src.title || "Opens that tab here with the same filters; copy the link to share it"}
                  @click=${(e) => { e.preventDefault(); this.openSource(m.src); }}>${m.src.text} →</a>` : nothing}
              </div></div>`)}
        </div>
        <p class="ss-cap">Answers come from Gemini in Looker and can be wrong: check key numbers against the Overview tab.</p>
      </div>`;
  }

  // ===== end ASK THE DATA (methods) =====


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

  // The loader shows on a data tab while a loader of that tab, started by a run that shows it (first load, a filter or focus
  // change, the first visit to Strategic), has not finished. Never on Ask the data.
  ldShow() {
    const n = LD_NEEDS[this.tab];
    return !!n && n.some(k => this.ldPend.has(k));
  }

  render() {
    this.setAttribute('data-theme', this.dark ? 'dark' : 'light');
    if (this.isDark !== this.dark) this.isDark = this.dark;
    if (this.boot === 'loading') return html`${this.styles()}${this.extraStyles()}<div class="ss-bg" aria-hidden="true"><i></i><i></i><i></i><i></i></div>${this.renderBoot('Campaign Deep Dive')}`;
    if (this.boot.startsWith('error')) return html`${this.styles()}${this.extraStyles()}<div class="ss-shell"><div class="ss-empty" role="alert"><b>The app could not start.</b><span>${this.boot}</span></div></div>`;
    const tabs = [['overview', 'Overview'], ['period', 'Performance by period'], ['deep', 'Campaign Deep Dive'], ['strategic', 'Strategic'], ...(SHOW_ASK ? [['ask', '✦ Ask the data']] : [])];
    return html`${this.styles()}${this.extraStyles()}<div class="ss-bg" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="ss-shell">
        <header class="ss-top">
          <div class="ss-brand">${BRAND.logo ? html`<span class="ss-logo ss-logo-light">${BRAND.logo}</span><span class="ss-logo ss-logo-dark">${BRAND.logoDark}</span>` : html`<span class="ss-mark" aria-hidden="true"></span>`}<div><h1>${BRAND.productName}</h1><p>${this.busy > 0 ? 'Updating…' : 'Up to date'}</p></div></div>
          <nav class="ss-tabs" role="tablist" aria-label="Views">${tabs.map(([k, l]) => html`<button role="tab" aria-selected=${this.tab === k} @click=${() => this.setTab(k)}>${l}</button>`)}</nav>
          ${this.renderStatus()}
          <button class="ss-theme" type="button" aria-pressed=${this.dark ? 'true' : 'false'} title=${`Switch to ${this.dark ? 'light' : 'dark'} mode`} @click=${() => this.toggleTheme()}><span aria-hidden="true" .innerHTML=${this.dark ? ICON_SUN : ICON_MOON}></span><span class="ss-sr">Dark mode</span></button>
        </header>
        ${this.renderFilters()}
        <main>${this.ldShow() ? this.renderLoader(this.tab) : this.tab === 'overview' ? this.renderOverview() : this.tab === 'period' ? this.renderPeriod() : this.tab === 'deep' ? this.renderDeep() : this.tab === 'ask' && SHOW_ASK ? this.renderAsk() : this.renderStrategic()}</main>
        ${this.renderFootnote()}
      </div>${this.renderMenu()}${this.renderModal()}<div class="ss-tipfloat" aria-hidden="true"></div>`;
  }
}

if (!customElements.get(elementName)) customElements.define(elementName, MediaDeepDiveStokkeApp);

export default MediaDeepDiveStokkeApp;
