export type AtmosphereMode =
  | 'studio-model'
  | 'tactical-cad'
  | 'cyber-night'
  | 'mars-sunset'
  | 'matrix-wireframe';

export type QualityPreset = 'ultra' | 'medium' | 'lite';

export type AppExperienceMode = 'solo' | 'battle';

export type BuildingArchetype =
  | 'spire'
  | 'datacenter'
  | 'halo-tower'
  | 'glass-monolith';

export interface GitHubUser {
  login: string;
  name: string;
  avatar_url: string;
  bio: string | null;
  followers: number;
  following: number;
  public_repos: number;
  html_url: string;
  location: string | null;
  company: string | null;
  blog: string | null;
  created_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  size: number; // KB
  language: string | null;
  updated_at: string;
  pushed_at: string;
  topics: string[];
  fork: boolean;
  homepage: string | null;
}

export type FallbackCode = 'rate-limit' | 'not-found' | 'network' | 'empty-repos' | 'invalid-token';

export interface GitForgeProfile {
  user: GitHubUser;
  repos: GitHubRepo[];
  isFallback: boolean;
  fallbackCode?: FallbackCode;
  fallbackReason?: string;
  fetchedAt: number;
}

export interface BuildingLayoutItem {
  repo: GitHubRepo;
  index: number;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  ringCount: number;
  antennaCount: number;
  color: string;
  emissiveColor: string;
  delay: number;
  distFromCenter: number;
  tierCount: number;
  archetype: BuildingArchetype;
  hasDataStreams: boolean;
  activityLevel: number; // 0..1
  isTop3Stars: boolean;
  faction?: 'p1' | 'p2';
}

export type RarityTier = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC';

export interface RpgStats {
  characterClass: string;
  classTitleEn: string;
  classDescription: string;
  rarity: RarityTier;
  level: number;
  xpPercent: number;
  primaryColor: string;
  secondaryColor: string;
  topLanguage: string;
  totalStars: number;
  totalForks: number;
  totalSizeKB: number;
  estimatedCommits: number;
  uniqueLanguages: string[];
  activityScore: number; // 0..1 drives drone speed & density
  stats: {
    architecture: number;
    popularity: number;
    speed: number;
    polyglot: number;
  };
}

export type BattleMetricKey = 'stars' | 'repos' | 'languages' | 'freshness';

export interface BattleMetricComparison {
  key: BattleMetricKey;
  label: string;
  p1Value: number;
  p2Value: number;
  p1Display: string;
  p2Display: string;
  p1Points: number; // 0..100
  p2Points: number; // 0..100
  winner: 'p1' | 'p2' | 'draw';
}

export interface BattleResult {
  p1: GitForgeProfile;
  p2: GitForgeProfile;
  p1Rpg: RpgStats;
  p2Rpg: RpgStats;
  p1Buildings: BuildingLayoutItem[];
  p2Buildings: BuildingLayoutItem[];
  p1Tallest: BuildingLayoutItem | null;
  p2Tallest: BuildingLayoutItem | null;
  metrics: BattleMetricComparison[];
  p1TotalScore: number;
  p2TotalScore: number;
  winner: 'p1' | 'p2' | 'draw';
  dominance: number; // -1 (P1 dominant) .. +1 (P2 dominant)
}
