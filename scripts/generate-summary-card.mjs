// Generates assets/github-summary-card.svg (cream card, animated) from live GitHub data.
// No email is rendered. Runs locally and in the daily profile-3d workflow.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const LOGIN = 'Rakshith-Reddy-G';
const DISPLAY_TITLE = 'Rakshith-Reddy-G (Rakshith)';
const LOCATION = 'Hyderabad, India';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const token = process.env.GITHUB_TOKEN || '';
const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

const escapeXml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'profile-summary-card' } });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

let user = null;
let days = [];
let total = 0;
try {
  user = await fetchJson(`https://api.github.com/users/${LOGIN}`, authHeaders);
  const contrib = await fetchJson(`https://github-contributions-api.jogruber.de/v4/${LOGIN}?y=last`);

  days = (Array.isArray(contrib.contributions) ? contrib.contributions : [])
    .filter((d) => d && typeof d.date === 'string')
    .sort((a, b) => a.date.localeCompare(b.date));
  if (days.length === 0) throw new Error('No contribution data returned');

  total =
    typeof contrib.total?.lastYear === 'number'
      ? contrib.total.lastYear
      : days.reduce((sum, d) => sum + (Number(d.count) || 0), 0);
} catch (err) {
  // Keep the previous committed card and do not block the 3D contribution commit.
  console.log(`::warning::Summary card not regenerated: ${err.message}`);
  process.exit(0);
}

const joinedYear = user.created_at ? new Date(user.created_at).getFullYear() : '';

// Group days into Sunday-start weeks, the same way the portfolio area chart does.
const weeks = [];
let week = [];
if (days.length > 0) {
  const firstDow = new Date(`${days[0].date}T00:00:00`).getDay();
  for (let i = 0; i < firstDow; i += 1) week.push(null);
  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
}
const weeklyTotals = weeks.map((w) => w.reduce((sum, d) => sum + (d ? Number(d.count) || 0 : 0), 0));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthLabels = [];
let lastMonth = -1;
weeks.forEach((w, idx) => {
  const firstReal = w.find((d) => d && d.date);
  if (!firstReal) return;
  const month = new Date(`${firstReal.date}T00:00:00`).getMonth();
  if (month !== lastMonth) {
    monthLabels.push({ index: idx, label: MONTHS[month] });
    lastMonth = month;
  }
});

// Chart geometry
const W = 700;
const H = 210;
const chartLeft = 352;
const chartRight = 668;
const chartTop = 66;
const chartBottom = 158;
const maxVal = Math.max(1, ...weeklyTotals);
const step = weeklyTotals.length > 1 ? (chartRight - chartLeft) / (weeklyTotals.length - 1) : 0;
const points = weeklyTotals.map((value, idx) => ({
  x: chartLeft + idx * step,
  y: chartTop + (1 - value / maxVal) * (chartBottom - chartTop),
}));
const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
const areaPath = `${linePath} L ${chartRight.toFixed(1)} ${chartBottom} L ${chartLeft.toFixed(1)} ${chartBottom} Z`;
const lastPoint = points[points.length - 1] ?? { x: chartRight, y: chartBottom };

const gridLines = [0.33, 0.66, 1]
  .map((ratio) => {
    const y = (chartTop + (1 - ratio) * (chartBottom - chartTop)).toFixed(1);
    return `<line x1="${chartLeft}" y1="${y}" x2="${chartRight}" y2="${y}" stroke="#d9cfb4" stroke-width="1" stroke-dasharray="3 5"/>`;
  })
  .join('\n      ');

const placedLabels = [];
for (const m of monthLabels) {
  let x = chartLeft + m.index * step;
  let anchor = 'start';
  if (x > chartRight - 26) {
    x = chartRight;
    anchor = 'end';
  }
  if (placedLabels.length > 0) {
    const prev = placedLabels[placedLabels.length - 1];
    const prevEnd = prev.anchor === 'end' ? prev.x : prev.x + prev.label.length * 5.8;
    const curStart = anchor === 'end' ? x - m.label.length * 5.8 : x;
    if (curStart - prevEnd < 9) continue;
  }
  placedLabels.push({ ...m, x, anchor });
}
const monthMarkup = placedLabels
  .map((m) => `<text x="${m.x.toFixed(1)}" y="178" text-anchor="${m.anchor}">${m.label}</text>`)
  .join('');

const icons = {
  github:
    'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z',
  book:
    'M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 110-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8zM5 12.25v3.25a.25.25 0 00.4.2l1.45-1.087a.25.25 0 01.3 0L8.6 15.7a.25.25 0 00.4-.2v-3.25a.25.25 0 00-.25-.25h-3.5a.25.25 0 00-.25.25z',
  clock:
    'M1.5 8a6.5 6.5 0 1113 0 6.5 6.5 0 01-13 0zM8 0a8 8 0 100 16A8 8 0 008 0zm.5 4.75a.75.75 0 00-1.5 0v3.5a.75.75 0 00.471.696l2.5 1a.75.75 0 00.557-1.392L8.5 7.742V4.75z',
  pin:
    'M12.596 11.596l-3.535 3.536a1.5 1.5 0 01-2.122 0l-3.535-3.536a6.5 6.5 0 119.192-9.193 6.5 6.5 0 010 9.193zm-1.06-8.132v-.001a5 5 0 10-7.072 7.072L8 14.07l3.536-3.534a5 5 0 000-7.072zM8 9a2 2 0 11-.001-3.999A2 2 0 018 9z',
};

