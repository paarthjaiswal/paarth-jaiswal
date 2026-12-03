<!-- PORTFOLIO:META:START
{
  "order": 99,
  "title": "Dynamic Engineering Portfolio",
  "subtitle": "Sanity CMS + GitHub GraphQL Portfolio",
  "timeframe": "Dec 2026",
  "span": "1x1",
  "previewType": "iframe",
  "skills": ["TypeScript", "React", "Vite", "Tailwind CSS", "Express", "GraphQL"],
  "techStack": ["React 19", "TypeScript", "Sanity", "GitHub GraphQL", "Tailwind CSS v4", "Express"],
  "description": [
    {
      "label": "Problem",
      "text": "Static developer portfolios require manual redeploys whenever repositories, skills, or certifications change."
    },
    {
      "label": "Outcome",
      "text": "Built a dual-source portfolio combining Sanity Studio for profile/skills/credentials with a GitHub GraphQL API that auto-ingests project specs and Supabase previews."
    }
  ],
  "impactMetric": "Zero-redeploy Sanity + GitHub README sync",
  "roleFit": "Full-Stack & Systems Engineer",
  "architectureFlow": [
    "GitHub Repos + READMEs",
    "Vercel /api/projects",
    "Sanity Content Lake",
    "React Bento UI + Playgrounds"
  ],
  "benchmarks": [
    { "label": "API Cache", "value": "s-maxage=300 / SWR 3600s" },
    { "label": "Viewport Scale", "value": "1440x900 -> Bento 16:10" },
    { "label": "Data Sources", "value": "Sanity GROQ + GitHub GraphQL" }
  ],
  "schemaSnippet": "export interface ProjectItem {\n  id: string;\n  span: '2x2' | '2x1' | '1x1';\n  previewType?: 'playground' | 'iframe' | 'image';\n  descriptionBlocks: ProjectDescriptionBlock[];\n  techSpec: ProjectTechSpec;\n}"
}
PORTFOLIO:META:END -->

# Dynamic Engineering Portfolio

> Sanity-backed profile, skills, and credentials paired with a GitHub GraphQL project ingestion pipeline.

## Overview

A full-stack engineering portfolio that renders profile copy, categorized skills, and verifiable credentials from Sanity Studio while dynamically discovering and parsing portfolio repositories from GitHub.

- **Single source of truth:** Project cards read structured metadata directly from each repository's `README.md` without duplicating content in a database.
- **Zero-redeploy updates:** Adding the `portfolio` topic to a GitHub repo or publishing in Sanity updates the live site automatically.
- **Built-in resilience:** Gracefully falls back from Supabase Storage screenshots to GitHub OpenGraph images, and from Sanity to local Express seed endpoints when `VITE_SANITY_PROJECT_ID` is unset.

## Key Features

- **Skill-to-Proof Matrix:** Cross-filters projects and credentials in real time by clicking any skill chip or pressing `Cmd/Ctrl+K`.
- **2-Column Masonry Bento Grid:** Groups `1x1` cards into independent vertical stacks alongside full-width `2x1`/`2x2` projects with per-card and master `Specs` toggles.
- **Scaled Live Iframe Previews:** Renders `1440x900` desktop live demos proportionally inside `16:10` cards using `ResizeObserver` and click-to-interact scroll locking.
- **Interactive Systems Playgrounds:** Includes 5 client-side interactive demos (CHIP-8, PostGIS Rents map, Shop-Floor OEE sparkline, CSLR pose viewer, and MCP/EvalIQ).
- **Read-Only Credentials Vault & PDF Resume:** Displays Sanity-managed `pdf`, `link`, `both`, and `none` credentials alongside a client-side `%PDF-1.4` resume generator fallback.

## Tech Stack & Architecture

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion, Lucide React.
- **CMS & Storage:** Sanity Studio v6 (`@sanity/client`, GROQ), Supabase Storage (`project-preview` bucket).
- **Backend & Automation:** Express (`server.ts`), Vercel Serverless Functions (`api/projects.ts`), GitHub GraphQL API, Playwright screenshot cron workflow.

```
Sanity Content Lake (Profile, Skills,Certs) ──┐
                                              ├──▶ portfolioApi.ts ──▶ React Bento UI
GitHub GraphQL +README Meta ──▶/api/projects ┘          ▲
                                                         │
Playwright Action ──▶ Supabase Storage (<repo>.jpg) ─────┘
```

- **Serverless + Local Parity:** `server.ts` serves local Express APIs and Vite middleware while sharing `fetchGitHubProjectsResponse()` directly with `api/projects.ts`.
- **Normalized Descriptions:** `api/projects.ts` maps `PORTFOLIO:META` JSON (`description`, `architectureFlow`, `benchmarks`, `schemaSnippet`) with fallbacks to legacy `PORTFOLIO:*` markers.
- **Workspace Layout:** `src/` (React app), `api/` (Vercel functions), `server/` (fallback store), `scripts/` (Playwright capture), `studio-paarthjaiswal/` (Sanity Studio).

## Run Locally

**Prerequisites:** Node.js 22+, npm

| Variable | Purpose |
| --- | --- |
| `VITE_SANITY_PROJECT_ID` | Sanity project ID (omitting falls back to `/api/*` seed data) |
| `VITE_SANITY_DATASET` | Sanity dataset name (defaults to `production`) |
| `GITHUB_TOKEN` | GitHub PAT for `/api/projects` GraphQL repository search |
| `SUPABASE_URL` | Supabase project URL for `<repo>.jpg` preview posters |
| `SUPABASE_STORAGE_BUCKET` | Public Storage bucket name (defaults to `project-preview`) |

```bash
git clone https://github.com/paarthjaiswal/portfolio.git
cd portfolio
npm install --legacy-peer-deps
npm run dev
```
