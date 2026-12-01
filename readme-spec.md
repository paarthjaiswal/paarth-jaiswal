Audit this entire repository and create or rewrite `README.md` in the repository root so it works seamlessly for both human readers on GitHub and my automated portfolio website.

---

### Phase 1: Full Codebase Audit & Classification (Do This Before Writing)
Inspect the actual repository files—manifests (`package.json`, `Cargo.toml`, `requirements.txt`, `pom.xml`, `Dockerfile`, etc.), folder structure, entry points, database schemas/models, API routes, configs, `.env.example`, and scripts.

Classify this repo into the archetype that fits best:
1. **Product / Full-Stack Solution** (solves a concrete user, business, or workflow problem)
2. **Learning Project / Systems Build / Emulator / Experiment** (built to explore a concept, architecture, or stack)
3. **Small Utility / CLI / Library / Single-Purpose Tool** (focused tool doing one job cleanly)
4. **AI/ML Pipeline / Data Engineering System** (model training, inference pipeline, or analytics workflow)

Strict grounding rules:
- Base EVERY feature, tech stack item, architecture node, env var, and command strictly on code verified in this repo.
- NEVER invent performance numbers, latency metrics, user counts, or live URLs. If no benchmark numbers exist in code/tests, put verified architectural facts in `benchmarks` instead (e.g., `Spatial Index | PostGIS GIST`, `Runtime | Rust -> WebAssembly`).
- Do NOT modify any source code, config, or test files—only create or update `README.md`.

---

### Phase 2: Hidden Portfolio Metadata Block (Line 1 of `README.md`)
At line 1 of `README.md`, place ONE completely hidden HTML comment block so NOTHING inside it renders in GitHub's Markdown preview:

<!-- PORTFOLIO:META:START
{
  "order": 99,
  "title": "<Clean Project Name>",
  "subtitle": "<Crisp 3-7 word subtitle>",
  "timeframe": "<Month Year or Year from git/project context>",
  "span": "1x1",
  "previewType": "image",
  "skills": ["<3-6 core skills matching the stack>"],
  "techStack": ["<3-6 primary technologies>"],
  "description": "<CHOOSE DYNAMIC FORMAT BELOW>",
  "impactMetric": "<Short <= 8-word verified technical highlight>",
  "roleFit": "<Best-fit engineering role>",
  "architectureFlow": ["<Node 1>", "<Node 2>", "<Node 3>", "<Node 4>"],
  "benchmarks": [
    { "label": "<Verified spec label>", "value": "<Verified value>" },
    { "label": "<Verified spec label>", "value": "<Verified value>" },
    { "label": "<Verified spec label>", "value": "<Verified value>" }
  ],
  "schemaSnippet": "<6-10 lines of the most representative real schema, interface, struct, or pipeline snippet from the codebase, escaped with \\n>"
}
PORTFOLIO:META:END -->

#### Dynamic `"description"` Rules
Pick the format that best fits the repo archetype instead of forcing a Problem/Outcome template:
- **Product / Engineering Solution** → `[{ "label": "Problem", "text": "..." }, { "label": "Outcome", "text": "..." }]` (1 crisp sentence each)
- **Learning Project / Emulator / Experiment** → 1–2 short sentences OR `[{ "label": "Why I Built It", "text": "..." }, { "label": "What I Learned", "bullets": ["...", "..."] }]`
- **Small Utility / CLI / Tool** → Single concise sentence string (`"..."`)
- **AI/ML Pipeline / Research** → Labeled blocks (`Objective` + `Approach` or `Architecture` + `Key Results`, with optional `bullets`)

Allowed `"description"` JSON shapes:
1. Single string: `"One concise sentence or short paragraph."`
2. Array of strings: `["Short line 1.", "Short line 2."]`
3. Array of block objects: `{ "label"?: string, "text"?: string, "bullets"?: string[] }`

Strict metadata rules:
- Keep `"description"` ultra-scannable (roughly 2–4 lines total on a card).
- Do NOT include legacy `"problem"` or `"outcome"` keys, and do NOT add any separate `<!-- PORTFOLIO:... -->` tags outside `PORTFOLIO:META`.
- Output 100% valid JSON (double quotes, no trailing commas, properly escaped `\n`).
- NEVER include double hyphens (`--`) anywhere inside `PORTFOLIO:META` (breaks HTML comments; use `->` or words).
- If `README.md` already has a `PORTFOLIO:META` block, preserve its `"order"`, `"span"`, `"previewType"`, `"playgroundId"`, `"previewImage"`, and `"liveUrl"` unless they are obvious placeholders.
- Omit `"previewImage"` unless preserving an existing custom value (my portfolio auto-loads `<repo-name>.jpg` from Supabase Storage).
- Only include `"liveUrl"` if a real deployed URL is verified in the repo. If a real live URL is present and no prior `previewType` existed, set `"previewType": "iframe"`; otherwise default to `"image"`.

---

### Phase 3: Short, Point-Based GitHub `README.md`
Immediately below `PORTFOLIO:META:END -->`, write a clean, scannable `README.md` (zero hidden comments in the body).

**Strict Style & Length Rules:**
- **Keep it short:** Target **60–100 lines total** (excluding code blocks/env tables).
- **Points over paragraphs:** Do NOT write multi-sentence narrative paragraphs. Use crisp single-line bullets (`**Bold lead-in:** concise point.`) everywhere except a 1–2 sentence intro.
- **No filler:** Skip generic fluff, badges overload, contributing boilerplate, or license boilerplate unless already in the repo.

Use only these 5 compact sections:
1. **Header:** `# <Project Name>` + one-line `>` tagline.
2. **`## Overview`:**
   - 1–2 short sentences explaining what the app does.
   - 2–3 tight bullets tailored to the archetype (**Problem & Why** for products, **Motivation & Takeaways** for learning/systems builds, or **Why It Exists** for utilities).
3. **`## Key Features`:** 4–6 single-line bullets grounded strictly in real modules.
4. **`## Tech Stack & Architecture`:**
   - Compact bullet list of the verified stack (1 line per category, only categories that apply).
   - A small, clean ASCII or Mermaid flow (`4–6 nodes`) showing how data/requests move through the system, followed by 2–3 single-line architectural bullets.
   - Skip the directory tree unless the repo is a monorepo or non-obvious (if included, keep it to <= 8 top-level lines).
5. **`## Run Locally`:**
   - **Prerequisites:** 1-line comma-separated list (only verified runtimes/tools).
   - **Environment Variables:** Compact Markdown table (`Variable | Purpose`) from `.env.example` or code—never real secrets. Omit if none exist.
   - **Commands:** One clean copy-pasteable bash block (`git clone`, install, migrate/build, start) matching the repo's actual scripts.

---

### Phase 4: Verification Summary
After updating `README.md`, print a brief 3-bullet report:
- **Archetype & Description Choice:** Classification and chosen `"description"` format.
- **Validation:** Confirm valid JSON, zero `--` sequences, nothing leaks into GitHub's preview, and the README stays concise and bullet-driven.
- **Manual Check:** Any fields to review before adding the `portfolio` topic (`order`, `span`, `previewType`, `liveUrl`).