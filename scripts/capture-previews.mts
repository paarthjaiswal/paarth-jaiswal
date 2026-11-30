import { chromium } from "playwright";
import { createClient } from "@supabase/supabase-js";

interface GitHubRepo {
  name: string;
  homepage: string | null;
  default_branch: string;
  topics?: string[];
}

interface PortfolioProject {
  id: string;
  url: string;
}

const GITHUB_USERNAME = process.env.GITHUB_OWNER;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!GITHUB_USERNAME || !SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  throw new Error("Missing required environment variables (GITHUB_OWNER, SUPABASE_URL, SUPABASE_SERVICE_KEY)");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function getPortfolioProjects(): Promise<PortfolioProject[]> {
  const res = await fetch(
    `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        ...(process.env.GITHUB_TOKEN && {
          Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        }),
      },
    }
  );

  if (!res.ok) {
    throw new Error(`GitHub API failed with status ${res.status}`);
  }

  const repos = (await res.json()) as GitHubRepo[];
  const portfolioRepos = repos.filter((r) => r.topics?.includes("portfolio"));

  const projects: PortfolioProject[] = [];

  for (const repo of portfolioRepos) {
    let liveUrl = repo.homepage?.trim() || "";

    // Fallback: extract liveUrl from PORTFOLIO:META comment in README.md
    if (!liveUrl) {
      const readmeRes = await fetch(
        `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${repo.name}/${repo.default_branch}/README.md`
      );
      if (readmeRes.ok) {
        const md = await readmeRes.text();
        const match = md.match(/<!--\s*PORTFOLIO:META\s*([\s\S]*?)-->/);
        if (match) {
          try {
            const meta = JSON.parse(match[1]) as { liveUrl?: string; demoUrl?: string };
            liveUrl = meta.liveUrl || meta.demoUrl || "";
          } catch {
            // Ignore malformed JSON in README metadata
          }
        }
      }
    }

    if (liveUrl.startsWith("http")) {
      projects.push({ id: repo.name, url: liveUrl });
    }
  }

  return projects;
}

async function main(): Promise<void> {
  const projects = await getPortfolioProjects();
  console.log(`Found ${projects.length} portfolio projects:`, projects);

  if (projects.length === 0) return;

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });

  for (const project of projects) {
    const page = await context.newPage();
    try {
      console.log(`Capturing ${project.id} -> ${project.url}`);
      await page.goto(project.url, { waitUntil: "networkidle", timeout: 45000 });
      await page.waitForTimeout(2500);

      const buffer = await page.screenshot({ type: "jpeg", quality: 85 });

      const { error } = await supabase.storage
        .from("project-previews")
        .upload(`${project.id}.jpg`, buffer, {
          contentType: "image/jpeg",
          upsert: true,
        });

      if (error) throw error;
      console.log(`Uploaded ${project.id}.jpg`);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Failed capturing ${project.id}:`, message);
    } finally {
      await page.close();
    }
  }

  await browser.close();
}

main();