import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { fetchGitHubProjectsResponse } from './api/projects.ts';
import {
  CERTIFICATION_COLUMNS,
  CREDENTIAL_RECORDS,
  PROFILE_RECORD,
  PROJECT_RECORDS,
  SKILL_CATEGORIES_RECORDS,
  TELEMETRY_RECORD,
} from './server/portfolioStore.ts';
import type {
  CertificationsApiResponse,
  PortfolioBundle,
  ProfileApiResponse,
  ProjectsApiResponse,
  SkillsApiResponse,
  TelemetryApiResponse,
} from './src/types/portfolio.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function sanitizeFilterParam(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 64) return null;
  return trimmed;
}

function buildSkillsResponse(search?: string | null): SkillsApiResponse {
  const normalized = search?.toLowerCase() ?? null;
  const categories = normalized
    ? SKILL_CATEGORIES_RECORDS.map((cat) => ({
        ...cat,
        skills: cat.skills.filter((s) => s.toLowerCase().includes(normalized)),
      })).filter((cat) => cat.skills.length > 0)
    : SKILL_CATEGORIES_RECORDS;

  return {
    section: {
      eyebrow: 'Interactive Proof Filter',
      heading: 'Skill-to-Proof Matrix',
      helperText:
        'Select any technology to highlight matching projects and credentials.',
    },
    categories,
    fetchedAt: new Date().toISOString(),
  };
}

function buildProjectsResponse(skill?: string | null): ProjectsApiResponse {
  const normalized = skill?.toLowerCase() ?? null;
  const items = normalized
    ? PROJECT_RECORDS.filter((project) =>
        project.skills.some((s) => s.toLowerCase() === normalized)
      )
    : PROJECT_RECORDS;

  return {
    section: {
      eyebrow: 'Interactive Systems & Product Architecture',
      heading: 'Flagship Engineering Work',
    },
    items,
    fetchedAt: new Date().toISOString(),
  };
}

function buildCertificationsResponse(
  skill?: string | null
): CertificationsApiResponse {
  const normalized = skill?.toLowerCase() ?? null;
  const items = normalized
    ? CREDENTIAL_RECORDS.filter((cred) =>
        cred.skills.some((s) => s.toLowerCase() === normalized)
      )
    : CREDENTIAL_RECORDS;

  return {
    section: {
      eyebrow: 'Verified Credentials & Milestones Ledger',
      heading: 'Certifications & Engineering Milestones',
      recordCountLabel: `${items.length} verified records`,
    },
    columns: CERTIFICATION_COLUMNS,
    items,
    fetchedAt: new Date().toISOString(),
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  // Public read-only portfolio API endpoints
  app.get('/api/profile', (_req, res) => {
    const payload: ProfileApiResponse = {
      profile: PROFILE_RECORD,
      fetchedAt: new Date().toISOString(),
    };
    res.setHeader('Cache-Control', 'no-store');
    res.json(payload);
  });

  app.get('/api/skills', (req, res) => {
    const search = sanitizeFilterParam(req.query.search);
    res.setHeader('Cache-Control', 'no-store');
    res.json(buildSkillsResponse(search));
  });

  app.get('/api/projects', async (req, res) => {
    const skill = sanitizeFilterParam(req.query.skill);
    try {
      const payload = await fetchGitHubProjectsResponse(skill);
      res.setHeader(
        'Cache-Control',
        's-maxage=300, stale-while-revalidate=3600'
      );
      res.json(payload);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to fetch portfolio projects from GitHub.';
      console.warn('[/api/projects] GitHub GraphQL fallback:', message);
      res.setHeader('Cache-Control', 'no-store');
      res.status(502).json({
        error: message,
        section: {
          eyebrow: 'Interactive Systems & Product Architecture',
          heading: 'Flagship Engineering Work',
        },
        items: [],
        fetchedAt: new Date().toISOString(),
      });
    }
  });

  app.get('/api/certifications', (req, res) => {
    const skill = sanitizeFilterParam(req.query.skill);
    res.setHeader('Cache-Control', 'no-store');
    res.json(buildCertificationsResponse(skill));
  });

  app.get('/api/telemetry', (_req, res) => {
    const totalSkills = SKILL_CATEGORIES_RECORDS.reduce(
      (sum, cat) => sum + cat.skills.length,
      0
    );
    const payload: TelemetryApiResponse = {
      telemetry: {
        ...TELEMETRY_RECORD,
        syncedAt: new Date().toISOString(),
      },
      indexedCounts: {
        skillCategories: SKILL_CATEGORIES_RECORDS.length,
        skills: totalSkills,
        projects: PROJECT_RECORDS.length,
        certifications: CREDENTIAL_RECORDS.length,
      },
      fetchedAt: new Date().toISOString(),
    };
    res.setHeader('Cache-Control', 'no-store');
    res.json(payload);
  });

  app.get('/api/portfolio', (_req, res) => {
    const now = new Date().toISOString();
    const payload: PortfolioBundle = {
      profile: PROFILE_RECORD,
      telemetry: {
        ...TELEMETRY_RECORD,
        syncedAt: now,
      },
      skills: buildSkillsResponse(null),
      projects: buildProjectsResponse(null),
      certifications: buildCertificationsResponse(null),
      fetchedAt: now,
    };
    res.setHeader('Cache-Control', 'no-store');
    res.json(payload);
  });

  // Explicit 404 for unknown API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