const rows = [
  { key: 'github', value: total.toLocaleString('en-US'), label: 'contributions on GitHub' },
  { key: 'book', value: user.public_repos ?? 0, label: 'public repos' },
  { key: 'clock', value: joinedYear, label: 'joined GitHub in', valueFirst: false, joined: true },
  { key: 'pin', value: LOCATION, label: '', raw: true },
];

const rowsMarkup = rows
  .map((row, idx) => {
    const y = 84 + idx * 27;
    const text = row.raw
      ? `<tspan font-weight="600">${escapeXml(row.value)}</tspan>`
      : row.joined
        ? `Joined GitHub in <tspan font-weight="600">${escapeXml(row.value)}</tspan>`
        : `<tspan font-weight="700">${escapeXml(row.value)}</tspan> ${escapeXml(row.label)}`;
    return `    <g class="row" style="--row-i:${idx}">
      <g transform="translate(28,${y - 12})" fill="#b08800"><path d="${icons[row.key]}"/></g>
      <text x="52" y="${y}" fill="#24292f" font-size="14">${text}</text>
    </g>`;
  })
  .join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rakshith-Reddy-G GitHub profile summary">
  <defs>
    <linearGradient id="cardBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f9f4e6"/>
      <stop offset="100%" stop-color="#f2e9d3"/>
    </linearGradient>
    <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#7cb342" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#aed581" stop-opacity="0.32"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="areaClip"><path d="${areaPath}"/></clipPath>
    <style>
      .row { animation: rowIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) both; animation-delay: calc(var(--row-i, 0) * 0.12s + 0.15s); }
      .area { animation: areaIn 0.9s ease both 0.5s; }
      .line { animation: lineDraw 1.6s ease-out both 0.55s; }
      .tip { animation: tipIn 0.4s ease both 1.9s; }
      .tip-ring { animation: tipPulse 2.6s ease-out infinite 2.1s; transform-box: fill-box; transform-origin: center; }
      .sweep { animation: sweep 6s ease-in-out infinite 2.2s; }
      @keyframes rowIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes areaIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes lineDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
      @keyframes tipIn { from { opacity: 0; transform: scale(0.4); } to { opacity: 1; transform: scale(1); } }
      @keyframes tipPulse { 0% { opacity: 0.55; transform: scale(1); } 70% { opacity: 0; transform: scale(3.2); } 100% { opacity: 0; transform: scale(3.2); } }
      @keyframes sweep { 0% { transform: translateX(-80px); } 55%, 100% { transform: translateX(430px); } }
      .tip { transform-box: fill-box; transform-origin: center; }
      @media (prefers-reduced-motion: reduce) {
        .row, .area, .line, .tip, .tip-ring, .sweep { animation: none; }
        .tip-ring, .sweep { display: none; }
      }
    </style>
  </defs>

  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" fill="url(#cardBg)" stroke="#e6dcc0" stroke-width="1.5"/>
  <text x="28" y="40" fill="#2f6fde" font-size="22" font-weight="700" font-family="Segoe UI, Ubuntu, -apple-system, BlinkMacSystemFont, Arial, sans-serif">${escapeXml(DISPLAY_TITLE)}</text>
  <text x="672" y="40" text-anchor="end" fill="#6e7681" font-size="12" font-family="Segoe UI, Ubuntu, -apple-system, BlinkMacSystemFont, Arial, sans-serif">contributions in the last year</text>

${rowsMarkup}

  <g font-family="Segoe UI, Ubuntu, -apple-system, BlinkMacSystemFont, Arial, sans-serif">
    ${gridLines}
    <g clip-path="url(#areaClip)">
      <path class="area" d="${areaPath}" fill="url(#areaFill)"/>
      <rect class="sweep" x="0" y="${chartTop - 6}" width="90" height="${chartBottom - chartTop + 12}" fill="url(#sheen)"/>
    </g>
    <path class="line" d="${linePath}" fill="none" stroke="#558b2f" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/>
    <circle class="tip-ring" cx="${lastPoint.x.toFixed(1)}" cy="${lastPoint.y.toFixed(1)}" r="4" fill="none" stroke="#558b2f" stroke-width="1.6"/>
    <circle class="tip" cx="${lastPoint.x.toFixed(1)}" cy="${lastPoint.y.toFixed(1)}" r="3.4" fill="#558b2f" stroke="#f5eedb" stroke-width="1.6"/>
    <line x1="${chartLeft}" y1="${chartBottom}" x2="${chartRight}" y2="${chartBottom}" stroke="#d9cfb4" stroke-width="1"/>
    <g fill="#8a8371" font-size="10" font-weight="600">${monthMarkup}</g>
  </g>
</svg>
`;

writeFileSync(join(root, 'assets', 'github-summary-card.svg'), svg);
console.log(`Wrote assets/github-summary-card.svg (${total} contributions, ${user.public_repos} repos)`);
