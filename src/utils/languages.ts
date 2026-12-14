export interface LanguageTheme {
  name: string;
  color: string;
  emissive: string;
  badgeBg: string;
  studioColor: string; // Teenage Engineering / Braun tactile palette
}

// Braun / Teenage Engineering industrial accent constants
export const STUDIO_ORANGE = '#FF4D00';
export const STUDIO_COBALT = '#0055FF';
export const STUDIO_YELLOW = '#F5B800';
export const STUDIO_GRAPHITE = '#1C1E21';

const LANGUAGE_MAP: Record<string, LanguageTheme> = {
  TypeScript: {
    name: 'TypeScript',
    color: '#38bdf8',
    emissive: '#0284c7',
    badgeBg: 'rgba(56, 189, 248, 0.16)',
    studioColor: STUDIO_COBALT,
  },
  Python: {
    name: 'Python',
    color: '#a3e635',
    emissive: '#65a30d',
    badgeBg: 'rgba(163, 230, 53, 0.16)',
    studioColor: STUDIO_YELLOW,
  },
  JavaScript: {
    name: 'JavaScript',
    color: '#fbbf24',
    emissive: '#d97706',
    badgeBg: 'rgba(251, 191, 36, 0.16)',
    studioColor: STUDIO_YELLOW,
  },
  Rust: {
    name: 'Rust',
    color: '#f97316',
    emissive: '#ea580c',
    badgeBg: 'rgba(249, 115, 22, 0.16)',
    studioColor: STUDIO_ORANGE,
  },
  'C++': {
    name: 'C++',
    color: '#fb7185',
    emissive: '#e11d48',
    badgeBg: 'rgba(251, 113, 133, 0.16)',
    studioColor: STUDIO_ORANGE,
  },
  C: {
    name: 'C',
    color: '#f43f5e',
    emissive: '#be123c',
    badgeBg: 'rgba(244, 63, 94, 0.16)',
    studioColor: STUDIO_ORANGE,
  },
  Go: {
    name: 'Go',
    color: '#22d3ee',
    emissive: '#0891b2',
    badgeBg: 'rgba(34, 211, 238, 0.16)',
    studioColor: STUDIO_COBALT,
  },
  Java: {
    name: 'Java',
    color: '#fb923c',
    emissive: '#c2410c',
    badgeBg: 'rgba(251, 146, 60, 0.16)',
    studioColor: STUDIO_ORANGE,
  },
  'C#': {
    name: 'C#',
    color: '#c084fc',
    emissive: '#9333ea',
    badgeBg: 'rgba(192, 132, 252, 0.16)',
    studioColor: STUDIO_GRAPHITE,
  },
  Swift: {
    name: 'Swift',
    color: '#ff6b4a',
    emissive: '#dc2626',
    badgeBg: 'rgba(255, 107, 74, 0.16)',
    studioColor: STUDIO_ORANGE,
  },
  Kotlin: {
    name: 'Kotlin',
    color: '#a855f7',
    emissive: '#7e22ce',
    badgeBg: 'rgba(168, 85, 247, 0.16)',
    studioColor: STUDIO_COBALT,
  },
  Ruby: {
    name: 'Ruby',
    color: '#ef4444',
    emissive: '#b91c1c',
    badgeBg: 'rgba(239, 68, 68, 0.16)',
    studioColor: STUDIO_ORANGE,
  },
  PHP: {
    name: 'PHP',
    color: '#818cf8',
    emissive: '#4f46e5',
    badgeBg: 'rgba(129, 140, 248, 0.16)',
    studioColor: STUDIO_COBALT,
  },
  Shell: {
    name: 'Shell',
    color: '#34d399',
    emissive: '#059669',
    badgeBg: 'rgba(52, 211, 153, 0.16)',
    studioColor: STUDIO_GRAPHITE,
  },
  HTML: {
    name: 'HTML',
    color: '#f472b6',
    emissive: '#db2777',
    badgeBg: 'rgba(244, 114, 182, 0.16)',
    studioColor: STUDIO_ORANGE,
  },
  CSS: {
    name: 'CSS',
    color: '#e879f9',
    emissive: '#c026d3',
    badgeBg: 'rgba(232, 121, 249, 0.16)',
    studioColor: STUDIO_COBALT,
  },
  MDX: {
    name: 'MDX',
    color: '#60a5fa',
    emissive: '#2563eb',
    badgeBg: 'rgba(96, 165, 250, 0.16)',
    studioColor: STUDIO_COBALT,
  },
  Vue: {
    name: 'Vue',
    color: '#4ade80',
    emissive: '#16a34a',
    badgeBg: 'rgba(74, 222, 128, 0.16)',
    studioColor: STUDIO_GRAPHITE,
  },
  Svelte: {
    name: 'Svelte',
    color: '#ff5722',
    emissive: '#d84315',
    badgeBg: 'rgba(255, 87, 34, 0.16)',
    studioColor: STUDIO_ORANGE,
  },
  Zig: {
    name: 'Zig',
    color: '#fcd34d',
    emissive: '#ca8a04',
    badgeBg: 'rgba(252, 211, 77, 0.16)',
    studioColor: STUDIO_YELLOW,
  },
  'Jupyter Notebook': {
    name: 'Jupyter',
    color: '#bef264',
    emissive: '#84cc16',
    badgeBg: 'rgba(190, 242, 100, 0.16)',
    studioColor: STUDIO_YELLOW,
  },
};

const DEFAULT_THEME: LanguageTheme = {
  name: 'Multi',
  color: '#a78bfa',
  emissive: '#7c3aed',
  badgeBg: 'rgba(167, 139, 250, 0.16)',
  studioColor: STUDIO_GRAPHITE,
};

export function getLanguageTheme(language: string | null | undefined): LanguageTheme {
  if (!language) return DEFAULT_THEME;
  return (
    LANGUAGE_MAP[language] ?? {
      name: language,
      color: DEFAULT_THEME.color,
      emissive: DEFAULT_THEME.emissive,
      badgeBg: DEFAULT_THEME.badgeBg,
      studioColor: STUDIO_GRAPHITE,
    }
  );
}

export function getStudioLanguageColor(language: string | null | undefined): string {
  return getLanguageTheme(language).studioColor;
}

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}k`;
  return String(num);
}
