// Builds assets/banner.svg with the light portrait embedded as base64.
// The portrait pixels are not edited; only the banner background and frame are styled.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const portrait = readFileSync(join(root, 'assets', 'banner-portrait.jpg')).toString('base64');

const pills = [
  { label: 'AWS', color: '#f8991c', width: 78 },
  { label: 'Docker', color: '#2496ed', width: 92 },
  { label: 'Linux', color: '#fcc624', width: 86 },
  { label: 'Python', color: '#3776ab', width: 96 },
  { label: 'React', color: '#61dafb', width: 90 },
  { label: 'Node.js', color: '#68a063', width: 104 },
];

let cursor = 56;
const pillMarkup = pills
  .map((pill) => {
    const x = cursor;
    cursor += pill.width + 10;
    return `    <g transform="translate(${x}, 266)">
      <rect width="${pill.width}" height="34" rx="17" fill="#fffaf0" fill-opacity="0.78" stroke="#e0d5b8"/>
      <circle cx="18" cy="17" r="4" fill="${pill.color}"/>
      <text x="30" y="22" fill="#24292f">${pill.label}</text>
    </g>`;
  })
  .join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="360" viewBox="0 0 1280 360" role="img" aria-label="Rakshith Reddy Gaddam - Cloud and DevOps Engineer, Full-Stack Developer">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f9f4e6"/>
      <stop offset="55%" stop-color="#f5eedb"/>
      <stop offset="100%" stop-color="#efe4cb"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#2f6fde"/>
      <stop offset="100%" stop-color="#38bdf8"/>
    </linearGradient>
    <radialGradient id="glowBlue" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#2f6fde" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#2f6fde" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowGold" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#d4a72c" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#d4a72c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2f6fde" stop-opacity="0.65"/>
      <stop offset="50%" stop-color="#e6dcc0" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#d4a72c" stop-opacity="0.65"/>
    </linearGradient>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.1" fill="#b9a97f" fill-opacity="0.35"/>
    </pattern>
    <filter id="shadow" x="-15%" y="-15%" width="130%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#6b5a2e" flood-opacity="0.22"/>
    </filter>
    <clipPath id="frameClip">
      <rect x="792" y="30" width="444" height="300" rx="26"/>
    </clipPath>
    <style>
      .orb { animation: float 9s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
      .orb2 { animation: float 11s ease-in-out infinite alternate-reverse; transform-box: fill-box; transform-origin: center; }
      .pulse { animation: pulse 5s ease-in-out infinite alternate; }
      .pill { transition: none; }
      @keyframes float {
        from { transform: translate3d(0, 0, 0); }
        to { transform: translate3d(0, -14px, 0); }
      }
      @keyframes pulse {
        from { opacity: 0.65; }
        to { opacity: 1; }
      }
      @media (prefers-reduced-motion: reduce) {
        .orb, .orb2, .pulse { animation: none; }
      }
    </style>
  </defs>

  <rect width="1280" height="360" rx="20" fill="url(#bg)"/>
  <rect width="1280" height="360" rx="20" fill="url(#dots)"/>
  <circle class="orb" cx="150" cy="16" r="240" fill="url(#glowGold)"/>
  <circle class="orb2 pulse" cx="1030" cy="190" r="300" fill="url(#glowBlue)"/>

  <!-- Decorative rings behind the portrait frame -->
  <g fill="none" stroke="#2f6fde" stroke-opacity="0.12">
    <circle cx="1030" cy="186" r="232" stroke-width="1.5"/>
    <circle cx="1030" cy="186" r="196" stroke-width="1" stroke-dasharray="4 8"/>
  </g>

  <!-- Text block -->
  <g font-family="Segoe UI, Ubuntu, -apple-system, BlinkMacSystemFont, Arial, sans-serif">
    <rect x="56" y="46" width="46" height="5" rx="2.5" fill="url(#accent)"/>
    <text x="56" y="82" fill="#2f6fde" font-size="15" font-weight="700" letter-spacing="2.6">CLOUD &amp; DEVOPS ENGINEER · FULL-STACK DEVELOPER</text>
    <text x="56" y="144" fill="#24292f" font-size="48" font-weight="800" letter-spacing="-0.5">Rakshith Reddy Gaddam</text>
    <text x="56" y="182" fill="#57606a" font-size="17" font-weight="400">Cloud &amp; DevOps systems with Docker, AWS, n8n and full-stack code.</text>
    <text x="56" y="214" fill="#6e7681" font-size="14.5" font-weight="400">Hyderabad, India  ·  portfolio.gaddamrakshithreddy.runs-on.dev</text>
  </g>

  <!-- Tech pills -->
  <g font-family="Segoe UI, Ubuntu, -apple-system, BlinkMacSystemFont, Arial, sans-serif" font-size="13.5" font-weight="600">
${pillMarkup}
  </g>

  <!-- Portrait frame: original light portrait kept as-is, only framed on the cream background -->
  <g filter="url(#shadow)">
    <rect x="792" y="30" width="444" height="300" rx="26" fill="#ffffff"/>
  </g>
  <image x="792" y="30" width="444" height="300" preserveAspectRatio="xMaxYMid slice" clip-path="url(#frameClip)" href="data:image/jpeg;base64,${portrait}"/>
  <rect x="792" y="30" width="444" height="300" rx="26" fill="none" stroke="url(#ring)" stroke-width="2"/>
</svg>
`;

writeFileSync(join(root, 'assets', 'banner.svg'), svg);
console.log('Wrote assets/banner.svg');
