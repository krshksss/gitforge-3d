import type {
  BattleMetricComparison,
  BattleResult,
  BuildingArchetype,
  BuildingLayoutItem,
  GitForgeProfile,
  GitHubRepo,
} from '../types/github';
import { formatCompactNumber } from './languages';
import { computeRpgStats } from './rpg';

export const ARENA_PLATFORM_OFFSET = 16.5;

const P1_PALETTE = ['#22d3ee', '#38bdf8', '#0ea5e9', '#60a5fa'];
const P2_PALETTE = ['#f43f5e', '#ec4899', '#fb923c', '#f97316'];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function chooseArenaArchetype(repo: GitHubRepo, index: number, height: number): BuildingArchetype {
  if (repo.stargazers_count > 10 && (index % 4 === 0 || repo.stargazers_count >= 2000)) {
    return index % 2 === 0 ? 'halo-tower' : 'spire';
  }
  if (height >= 9.6) return 'spire';
  if (index % 4 === 1 || repo.size > 30000) return 'datacenter';
  if (repo.stargazers_count > 10 && index % 4 === 2) return 'halo-tower';
  return 'glass-monolith';
}

/**
 * Generates a dense, dramatic city block centered on either the Left (Player 1, Cyan)
 * or Right (Player 2, Magenta/Orange) VS Arena platform.
 */
export function buildArenaCityLayout(
  repos: GitHubRepo[],
  side: 'left' | 'right'
): BuildingLayoutItem[] {
  if (repos.length === 0) return [];

  const faction: 'p1' | 'p2' = side === 'left' ? 'p1' : 'p2';
  const centerX = side === 'left' ? -ARENA_PLATFORM_OFFSET : ARENA_PLATFORM_OFFSET;
  const palette = side === 'left' ? P1_PALETTE : P2_PALETTE;
  const emissiveBase = side === 'left' ? '#0284c7' : '#e11d48';

  const scored = [...repos].sort((a, b) => {
    const scoreA = Math.log10(a.stargazers_count + 1) * 3.2 + Math.log10(a.size + 10);
    const scoreB = Math.log10(b.stargazers_count + 1) * 3.2 + Math.log10(b.size + 10);
    return scoreB - scoreA;
  });

  // 4x4 tight urban block coordinates (max 16 iconic towers per platform)
  const gridSlots: Array<[number, number]> = [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-1, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
    [-2, -1],
    [2, 1],
    [-1, 2],
    [1, -2],
    [-2, 1],
  ];

  const maxLogSize = Math.max(
    1,
    ...scored.map((r) => Math.log10(Math.max(10, r.size) + 10))
  );
  const top3StarIds = new Set(
    [...repos]
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 3)
      .map((r) => r.id)
  );
  const now = Date.now();
  const spacing = 3.55;

  return scored.slice(0, gridSlots.length).map((repo, index) => {
    const [gx, gz] = gridSlots[index];
    const x = centerX + gx * spacing;
    const z = gz * spacing;

    const logSize = Math.log10(Math.max(10, repo.size) + 10);
    const sizeNorm = clamp(logSize / maxLogSize, 0.16, 1);

    const ageDays = Math.max(0, (now - new Date(repo.updated_at).getTime()) / 86_400_000);
    const activityLevel = clamp(1 - ageDays / 180, 0.15, 1);
    const activityBonus = ageDays < 14 ? 2.1 : ageDays < 60 ? 1.1 : ageDays < 180 ? 0.5 : 0;

    const starBoost = Math.log10(repo.stargazers_count + 1) * 1.45;
    const height = clamp(2.2 + sizeNorm * 6.4 + starBoost + activityBonus, 2.3, 15.8);

    const archetype = chooseArenaArchetype(repo, index, height);
    const baseFootprint = clamp(1.38 + sizeNorm * 0.72, 1.35, 2.25);
    const width = archetype === 'datacenter' ? baseFootprint * 1.12 : baseFootprint;
    const depth = baseFootprint * (0.88 + (repo.id % 4) * 0.05);

    let ringCount = 0;
    if (repo.stargazers_count >= 50000) ringCount = 4;
    else if (repo.stargazers_count >= 10000) ringCount = 3;
    else if (repo.stargazers_count >= 1000) ringCount = 2;
    else if (repo.stargazers_count > 10) ringCount = 1;

    const antennaCount =
      archetype === 'spire'
        ? Math.max(2, ringCount + 1)
        : repo.stargazers_count >= 1000
          ? 3
          : repo.stargazers_count >= 100
            ? 2
            : 1;

    const color = palette[index % palette.length];
    const tierCount = height > 9.5 ? 3 : height > 5.4 ? 2 : 1;
    const hasDataStreams = index < 6 || activityLevel > 0.65 || repo.stargazers_count >= 1000;

    return {
      repo,
      index,
      x,
      z,
      width,
      depth,
      height,
      ringCount,
      antennaCount,
      color,
      emissiveColor: emissiveBase,
      delay: 0.14 + index * 0.055,
      distFromCenter: Math.hypot(gx * spacing, gz * spacing),
      tierCount,
      archetype,
      hasDataStreams,
      activityLevel,
      isTop3Stars: top3StarIds.has(repo.id),
      faction,
    };
  });
}

