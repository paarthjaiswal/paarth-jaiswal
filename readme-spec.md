Scan this entire repository (source files, package/build manifests, configs, and existing docs) and create or update `README.md` in the repository root.

### Requirements
1. Base every claim strictly on actual files and code in this repository—never invent features, metrics, or live URLs.
2. Include these exact HTML comment markers so my portfolio API can parse the file automatically:

<!-- PORTFOLIO:START -->
Write a sharp, 2-3 sentence technical overview of what this project does, the core problem it solves, and the main architecture/tech choices. No markdown headings, badges, or bullet lists inside this block.
<!-- PORTFOLIO:END -->

<!-- PORTFOLIO:HIGHLIGHTS:START -->
- **Highlight 1:** Concise technical achievement or core feature verified in code
- **Highlight 2:** Key architectural decision, database/API design, or performance detail
- **Highlight 3:** Deployment, tooling, or developer-experience detail
<!-- PORTFOLIO:HIGHLIGHTS:END -->

3. Below those blocks, organize the rest of `README.md` cleanly for human visitors on GitHub with:
   - Project title and one-line subtitle
   - Tech Stack (grounded in actual dependencies)
   - Architecture / Key Features
   - Local Setup & Run Instructions (verified against real scripts/commands)
4. Do NOT modify any source code, configs, or tests—only create or update `README.md`.