import { getMockProfile } from '../data/mockProfiles';
import type { GitForgeProfile, GitHubRepo, GitHubUser } from '../types/github';

const FETCH_TIMEOUT_MS = 8500;
const TOKEN_STORAGE_KEY = 'gitforge_github_token';

export function getStoredGitHubToken(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)?.trim() ?? '';
  } catch {
    return '';
  }
}

export function setStoredGitHubToken(token: string): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = token.trim();
    if (clean) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, clean);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage restrictions
  }
}

export function getEnvGitHubToken(): string {
  const envToken = (import.meta.env as Record<string, string | undefined>).VITE_GITHUB_TOKEN;
  return typeof envToken === 'string' ? envToken.trim() : '';
}

export function getActiveGitHubToken(): string {
  return getStoredGitHubToken() || getEnvGitHubToken();
}

export function hasActiveGitHubToken(): boolean {
  return Boolean(getActiveGitHubToken());
}

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  const token = getActiveGitHubToken();

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    return await fetch(url, {
      signal: controller.signal,
      headers,
    });
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function fetchGitHubProfile(rawUsername: string): Promise<GitForgeProfile> {
  const username = rawUsername.trim().replace(/^@/, '') || 'shadcn';

  try {
    const [userRes, reposRes] = await Promise.all([
      fetchWithTimeout(`https://api.github.com/users/${encodeURIComponent(username)}`),
      fetchWithTimeout(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=30&sort=updated`
      ),
    ]);

    if (userRes.status === 401 || reposRes.status === 401) {
      const mock = getMockProfile(username);
      return {
        user: mock.user,
        repos: mock.repos,
        isFallback: true,
        fallbackCode: 'invalid-token',
        fallbackReason:
          'Указанный GitHub Token недействителен (401) — обновите или удалите токен в настройках ключа.',
        fetchedAt: Date.now(),
      };
    }

    if (
      userRes.status === 403 ||
      userRes.status === 429 ||
      reposRes.status === 403 ||
      reposRes.status === 429
    ) {
      const mock = getMockProfile(username);
      return {
        user: mock.user,
        repos: mock.repos,
        isFallback: true,
        fallbackCode: 'rate-limit',
        fallbackReason:
          'Превышен лимит GitHub API (403 Rate Limit) — показан резервный макет. Добавьте персональный GitHub Token (иконка ключа) для лимита 5 000 req/h.',
        fetchedAt: Date.now(),
      };
    }

    if (userRes.status === 404) {
      const mock = getMockProfile(username);
      return {
        user: mock.user,
        repos: mock.repos,
        isFallback: true,
        fallbackCode: 'not-found',
        fallbackReason: `Профиль «${username}» не найден на GitHub (404) — проверьте корректность никнейма. Построен синтетический макет.`,
        fetchedAt: Date.now(),
      };
    }

    if (!userRes.ok || !reposRes.ok) {
      throw new Error(`GitHub API HTTP ${userRes.status}/${reposRes.status}`);
    }

    const userJson = (await userRes.json()) as GitHubUser;
    const reposJson = (await reposRes.json()) as GitHubRepo[];

    if (!Array.isArray(reposJson) || reposJson.length === 0) {
      const mock = getMockProfile(username);
      return {
        user: {
          ...userJson,
          name: userJson.name || userJson.login,
        },
        repos: mock.repos.slice(0, 12),
        isFallback: true,
        fallbackCode: 'empty-repos',
        fallbackReason:
          'У профиля нет публичных репозиториев — добавлены демонстрационные модули для визуализации.',
        fetchedAt: Date.now(),
      };
    }

    const normalizedRepos: GitHubRepo[] = reposJson.slice(0, 30).map((r) => ({
      id: r.id,
      name: r.name,
      full_name: r.full_name,
      description: r.description,
      html_url: r.html_url,
      stargazers_count: r.stargazers_count ?? 0,
      forks_count: r.forks_count ?? 0,
      watchers_count: r.watchers_count ?? 0,
      open_issues_count: r.open_issues_count ?? 0,
      size: r.size ?? 100,
      language: r.language ?? null,
      updated_at: r.updated_at,
      pushed_at: r.pushed_at ?? r.updated_at,
      topics: Array.isArray(r.topics) ? r.topics : [],
      fork: Boolean(r.fork),
      homepage: r.homepage ?? null,
    }));

    return {
      user: {
        ...userJson,
        name: userJson.name || userJson.login,
      },
      repos: normalizedRepos,
      isFallback: false,
      fetchedAt: Date.now(),
    };
  } catch {
    const mock = getMockProfile(username);
    return {
      user: mock.user,
      repos: mock.repos,
      isFallback: true,
      fallbackCode: 'network',
      fallbackReason:
        'GitHub API временно недоступен — загружены реалистичные резервные данные.',
      fetchedAt: Date.now(),
    };
  }
}
