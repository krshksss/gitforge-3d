import type { GitHubRepo, GitHubUser } from '../types/github';

interface MockBundle {
  user: GitHubUser;
  repos: GitHubRepo[];
}

const NOW = Date.now();
const daysAgo = (d: number) => new Date(NOW - d * 86_400_000).toISOString();

function makeRepo(
  id: number,
  owner: string,
  name: string,
  description: string,
  language: string | null,
  stargazers_count: number,
  forks_count: number,
  size: number,
  updatedDaysAgo: number,
  topics: string[] = []
): GitHubRepo {
  const iso = daysAgo(updatedDaysAgo);
  return {
    id,
    name,
    full_name: `${owner}/${name}`,
    description,
    html_url: `https://github.com/${owner}/${name}`,
    stargazers_count,
    forks_count,
    watchers_count: stargazers_count,
    open_issues_count: Math.max(2, Math.floor(stargazers_count * 0.015)),
    size,
    language,
    updated_at: iso,
    pushed_at: iso,
    topics,
    fork: false,
    homepage: null,
  };
}

export const CURATED_MOCKS: Record<string, MockBundle> = {
  shadcn: {
    user: {
      login: 'shadcn',
      name: 'shadcn',
      avatar_url: 'https://avatars.githubusercontent.com/u/124599?v=4',
      bio: 'Building design systems, open-source UI primitives, and developer tools at Vercel.',
      followers: 42800,
      following: 210,
      public_repos: 68,
      html_url: 'https://github.com/shadcn',
      location: 'San Francisco, CA',
      company: '@vercel',
      blog: 'https://ui.shadcn.com',
      created_at: '2009-09-08T18:10:00Z',
    },
    repos: [
      makeRepo(101, 'shadcn', 'ui', 'Beautifully designed accessible components that you can copy and paste into your apps.', 'TypeScript', 84200, 5600, 142000, 1, ['react', 'tailwindcss', 'radix-ui', 'design-system']),
      makeRepo(102, 'shadcn', 'taxonomy', 'An open source application built using the new router, server components and everything new in Next.js.', 'TypeScript', 18400, 2900, 38400, 4, ['nextjs', 'prisma', 'typescript']),
      makeRepo(103, 'shadcn', 'next-contentlayer', 'Next.js + Contentlayer + Tailwind CSS starter template for blazing fast MDX blogs.', 'TypeScript', 2450, 420, 12600, 18, ['nextjs', 'mdx']),
      makeRepo(104, 'shadcn', 'reflexjs', 'A styling library for React and Gatsby with instant theme tokens.', 'JavaScript', 1620, 115, 24500, 45, ['react', 'css-in-js']),
      makeRepo(105, 'shadcn', 'next-template', 'A clean Next.js 15 + Tailwind CSS + Radix UI starter template.', 'TypeScript', 3210, 610, 8400, 9, ['template', 'nextjs']),
      makeRepo(106, 'shadcn', 'ui-registry-cli', 'CLI engine for resolving, diffing, and installing open component registries.', 'TypeScript', 4900, 340, 29800, 2, ['cli', 'registry']),
      makeRepo(107, 'shadcn', 'charts-lab', 'Composable data visualization primitives built on Recharts and Tailwind.', 'TypeScript', 6100, 480, 31200, 6, ['charts', 'dataviz']),
      makeRepo(108, 'shadcn', 'theme-studio', 'Interactive color token generator with OKLCH perceptual contrast guarantees.', 'CSS', 2890, 230, 15200, 11, ['css', 'oklch', 'themes']),
      makeRepo(109, 'shadcn', 'ai-blocks', 'Streaming generative UI blocks for AI chat interfaces and tool calls.', 'TypeScript', 5340, 410, 41500, 3, ['ai', 'ui', 'streaming']),
      makeRepo(110, 'shadcn', 'mdx-forge', 'Rust-accelerated MDX compiler and syntax highlighter pipeline.', 'Rust', 1940, 130, 22100, 15, ['rust', 'mdx']),
      makeRepo(111, 'shadcn', 'tailwind-motion', 'Zero-runtime Tailwind animation presets and spring curves.', 'CSS', 3120, 210, 9800, 14, ['tailwindcss', 'animation']),
      makeRepo(112, 'shadcn', 'design-tokens-sync', 'Automated Figma-to-CSS variable synchronization pipeline.', 'Python', 1120, 88, 11400, 28, ['design-tokens', 'python']),
      makeRepo(113, 'shadcn', 'cmdk-showcase', 'Command palette patterns and keyboard navigation blueprints.', 'TypeScript', 2740, 195, 16900, 19, ['cmdk', 'a11y']),
      makeRepo(114, 'shadcn', 'icon-morph', 'Smooth SVG path morphing toolkit for crisp micro-interactions.', 'JavaScript', 1480, 94, 7900, 24, ['svg', 'icons']),
      makeRepo(115, 'shadcn', 'grid-composer', 'Bento layout engine with responsive CSS subgrid presets.', 'TypeScript', 2180, 160, 13200, 7, ['layout', 'css-grid']),
      makeRepo(116, 'shadcn', 'docs-starter', 'Minimalist technical documentation shell with full-text search.', 'MDX', 1850, 290, 18900, 21, ['docs', 'mdx']),
    ],
  },
  torvalds: {
    user: {
      login: 'torvalds',
      name: 'Linus Torvalds',
      avatar_url: 'https://avatars.githubusercontent.com/u/1024025?v=4',
      bio: 'Creator of Linux and Git. Software engineer focused on kernel architecture and performance.',
      followers: 232000,
      following: 0,
      public_repos: 10,
      html_url: 'https://github.com/torvalds',
      location: 'Portland, OR',
      company: 'Linux Foundation',
      blog: 'https://kernel.org',
      created_at: '2011-09-03T15:26:22Z',
    },
    repos: [
      makeRepo(201, 'torvalds', 'linux', 'Linux kernel source tree — powering servers, mobile devices, and supercomputers worldwide.', 'C', 192000, 56400, 4850000, 1, ['linux', 'kernel', 'os', 'c']),
      makeRepo(202, 'torvalds', 'uemacs', 'Random version of microemacs with private customizations and fast terminal editing.', 'C', 1540, 275, 4200, 32, ['editor', 'c']),
      makeRepo(203, 'torvalds', 'subsurface-for-dirk', 'Dive log software for recreational, tech, and free-divers with decompression telemetry.', 'C++', 620, 185, 98400, 18, ['diving', 'qt', 'cpp']),
      makeRepo(204, 'torvalds', 'test-tlb', 'Microbenchmark suite for measuring CPU TLB latency and memory hierarchy behavior.', 'C', 810, 190, 1280, 40, ['benchmark', 'cpu', 'memory']),
      makeRepo(205, 'torvalds', 'pesconvert', 'Utility for inspecting and converting Brother PES embroidery vector formats.', 'C', 390, 82, 2400, 65, ['binary', 'converter']),
      makeRepo(206, 'torvalds', 'git-core-archive', 'Early distributed version control primitives and content-addressable storage objects.', 'C', 12400, 2100, 165000, 12, ['git', 'vcs']),
      makeRepo(207, 'torvalds', 'kernel-sched-sim', 'Scheduler fairness simulation harness for multicore NUMA topologies.', 'C', 3200, 410, 54200, 9, ['scheduler', 'numa']),
      makeRepo(208, 'torvalds', 'rust-for-linux-probes', 'Experimental zero-cost abstraction bindings for kernel drivers.', 'Rust', 4800, 520, 78500, 5, ['rust', 'kernel']),
      makeRepo(209, 'torvalds', 'kbuild-scripts', 'Shell and Makefile tooling for reproducible kernel cross-compilation.', 'Shell', 1920, 340, 24100, 14, ['shell', 'build']),
      makeRepo(210, 'torvalds', 'perf-trace-lab', 'Low-overhead eBPF and hardware performance counter analysis scripts.', 'Python', 2650, 290, 31400, 11, ['perf', 'ebpf']),
    ],
  },
  gaearon: {
    user: {
      login: 'gaearon',
      name: 'Dan Abramov',
      avatar_url: 'https://avatars.githubusercontent.com/u/810438?v=4',
      bio: 'Working on open social protocols, React mental models, and expressive developer tools.',
      followers: 89400,
      following: 174,
      public_repos: 268,
      html_url: 'https://github.com/gaearon',
      location: 'London, UK',
      company: '@bluesky-social',
      blog: 'https://overreacted.io',
      created_at: '2011-05-25T18:18:31Z',
    },
    repos: [
      makeRepo(301, 'gaearon', 'overreacted.io', 'Personal blog by Dan Abramov — deep dives into JavaScript, React, and software craft.', 'JavaScript', 8200, 1620, 48200, 3, ['blog', 'react', 'essays']),
      makeRepo(302, 'gaearon', 'react-hot-loader', 'Tweak React components in real time while preserving local component state.', 'JavaScript', 12400, 1180, 29400, 42, ['react', 'hmr', 'devtools']),
      makeRepo(303, 'gaearon', 'redux-devtools', 'Time-travel debugging and state inspection architecture for Redux applications.', 'TypeScript', 14100, 1340, 42600, 22, ['redux', 'devtools']),
      makeRepo(304, 'gaearon', 'whatthefuck.is', 'A living glossary explaining subtle JavaScript and computer science concepts.', 'MDX', 3920, 280, 14200, 16, ['javascript', 'education']),
      makeRepo(305, 'gaearon', 'react-dnd', 'Drag and Drop for React built on clean HTML5 and touch backends.', 'TypeScript', 21100, 1980, 62400, 19, ['react', 'dnd']),
      makeRepo(306, 'gaearon', 'normalizr', 'Normalizes nested JSON according to a schema for predictable state trees.', 'JavaScript', 21400, 1020, 18900, 58, ['json', 'schema']),
      makeRepo(307, 'gaearon', 'atproto-explorer', 'Interactive inspector for decentralized AT Protocol repositories and lexicons.', 'TypeScript', 4380, 310, 34500, 2, ['atproto', 'bluesky']),
      makeRepo(308, 'gaearon', 'rsc-from-scratch', 'Educational implementation of React Server Components streaming wire format.', 'JavaScript', 6840, 520, 19400, 8, ['rsc', 'react', 'streaming']),
      makeRepo(309, 'gaearon', 'justjavascript', 'Visual mental models for variables, values, prototypes, and mutation in JS.', 'JavaScript', 5120, 390, 22800, 25, ['javascript', 'mental-models']),
      makeRepo(310, 'gaearon', 'flux-react-router-example', 'Classic architectural blueprint demonstrating unidirectional data flow.', 'JavaScript', 2840, 540, 12100, 74, ['flux', 'architecture']),
      makeRepo(311, 'gaearon', 'babel-plugin-react-transform', 'AST transformation pipeline for instrumenting React classes at compile time.', 'JavaScript', 2150, 140, 9400, 61, ['babel', 'ast']),
      makeRepo(312, 'gaearon', 'pdsls-viewer', 'Lightweight browser client for inspecting personal data servers.', 'TypeScript', 1890, 145, 16800, 5, ['atproto', 'typescript']),
      makeRepo(313, 'gaearon', 'react-pure-render', 'Pure render mixins and shallow equality performance primitives.', 'JavaScript', 1640, 110, 5600, 80, ['react', 'performance']),
      makeRepo(314, 'gaearon', 'fiber-visualizer', 'Interactive visualizer for React Fiber reconciliation trees and lanes.', 'TypeScript', 3450, 260, 28900, 12, ['fiber', 'visualizer']),
    ],
  },
  gvanrossum: {
    user: {
      login: 'gvanrossum',
      name: 'Guido van Rossum',
      avatar_url: 'https://avatars.githubusercontent.com/u/2894642?v=4',
      bio: 'Creator of Python. Distinguished Engineer working on faster CPython, static typing, and PEG parsers.',
      followers: 28600,
      following: 4,
      public_repos: 36,
      html_url: 'https://github.com/gvanrossum',
      location: 'Belmont, CA',
      company: 'Microsoft',
      blog: 'https://gvanrossum.github.io',
      created_at: '2012-11-26T17:16:00Z',
    },
    repos: [
      makeRepo(401, 'gvanrossum', 'mypy', 'Optional static typing for Python — blazing-fast type checking across large codebases.', 'Python', 19400, 3100, 112000, 3, ['python', 'typing', 'static-analysis']),
      makeRepo(402, 'gvanrossum', 'pegen', 'Experimental PEG parser generator powering modern Python grammar.', 'Python', 2950, 290, 18400, 15, ['parser', 'peg', 'python']),
      makeRepo(403, 'gvanrossum', 'patma', 'Structural pattern matching reference implementation and PEP 634 prototypes.', 'Python', 1480, 140, 14200, 28, ['pattern-matching', 'pep']),
      makeRepo(404, 'gvanrossum', 'faster-cpython-ideas', 'Architectural blueprints for tier-2 optimizing JIT and adaptive bytecode.', 'C', 4120, 360, 64500, 4, ['cpython', 'jit', 'performance']),
      makeRepo(405, 'gvanrossum', '500lines', 'Web crawler and async event loop architecture explained in 500 lines of Python.', 'Python', 3180, 490, 21200, 44, ['asyncio', 'architecture']),
      makeRepo(406, 'gvanrossum', 'gvanrossum.github.io', 'Essays on Python history, language design philosophy, and engineering craft.', 'HTML', 1290, 180, 16800, 19, ['blog', 'python']),
      makeRepo(407, 'gvanrossum', 'old-demos', 'Historical Python 0.9 / 1.x scripts and classic standard library experiments.', 'Python', 1640, 210, 9400, 62, ['history', 'python']),
      makeRepo(408, 'gvanrossum', 'typeshed-stubs', 'Standard library type annotations and protocol definitions.', 'Python', 2410, 320, 34900, 9, ['typing', 'stubs']),
      makeRepo(409, 'gvanrossum', 'bytecode-lab', 'CPython bytecode disassembler and adaptive specialization profiler.', 'C', 1980, 175, 29100, 7, ['bytecode', 'c']),
      makeRepo(410, 'gvanrossum', 'async-tasks-spec', 'Structured concurrency TaskGroup design experiments.', 'Python', 1350, 125, 11800, 22, ['asyncio', 'concurrency']),
      makeRepo(411, 'gvanrossum', 'type-inference-notes', 'Gradual typing soundness and generics variance research.', 'Markdown', 920, 84, 7200, 31, ['type-theory']),
      makeRepo(412, 'gvanrossum', 'shell-benchmarks', 'Cross-version Python performance benchmarking harness.', 'Shell', 870, 96, 8600, 14, ['benchmarks', 'shell']),
    ],
  },
};

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function getMockProfile(username: string): MockBundle {
  const key = username.trim().toLowerCase();
  if (CURATED_MOCKS[key]) {
    return CURATED_MOCKS[key];
  }

  // Deterministic procedural generator for any arbitrary handle
  const seed = hashString(key || 'cyberdev');
  const langs = ['TypeScript', 'Python', 'Rust', 'JavaScript', 'Go', 'C++', 'CSS', 'Shell'];
  const prefixes = [
    'neon', 'quantum', 'hyper', 'synth', 'vector', 'pulse', 'orbit', 'forge',
    'cyber', 'flux', 'nexus', 'prism', 'atlas', 'nova', 'aero', 'matrix',
  ];
  const suffixes = [
    'engine', 'studio', 'cli', 'core', 'ui', 'runtime', 'mesh', 'kit',
    'sdk', 'lab', 'cloud', 'protocol', 'viz', 'graph', 'os', 'agent',
  ];
  const descriptions = [
    'High-throughput reactive engine designed for real-time telemetry and visualization.',
    'Modular developer toolkit with zero-config workflows and blazing-fast builds.',
    'Distributed architecture primitives with fault-tolerant consensus and metrics.',
    'Next-generation interactive UI components with fluid spring physics.',
    'Automated neural pipeline and edge inference accelerator.',
    'Low-latency WebGL shader playground and procedural geometry generator.',
  ];

  const repoCount = 14 + (seed % 10);
  const dominantLang = langs[seed % langs.length];
  const repos: GitHubRepo[] = [];

  for (let i = 0; i < repoCount; i++) {
    const rSeed = hashString(`${key}-${i}`);
    const lang = i % 3 === 0 ? dominantLang : langs[rSeed % langs.length];
    const name = `${prefixes[(rSeed + i) % prefixes.length]}-${suffixes[(rSeed >> 3) % suffixes.length]}`;
    const stars = Math.floor(Math.pow((rSeed % 100) / 10, 3.1) * (i === 0 ? 12 : 2.4)) + 18;
    const forks = Math.max(3, Math.floor(stars * (0.1 + ((rSeed % 20) / 100))));
    const size = 2400 + (rSeed % 120000);
    const updated = 1 + (rSeed % 90);
    repos.push(
      makeRepo(
        1000 + i,
        username,
        name,
        descriptions[rSeed % descriptions.length],
        lang,
        stars,
        forks,
        size,
        updated,
        [lang.toLowerCase(), 'open-source', 'gitforge']
      )
    );
  }

  repos.sort((a, b) => b.stargazers_count - a.stargazers_count);

  const totalStars = repos.reduce((acc, r) => acc + r.stargazers_count, 0);

  return {
    user: {
      login: username,
      name: username.charAt(0).toUpperCase() + username.slice(1),
      avatar_url: `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(username)}&backgroundColor=0f172a`,
      bio: `Full-stack architect & open-source creator specializing in ${dominantLang} systems and interactive software.`,
      followers: Math.max(120, Math.floor(totalStars * 0.42)),
      following: 48 + (seed % 140),
      public_repos: repoCount + (seed % 25),
      html_url: `https://github.com/${username}`,
      location: 'Neo-Tokyo / Cyberspace',
      company: 'GitForge Labs',
      blog: '',
      created_at: daysAgo(900 + (seed % 2400)),
    },
    repos,
  };
}
