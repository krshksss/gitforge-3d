import type {
  BuildingArchetype,
  BuildingLayoutItem,
  GitHubRepo,
  GitHubUser,
  RarityTier,
  RpgStats,
} from '../types/github';
import { getLanguageTheme } from './languages';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function computeRpgStats(user: GitHubUser, repos: GitHubRepo[]): RpgStats {
  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);
  const totalForks = repos.reduce((sum, r) => sum + r.forks_count, 0);
  const totalSizeKB = repos.reduce((sum, r) => sum + r.size, 0);

  // Language frequency weighted by stars & count
  const langWeights = new Map<string, number>();
  for (const repo of repos) {
    if (!repo.language) continue;
    const weight = 1 + Math.log10(repo.stargazers_count + 10) * 0.8;
    langWeights.set(repo.language, (langWeights.get(repo.language) ?? 0) + weight);
  }

  const sortedLangs = Array.from(langWeights.entries()).sort((a, b) => b[1] - a[1]);
  const topLanguage = sortedLangs[0]?.[0] ?? 'TypeScript';
  const uniqueLanguages = sortedLangs.map(([lang]) => lang);

  const avgStarsPerRepo = repos.length > 0 ? totalStars / repos.length : 0;

  // Recent activity score
  const now = Date.now();
  let recentPoints = 0;
  for (const r of repos) {
    const ageDays = Math.max(0, (now - new Date(r.updated_at).getTime()) / 86_400_000);
    if (ageDays <= 14) recentPoints += 1.0;
    else if (ageDays <= 45) recentPoints += 0.75;
    else if (ageDays <= 120) recentPoints += 0.45;
    else if (ageDays <= 365) recentPoints += 0.2;
  }
  const speedRatio = repos.length > 0 ? recentPoints / Math.min(repos.length, 14) : 0.3;

  // Estimated commit volume derived from repo sizes, count, forks, and account age
  const accountYears = Math.max(
    1,
    (now - new Date(user.created_at).getTime()) / (365.25 * 86_400_000)
  );
  const estimatedCommits = Math.round(
    repos.reduce(
      (sum, r) => sum + Math.max(12, Math.round(Math.pow(Math.max(1, r.size), 0.42) * 3.8 + Math.log10(r.stargazers_count + 2) * 28)),
      0
    ) +
      user.public_repos * 14 +
      accountYears * 85
  );

  // 4 core RPG stats (0..100)
  const documentedRatio =
    repos.length > 0
      ? repos.filter((r) => Boolean(r.description && r.description.length > 10)).length / repos.length
      : 0.5;
  const architecture = Math.round(
    clamp(
      28 +
        Math.log10(totalSizeKB + 100) * 10.5 +
        documentedRatio * 18 +
        Math.min(repos.length, 25) * 0.55,
      24,
      99
    )
  );

  const popularity = Math.round(
    clamp(
      15 +
        Math.log10(totalStars + 1) * 14.5 +
        Math.log10(user.followers + 1) * 8.5 +
        Math.log10(totalForks + 1) * 4,
      18,
      99
    )
  );

  const speed = Math.round(clamp(25 + speedRatio * 70, 22, 99));

  const polyglot = Math.round(
    clamp(20 + uniqueLanguages.length * 11.5 + (uniqueLanguages.length >= 5 ? 10 : 0), 20, 99)
  );

  const rawPower =
    Math.log10(totalStars + 10) * 14 +
    Math.log10(user.followers + 10) * 11 +
    Math.min(user.public_repos, 120) * 0.22 +
    accountYears * 2.1 +
    uniqueLanguages.length * 1.8;

  const level = Math.round(clamp(rawPower, 5, 99));
  const xpPercent = Math.round(((rawPower % 1) * 72 + 24) % 100);

  let rarity: RarityTier = 'COMMON';
  if (totalStars >= 50000 || user.followers >= 40000) rarity = 'MYTHIC';
  else if (totalStars >= 8000 || user.followers >= 5000) rarity = 'LEGENDARY';
  else if (totalStars >= 1200 || user.followers >= 800) rarity = 'EPIC';
  else if (totalStars >= 150 || repos.length >= 12) rarity = 'RARE';

  const langTheme = getLanguageTheme(topLanguage);
  let characterClass = 'Кибер-Инженер';
  let classTitleEn = 'CYBER ENGINEER';
  let classDescription = 'Универсальный строитель цифровых миров и надёжных систем.';
  let secondaryColor = '#a855f7';

  if (avgStarsPerRepo >= 4000) {
    if (topLanguage === 'C' || topLanguage === 'C++' || topLanguage === 'Rust') {
      characterClass = 'Титан Ядра';
      classTitleEn = 'KERNEL TITAN';
      classDescription = 'Повелитель низкоуровневого кода, чьи решения двигают индустрию.';
      secondaryColor = '#f97316';
    } else if (topLanguage === 'TypeScript' || topLanguage === 'JavaScript') {
      characterClass = 'Архимаг Интерфейсов';
      classTitleEn = 'UI ARCHMAGE';
      classDescription = 'Создатель легендарных экосистем и эталонных дизайн-систем.';
      secondaryColor = '#22d3ee';
    } else {
      characterClass = 'Звёздный Архитектор';
      classTitleEn = 'STAR ARCHITECT';
      classDescription = 'Редкий мастер open-source с колоссальным влиянием на сообщество.';
      secondaryColor = '#facc15';
    }
  } else {
    switch (topLanguage) {
      case 'TypeScript':
        characterClass = avgStarsPerRepo > 300 ? 'Неоновый Архитектор' : 'Страж Типов';
        classTitleEn = avgStarsPerRepo > 300 ? 'NEON ARCHITECT' : 'TYPE GUARDIAN';
        classDescription = 'Выстраивает безупречные типобезопасные мегаполисы кода.';
        secondaryColor = '#818cf8';
        break;
      case 'JavaScript':
        characterClass = avgStarsPerRepo > 300 ? 'Алхимик Веба' : 'Ткач Событий';
        classTitleEn = avgStarsPerRepo > 300 ? 'WEB ALCHEMIST' : 'EVENT WEAVER';
        classDescription = 'Оживляет динамические миры и интерактивные браузерные системы.';
        secondaryColor = '#f97316';
        break;
      case 'Python':
        characterClass = avgStarsPerRepo > 300 ? 'Нейро-Оракул' : 'Синтезатор Данных';
        classTitleEn = avgStarsPerRepo > 300 ? 'NEURAL ORACLE' : 'DATA SYNTH';
        classDescription = 'Приручает алгоритмы, ИИ-модели и потоки больших данных.';
        secondaryColor = '#22d3ee';
        break;
      case 'Rust':
        characterClass = 'Кузнец Безопасности';
        classTitleEn = 'MEMORY FORGER';
        classDescription = 'Куёт сверхбыстрые монолиты без утечек и компромиссов.';
        secondaryColor = '#fbbf24';
        break;
      case 'C':
      case 'C++':
        characterClass = 'Мастер Кремния';
        classTitleEn = 'SILICON MASTER';
        classDescription = 'Говорит напрямую с процессором и выжимает максимум из железа.';
        secondaryColor = '#f43f5e';
        break;
      case 'Go':
        characterClass = 'Пилот Микросервисов';
        classTitleEn = 'CONCURRENCY PILOT';
        classDescription = 'Управляет тысячами горутин и облачных магистралей.';
        secondaryColor = '#38bdf8';
        break;
      default:
        characterClass = uniqueLanguages.length >= 5 ? 'Полиглот-Странник' : 'Кибер-Кузнец';
        classTitleEn = uniqueLanguages.length >= 5 ? 'POLYGLOT NOMAD' : 'CYBER SMITH';
        classDescription = 'Свободно комбинирует языки и парадигмы для нестандартных задач.';
        secondaryColor = '#e879f9';
        break;
    }
  }

  const activityScore = clamp(
    0.25 + speedRatio * 0.45 + Math.min(1, Math.log10(totalStars + 10) / 5) * 0.3,
    0.25,
    1
  );

  return {
    characterClass,
    classTitleEn,
    classDescription,
    rarity,
    level,
    xpPercent,
    primaryColor: langTheme.color,
    secondaryColor,
    topLanguage,
    totalStars,
    totalForks,
    totalSizeKB,
    estimatedCommits,
    uniqueLanguages,
    activityScore,
    stats: {
      architecture,
      popularity,
      speed,
      polyglot,
    },
  };
}