function computeFreshnessScore(repos: GitHubRepo[]): number {
  if (repos.length === 0) return 0;
  const now = Date.now();
  const sample = repos.slice(0, 15);
  let sum = 0;
  for (const r of sample) {
    const ageDays = Math.max(0, (now - new Date(r.updated_at).getTime()) / 86_400_000);
    // Exponential decay: updated today = 100, 30d = 74, 90d = 40, 365d = 10
    sum += 100 * Math.exp(-ageDays / 95);
  }
  return Math.round(clamp(sum / sample.length, 5, 100));
}

function scorePair(
  v1: number,
  v2: number,
  useLog = false
): { p1Points: number; p2Points: number; winner: 'p1' | 'p2' | 'draw' } {
  const a = useLog ? Math.log10(v1 + 10) : v1;
  const b = useLog ? Math.log10(v2 + 10) : v2;
  const maxVal = Math.max(a, b, 0.0001);

  const p1Points = Math.round(clamp((a / maxVal) * 100, 8, 100));
  const p2Points = Math.round(clamp((b / maxVal) * 100, 8, 100));

  if (Math.abs(v1 - v2) < 0.0001) {
    return { p1Points: 100, p2Points: 100, winner: 'draw' };
  }
  return {
    p1Points,
    p2Points,
    winner: v1 > v2 ? 'p1' : 'p2',
  };
}

/**
 * Compares Player 1 and Player 2 across the 4 official VS BATTLE metrics:
 * 1. Total Stars
 * 2. Public Repositories
 * 3. Language Diversity (Stack)
 * 4. Update Freshness
 */
export function computeBattleResult(
  p1: GitForgeProfile,
  p2: GitForgeProfile
): BattleResult {
  const p1Rpg = computeRpgStats(p1.user, p1.repos);
  const p2Rpg = computeRpgStats(p2.user, p2.repos);

  const p1Buildings = buildArenaCityLayout(p1.repos, 'left');
  const p2Buildings = buildArenaCityLayout(p2.repos, 'right');

  const p1Tallest =
    p1Buildings.length > 0
      ? p1Buildings.reduce((best, cur) => (cur.height > best.height ? cur : best), p1Buildings[0])
      : null;
  const p2Tallest =
    p2Buildings.length > 0
      ? p2Buildings.reduce((best, cur) => (cur.height > best.height ? cur : best), p2Buildings[0])
      : null;

  const p1Freshness = computeFreshnessScore(p1.repos);
  const p2Freshness = computeFreshnessScore(p2.repos);

  const starsPair = scorePair(p1Rpg.totalStars, p2Rpg.totalStars, true);
  const reposPair = scorePair(p1.user.public_repos, p2.user.public_repos, true);
  const langPair = scorePair(
    Math.max(1, p1Rpg.uniqueLanguages.length),
    Math.max(1, p2Rpg.uniqueLanguages.length),
    false
  );
  const freshPair = scorePair(p1Freshness, p2Freshness, false);

  const metrics: BattleMetricComparison[] = [
    {
      key: 'stars',
      label: 'Суммарные звёзды',
      p1Value: p1Rpg.totalStars,
      p2Value: p2Rpg.totalStars,
      p1Display: formatCompactNumber(p1Rpg.totalStars),
      p2Display: formatCompactNumber(p2Rpg.totalStars),
      ...starsPair,
    },
    {
      key: 'repos',
      label: 'Публичные репозитории',
      p1Value: p1.user.public_repos,
      p2Value: p2.user.public_repos,
      p1Display: formatCompactNumber(p1.user.public_repos),
      p2Display: formatCompactNumber(p2.user.public_repos),
      ...reposPair,
    },
    {
      key: 'languages',
      label: 'Разнообразие языков',
      p1Value: p1Rpg.uniqueLanguages.length,
      p2Value: p2Rpg.uniqueLanguages.length,
      p1Display: `${p1Rpg.uniqueLanguages.length} яз.`,
      p2Display: `${p2Rpg.uniqueLanguages.length} яз.`,
      ...langPair,
    },
    {
      key: 'freshness',
      label: 'Свежесть обновлений',
      p1Value: p1Freshness,
      p2Value: p2Freshness,
      p1Display: `${p1Freshness}%`,
      p2Display: `${p2Freshness}%`,
      ...freshPair,
    },
  ];

  // Weighted total (stars slightly stronger weight 1.25x, others 1.0x -> normalized nicely to 0..425)
  const weights = [1.25, 0.95, 0.9, 0.9];
  const p1TotalScore = Math.round(
    metrics.reduce((acc, m, i) => acc + m.p1Points * weights[i], 0)
  );
  const p2TotalScore = Math.round(
    metrics.reduce((acc, m, i) => acc + m.p2Points * weights[i], 0)
  );

  let winner: 'p1' | 'p2' | 'draw' = 'draw';
  if (p1TotalScore > p2TotalScore) winner = 'p1';
  else if (p2TotalScore > p1TotalScore) winner = 'p2';
  else if (p1Rpg.totalStars !== p2Rpg.totalStars) {
    winner = p1Rpg.totalStars > p2Rpg.totalStars ? 'p1' : 'p2';
  }

  // Dominance (-1 = P1 crushing, +1 = P2 crushing)
  const diff = p2TotalScore - p1TotalScore;
  const dominance = clamp(diff / 120, -1, 1);

  return {
    p1,
    p2,
    p1Rpg,
    p2Rpg,
    p1Buildings,
    p2Buildings,
    p1Tallest,
    p2Tallest,
    metrics,
    p1TotalScore,
    p2TotalScore,
    winner,
    dominance,
  };
}
