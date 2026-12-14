# GitForge 3D

Interactive 3D GitHub profile visualizer that transforms any GitHub account into a living architectural scale model (`STUDIO MODEL`) or nocturnal radar telemetry grid (`TACTICAL CAD`), complete with **VS BATTLE** dual-city arena and a shareable **README Badge & Technical Passport**.

## Features

- **STUDIO MODEL (Default)** — Teenage Engineering / Braun industrial design aesthetic with `#EAECEF` studio cyclorama, `2048×2048` soft shadows (`PCFSoftShadowMap`), matte white ABS, brushed anodized aluminum, and translucent acrylic prototypes.
- **TACTICAL CAD** — Nocturnal `#050608` polar radar grid, rotating sweep beam that illuminates building `EdgesGeometry` vector edges, amber `#FFB000` top-3 priority targets, selective Bloom, and live camera coordinate telemetry.
- **VS BATTLE Arena** — Compare two GitHub profiles side-by-side (`/?p1=torvalds&p2=gvanrossum`) across 4 metrics with energy tug-of-war streams and a 3D `WINNER` crown.
- **URL Routing** — Direct deep-links: `/?user=torvalds` skips the landing screen and builds the 3D city immediately.
- **README Badge & Share** — Generate high-resolution 2× Retina PNG cards (`STUDIO MODEL` or `TACTICAL CAD`) and ready-to-copy Markdown snippets.
- **Performance Presets (`ULTRA / MEDIUM / LITE`)** — Live switching without reloading the WebGL scene, `InstancedMesh` batching, and automatic GPU resource cleanup.
- **GitHub API + Optional Token** — Works out-of-the-box with automatic fallback, plus optional personal GitHub Token (`localStorage` or `VITE_GITHUB_TOKEN`) for 5,000 req/h.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

Import this repository in [Vercel](https://vercel.com/new) (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`). `vercel.json` is preconfigured for SPA rewrites and immutable asset caching.