function chooseArchetype(repo: GitHubRepo, index: number, height: number): BuildingArchetype {
  const lang = (repo.language ?? '').toLowerCase();
  const isInfraLang = ['c', 'c++', 'rust', 'go', 'shell', 'python'].includes(lang);

  // Flagship starred repos get rotating holographic Halo Towers or towering Spires
  if (repo.stargazers_count > 10 && (index % 4 === 0 || repo.stargazers_count >= 1500)) {
    return index % 2 === 0 ? 'halo-tower' : 'spire';
  }
  if (height >= 10.2) {
    return 'spire';
  }
  if (isInfraLang || repo.size > 25000 || index % 4 === 1) {
    return 'datacenter';
  }
  if (repo.stargazers_count > 10 && index % 4 === 2) {
    return 'halo-tower';
  }
  return 'glass-monolith';
}

export function buildCityLayout(repos: GitHubRepo[]): BuildingLayoutItem[] {
  if (repos.length === 0) return [];

  const scored = [...repos].sort((a, b) => {
    const scoreA = Math.log10(a.stargazers_count + 1) * 3 + Math.log10(a.size + 10);
    const scoreB = Math.log10(b.stargazers_count + 1) * 3 + Math.log10(b.size + 10);
    return scoreB - scoreA;
  });

  const coords: Array<[number, number]> = [];
  const maxRing = 4;
  for (let r = 1; r <= maxRing; r++) {
    for (let x = -r; x <= r; x++) {
      for (let z = -r; z <= r; z++) {
        if (Math.max(Math.abs(x), Math.abs(z)) === r) {
          coords.push([x, z]);
        }
      }
    }
  }
  coords.sort((a, b) => {
    const da = Math.hypot(a[0], a[1]);
    const db = Math.hypot(b[0], b[1]);
    if (Math.abs(da - db) > 0.05) return da - db;
    return Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]);
  });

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

  return scored.slice(0, coords.length).map((repo, index) => {
    const [gx, gz] = coords[index];
    const spacing = 4.9;
    const xOffset = gx === 0 ? 0 : gx > 0 ? 0.75 : -0.75;
    const zOffset = gz === 0 ? 0 : gz > 0 ? 0.75 : -0.75;
    const x = gx * spacing + xOffset;
    const z = gz * spacing + zOffset;

    const logSize = Math.log10(Math.max(10, repo.size) + 10);
    const sizeNorm = clamp(logSize / maxLogSize, 0.15, 1);

    const ageDays = Math.max(0, (now - new Date(repo.updated_at).getTime()) / 86_400_000);
    const activityLevel = clamp(1 - ageDays / 180, 0.15, 1);
    const activityBonus = ageDays < 14 ? 2.4 : ageDays < 60 ? 1.3 : ageDays < 180 ? 0.55 : 0;

    const starBoost = Math.log10(repo.stargazers_count + 1) * 1.5;
    const height = clamp(2.4 + sizeNorm * 7.2 + starBoost + activityBonus, 2.5, 17.5);

    const archetype = chooseArchetype(repo, index, height);

    const baseFootprint = clamp(
      1.6 + sizeNorm * 0.85 + Math.min(0.42, Math.log10(repo.forks_count + 1) * 0.14),
      1.55,
      2.85
    );
    const width = archetype === 'datacenter' ? baseFootprint * 1.18 : baseFootprint;
    const depth =
      archetype === 'datacenter'
        ? baseFootprint * 1.08
        : baseFootprint * (0.86 + (repo.id % 4) * 0.07);

    // Every repo with stars > 10 gets rotating holographic rings (more rings for higher star counts)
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

    const langTheme = getLanguageTheme(repo.language);
    const distFromCenter = Math.hypot(x, z);
    const tierCount = height > 10.5 ? 3 : height > 5.8 ? 2 : 1;

    // Active / top repos get vertical climbing data-stream light elevators
    const hasDataStreams = index < 10 || activityLevel > 0.65 || repo.stargazers_count >= 500;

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
      color: langTheme.color,
      emissiveColor: langTheme.emissive,
      delay: 0.1 + index * 0.06,
      distFromCenter,
      tierCount,
      archetype,
      hasDataStreams,
      activityLevel,
      isTop3Stars: top3StarIds.has(repo.id),
    };
  });
}
