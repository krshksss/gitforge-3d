import type { GitForgeProfile, RpgStats } from '../types/github';
import { formatCompactNumber, getLanguageTheme } from './languages';

export type BadgeStyle = 'studio-model' | 'tactical-cad';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function makeSerial(login: string, level: number): string {
  let hash = 0;
  for (let i = 0; i < login.length; i++) {
    hash = (hash * 31 + login.charCodeAt(i)) % 9999;
  }
  return `GF3D-${String(Math.abs(hash)).padStart(4, '0')}-L${String(level).padStart(2, '0')}`;
}

/**
 * Generates an informative, high-craft 880x290 developer README card in either:
 * - `studio-model` (Braun / Teenage Engineering tactile punch-card passport)
 * - `tactical-cad` (Nocturnal stealth radar vector telemetry card)
 */
export function generateReadmeBadgeSvg(
  profile: GitForgeProfile,
  rpg: RpgStats,
  style: BadgeStyle,
  inlinedAvatarDataUri?: string | null
): string {
  const login = escapeXml(profile.user.login);
  const name = escapeXml(profile.user.name.slice(0, 22));
  const charClass = escapeXml(rpg.characterClass);
  const classEn = escapeXml(rpg.classTitleEn);
  const rarity = escapeXml(rpg.rarity);
  const serial = escapeXml(makeSerial(profile.user.login, rpg.level));
  const starsText = escapeXml(formatCompactNumber(rpg.totalStars));
  const reposText = escapeXml(formatCompactNumber(profile.user.public_repos));
  const initials = escapeXml(profile.user.login.slice(0, 2).toUpperCase());
  const top3Langs = (rpg.uniqueLanguages.length > 0 ? rpg.uniqueLanguages : ['Multi']).slice(0, 3);
  const avatarHref = escapeXml(inlinedAvatarDataUri || profile.user.avatar_url);

  // Mini procedural skyline bars built from the user's real repositories
  const skylineRepos = profile.repos.slice(0, 10);
  const maxScore = Math.max(
    1,
    ...skylineRepos.map((r) => Math.log10(r.stargazers_count + 2) * 2 + Math.log10(r.size + 10))
  );

  if (style === 'studio-model') {
    const punchHoles = Array.from({ length: 6 }, (_, i) => {
      const cy = 50 + i * 40;
      return `<circle cx="24" cy="${cy}" r="6.5" fill="#DFE2E6" stroke="#1C1E21" stroke-opacity="0.24" stroke-width="1.2" />`;
    }).join('');

    const skylineSvg = skylineRepos
      .map((repo, idx) => {
        const score = Math.log10(repo.stargazers_count + 2) * 2 + Math.log10(repo.size + 10);
        const h = Math.round(24 + (score / maxScore) * 86);
        const x = 620 + idx * 22;
        const y = 212 - h;
        const accent = getLanguageTheme(repo.language).studioColor;
        const body = idx % 3 === 0 ? '#B8C0C8' : '#ECEFF3';
        return `
          <rect x="${x}" y="${y}" width="16" height="${h}" rx="2" fill="${body}" stroke="#1C1E21" stroke-opacity="0.18" stroke-width="1" />
          <rect x="${x}" y="${y}" width="16" height="4" rx="1" fill="${accent}" />`;
      })
      .join('');

    let px = 194;
    const langPills = top3Langs
      .map((lang) => {
        const dot = getLanguageTheme(lang).studioColor;
        const safe = escapeXml(lang.slice(0, 14));
        const w = Math.max(76, safe.length * 7.6 + 28);
        const x = px;
        px += w + 8;
        return `
          <g transform="translate(${x}, 236)">
            <rect width="${w}" height="26" rx="6" fill="#FFFFFF" stroke="#1C1E21" stroke-opacity="0.18" stroke-width="1" />
            <circle cx="12" cy="13" r="3.5" fill="${dot}" />
            <text x="22" y="17" fill="#1C1E21" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11" font-weight="700">${safe}</text>
          </g>`;
      })
      .join('');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="290" viewBox="0 0 880 290" fill="none" role="img" aria-label="GitForge 3D — @${login}">
  <defs>
    <clipPath id="studioAvatarClip">
      <rect x="74" y="74" width="94" height="94" rx="12" />
    </clipPath>
  </defs>

  <!-- Cardstock Body -->
  <rect x="1" y="1" width="878" height="288" rx="16" fill="#F7F8FA" stroke="#1C1E21" stroke-opacity="0.2" stroke-width="1.5" />

  <!-- Top Braun Calibration Bar -->
  <path d="M 16 1 H 120 V 9 H 1 V 16 A 15 15 0 0 1 16 1 Z" fill="#FF4D00" />
  <rect x="120" y="1" width="60" height="8" fill="#0055FF" />
  <rect x="180" y="1" width="44" height="8" fill="#F5B800" />
  <path d="M 224 1 H 864 A 15 15 0 0 1 879 16 V 9 H 224 Z" fill="#1C1E21" />

  <!-- Left Punch-Card Margin -->
  <rect x="1.5" y="9" width="46" height="279" fill="#ECEFF3" />
  <line x1="48" y1="9" x2="48" y2="288" stroke="#1C1E21" stroke-opacity="0.22" stroke-dasharray="5 5" stroke-width="1" />
  ${punchHoles}

  <!-- Spec Header -->
  <text x="74" y="38" fill="#646C77" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="10.5" font-weight="700" letter-spacing="1.6">GITFORGE 3D // STUDIO PASSPORT // ${serial}</text>
  <rect x="752" y="22" width="102" height="22" rx="4" fill="#1C1E21" />
  <text x="803" y="37" text-anchor="middle" fill="#FFFFFF" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="10" font-weight="700" letter-spacing="1.2">${rarity}</text>
  <line x1="74" y1="54" x2="854" y2="54" stroke="#1C1E21" stroke-opacity="0.14" stroke-width="1" />

  <!-- Recessed Avatar Bay -->
  <rect x="70" y="70" width="102" height="102" rx="14" fill="#E6E9EE" stroke="#1C1E21" stroke-opacity="0.16" stroke-width="1" />
  <rect x="74" y="74" width="94" height="94" rx="12" fill="#DFE2E6" />
  <text x="121" y="131" text-anchor="middle" fill="#1C1E21" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="28" font-weight="800">${initials}</text>
  <image href="${avatarHref}" x="74" y="74" width="94" height="94" preserveAspectRatio="xMidYMid slice" clip-path="url(#studioAvatarClip)" />

  <!-- LVL Badge -->
  <rect x="82" y="182" width="78" height="26" rx="5" fill="#FF4D00" />
  <text x="121" y="199" text-anchor="middle" fill="#FFFFFF" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11.5" font-weight="800">LVL ${rpg.level}</text>

  <!-- Identity & RPG Class -->
  <text x="194" y="96" fill="#1C1E21" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="24" font-weight="800">${name}</text>
  <text x="194" y="118" fill="#0055FF" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="13" font-weight="700">@${login}</text>

  <rect x="194" y="132" width="388" height="44" rx="8" fill="#EFF1F4" stroke="#1C1E21" stroke-opacity="0.14" stroke-width="1" />
  <text x="208" y="149" fill="#646C77" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="9.5" font-weight="700" letter-spacing="1.2">CLASS // ${classEn}</text>
  <text x="208" y="167" fill="#1C1E21" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700">${charClass}</text>

  <!-- Stars & Repos Recessed Meters -->
  <g transform="translate(194, 186)">
    <rect width="188" height="38" rx="7" fill="#FFFFFF" stroke="#1C1E21" stroke-opacity="0.14" stroke-width="1" />
    <text x="14" y="16" fill="#646C77" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="9" font-weight="700">TOTAL STARS</text>
    <text x="14" y="32" fill="#FF4D00" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="14" font-weight="800">★ ${starsText}</text>

    <rect x="200" width="188" height="38" rx="7" fill="#FFFFFF" stroke="#1C1E21" stroke-opacity="0.14" stroke-width="1" />
    <text x="214" y="16" fill="#646C77" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="9" font-weight="700">REPOSITORIES</text>
    <text x="214" y="32" fill="#1C1E21" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="14" font-weight="800">${reposText} UNITS</text>
  </g>

  <!-- Top-3 Languages -->
  ${langPills}

  <!-- Right Studio Architectural Model Preview -->
  <rect x="606" y="70" width="248" height="154" rx="10" fill="#DFE2E6" stroke="#1C1E21" stroke-opacity="0.14" stroke-width="1" />
  <text x="620" y="88" fill="#646C77" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="9" font-weight="700" letter-spacing="1">3D SKYLINE PROFILE</text>
  ${skylineSvg}
  <line x1="616" y1="212" x2="844" y2="212" stroke="#1C1E21" stroke-opacity="0.35" stroke-width="1.5" />

  <!-- Explore 3D City CTA Button -->
  <rect x="606" y="234" width="248" height="32" rx="7" fill="#FF4D00" />
  <text x="730" y="254" text-anchor="middle" fill="#FFFFFF" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="12" font-weight="800" letter-spacing="0.6">Explore 3D City →</text>
</svg>`;
  }

  // === TACTICAL CAD: Nocturnal Radar / Vector Telemetry Card (Sharp 0px corners) ===
  const skylineCadSvg = skylineRepos
    .map((repo, idx) => {
      const score = Math.log10(repo.stargazers_count + 2) * 2 + Math.log10(repo.size + 10);
      const h = Math.round(24 + (score / maxScore) * 88);
      const x = 620 + idx * 22;
      const y = 212 - h;
      const stroke = idx < 3 ? '#FFB000' : idx % 2 === 0 ? '#E2E8F0' : '#38BDF8';
      return `
        <rect x="${x}" y="${y}" width="16" height="${h}" fill="#0A0E16" fill-opacity="0.82" stroke="${stroke}" stroke-width="1.2" />
        <line x1="${x + 4}" y1="${y + 4}" x2="${x + 4}" y2="${y + h - 4}" stroke="${stroke}" stroke-opacity="0.3" stroke-width="1" />`;
    })
    .join('');

  let cx = 172;
  const cadLangPills = top3Langs
    .map((lang, idx) => {
      const color = idx === 0 ? '#FFB000' : idx === 1 ? '#38BDF8' : '#E2E8F0';
      const safe = escapeXml(lang.slice(0, 14));
      const w = Math.max(76, safe.length * 7.6 + 26);
      const x = cx;
      cx += w + 8;
      return `
        <g transform="translate(${x}, 236)">
          <rect width="${w}" height="26" fill="#0B0E14" stroke="${color}" stroke-opacity="0.55" stroke-width="1" />
          <rect x="8" y="10" width="6" height="6" fill="${color}" />
          <text x="20" y="17" fill="#E2E8F0" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11" font-weight="700">${safe}</text>
        </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="290" viewBox="0 0 880 290" fill="none" role="img" aria-label="GitForge 3D Tactical CAD — @${login}">
  <defs>
    <clipPath id="cadAvatarClip">
      <rect x="36" y="72" width="100" height="100" />
    </clipPath>
  </defs>

  <!-- Stealth Black Chassis -->
  <rect x="1" y="1" width="878" height="288" fill="#050608" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.5" />

  <!-- Corner Tactical Reticle Brackets -->
  <path d="M 1 20 V 1 H 20 M 860 1 H 879 V 20 M 1 270 V 289 H 20 M 860 289 H 879 V 270" stroke="#FFB000" stroke-width="2" />

  <!-- Polar Radar Watermark in Background -->
  <g opacity="0.22">
    <circle cx="730" cy="145" r="42" stroke="#38BDF8" stroke-width="1" />
    <circle cx="730" cy="145" r="82" stroke="#38BDF8" stroke-width="1" />
    <circle cx="730" cy="145" r="122" stroke="#38BDF8" stroke-width="0.8" />
    <line x1="600" y1="145" x2="860" y2="145" stroke="#38BDF8" stroke-width="0.8" />
    <line x1="730" y1="20" x2="730" y2="270" stroke="#38BDF8" stroke-width="0.8" />
  </g>

  <!-- Telemetry Header -->
  <text x="36" y="34" fill="#FFB000" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="2">TACTICAL CAD // TELEMETRY PASSPORT // ${serial}</text>
  <rect x="748" y="18" width="106" height="22" fill="#FFB000" />
  <text x="801" y="33" text-anchor="middle" fill="#050608" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="10" font-weight="800" letter-spacing="1.4">${rarity}</text>
  <line x1="36" y1="50" x2="854" y2="50" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1" />

  <!-- Avatar Frame -->
  <rect x="34" y="70" width="104" height="104" fill="#0B0F17" stroke="#38BDF8" stroke-opacity="0.7" stroke-width="1.2" />
  <text x="86" y="132" text-anchor="middle" fill="#38BDF8" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="28" font-weight="800">${initials}</text>
  <image href="${avatarHref}" x="36" y="72" width="100" height="100" preserveAspectRatio="xMidYMid slice" clip-path="url(#cadAvatarClip)" />

  <!-- LVL Telemetry Box -->
  <rect x="34" y="184" width="104" height="26" fill="#0B0F17" stroke="#FFB000" stroke-width="1.2" />
  <text x="86" y="201" text-anchor="middle" fill="#FFB000" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11.5" font-weight="800">LVL ${rpg.level}</text>

  <!-- Identity & RPG Class -->
  <text x="172" y="96" fill="#FFFFFF" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="24" font-weight="800">${name}</text>
  <text x="172" y="118" fill="#38BDF8" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="13" font-weight="700">@${login}</text>

  <rect x="172" y="132" width="406" height="44" fill="#0A0D14" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1" />
  <text x="186" y="149" fill="#94A3B8" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="9.5" font-weight="700" letter-spacing="1.4">CLASS // ${classEn}</text>
  <text x="186" y="167" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700">${charClass}</text>

  <!-- Stars & Repos Readouts -->
  <g transform="translate(172, 186)">
    <rect width="197" height="38" fill="#0A0D14" stroke="#FFB000" stroke-opacity="0.45" stroke-width="1" />
    <text x="14" y="16" fill="#94A3B8" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="9" font-weight="700">TOTAL STARS</text>
    <text x="14" y="32" fill="#FFB000" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="14" font-weight="800">★ ${starsText}</text>

    <rect x="209" width="197" height="38" fill="#0A0D14" stroke="#38BDF8" stroke-opacity="0.45" stroke-width="1" />
    <text x="223" y="16" fill="#94A3B8" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="9" font-weight="700">REPOSITORIES</text>
    <text x="223" y="32" fill="#E2E8F0" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="14" font-weight="800">${reposText} NODES</text>
  </g>

  <!-- Top-3 Languages -->
  ${cadLangPills}

  <!-- Right Vector Wireframe Skyline -->
  <rect x="606" y="70" width="248" height="154" fill="#080B10" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="1" />
  <text x="620" y="88" fill="#38BDF8" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="9" font-weight="700" letter-spacing="1.2">RADAR VECTOR PROFILE</text>
  ${skylineCadSvg}
  <line x1="616" y1="212" x2="844" y2="212" stroke="#38BDF8" stroke-opacity="0.6" stroke-width="1" />

  <!-- Explore 3D City CTA Button -->
  <rect x="606" y="234" width="248" height="32" fill="#FFB000" />
  <text x="730" y="254" text-anchor="middle" fill="#050608" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="12" font-weight="800" letter-spacing="0.8">Explore 3D City →</text>
</svg>`;
}

/**
 * Inlines the GitHub avatar as a base64 PNG data URI so exported PNG/SVG cards
 * render the developer avatar reliably without CORS issues.
 */
export async function fetchAvatarAsDataUri(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 160;
        c.height = 160;
        const ctx = c.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, 160, 160);
        resolve(c.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/**
 * Renders the README Badge SVG at 2x Retina resolution (1760x580) onto an offscreen canvas
 * and triggers a high-resolution PNG download via canvas.toDataURL('image/png').
 */
export async function downloadReadmeCardPng(
  profile: GitForgeProfile,
  rpg: RpgStats,
  style: BadgeStyle
): Promise<string> {
  const avatarDataUri = await fetchAvatarAsDataUri(profile.user.avatar_url);
  const svgMarkup = generateReadmeBadgeSvg(profile, rpg, style, avatarDataUri);

  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  const filename = `gitforge-3d-${profile.user.login}-${style}.png`;

  try {
    await new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const scale = 2; // 2x Retina crisp output (1760x580)
        const canvas = document.createElement('canvas');
        canvas.width = 880 * scale;
        canvas.height = 290 * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('2D context unavailable'));
          return;
        }
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, 880, 290);

        const pngDataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngDataUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        resolve();
      };
      img.onerror = () => reject(new Error('SVG rasterization failed'));
      img.src = svgUrl;
    });
  } finally {
    URL.revokeObjectURL(svgUrl);
  }

  return filename;
}

export function buildReadmeSnippets(
  username: string,
  style: BadgeStyle,
  origin: string
): { markdown: string; html: string; profileUrl: string; pngFilename: string } {
  const cleanUser = encodeURIComponent(username);
  const profileUrl = `${origin}/?user=${cleanUser}`;
  const pngFilename = `gitforge-3d-${username}-${style}.png`;

  const markdown = `[![GitForge 3D — @${username}](./${pngFilename})](${profileUrl})`;
  const html = `<a href="${profileUrl}" target="_blank" rel="noopener noreferrer">\n  <img src="./${pngFilename}" alt="GitForge 3D — @${username}" width="880" />\n</a>`;

  return { markdown, html, profileUrl, pngFilename };
}
