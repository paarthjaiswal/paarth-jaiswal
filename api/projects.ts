import type {
  PlaygroundKind,
  ProjectDescriptionBlock,
  ProjectItem,
  ProjectsApiResponse,
} from '../src/types/portfolio.ts';

interface VercelLikeRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
}

interface VercelLikeResponse {
  status: (code: number) => VercelLikeResponse;
  setHeader: (name: string, value: string) => VercelLikeResponse;
  json: (body: unknown) => void;
}

interface GitHubGraphQLResponse {
  data?: {
    search?: {
      nodes?: Array<GitHubRepoNode | null>;
    };
  };
  errors?: Array<{ message: string }>;
}

interface GitHubRepoNode {
  id: string;
  name: string;
  nameWithOwner: string;
  description: string | null;
  url: string;
  homepageUrl: string | null;
  openGraphImageUrl: string;
  usesCustomOpenGraphImage: boolean;
  updatedAt: string;
  defaultBranchRef?: {
    name?: string | null;
    target?: {
      abbreviatedOid?: string;
    } | null;
  } | null;
  repositoryTopics?: {
    nodes?: Array<{
      topic?: {
        name?: string;
      } | null;
    } | null>;
  } | null;
  readmeUpper?: { text?: string | null } | null;
  readmeLower?: { text?: string | null } | null;
}

interface PortfolioMetaBlock {
  order?: unknown;
  title?: unknown;
  subtitle?: unknown;
  timeframe?: unknown;
  span?: unknown;
  previewType?: unknown;
  playgroundId?: unknown;
  previewImage?: unknown;
  skills?: unknown;
  techStack?: unknown;
  liveUrl?: unknown;
  roleFit?: unknown;
  description?: unknown;
  problem?: unknown;
  outcome?: unknown;
  impactMetric?: unknown;
  architectureFlow?: unknown;
  benchmarks?: unknown;
  schemaSnippet?: unknown;
}

const GITHUB_GRAPHQL_ENDPOINT = 'https://api.github.com/graphql';
const GITHUB_SEARCH_QUERY = 'user:paarthjaiswal topic:portfolio fork:false';

const PORTFOLIO_REPOS_GRAPHQL = `
  query PortfolioProjects($query: String!) {
    search(query: $query, type: REPOSITORY, first: 30) {
      nodes {
        ... on Repository {
          id
          name
          nameWithOwner
          description
          url
          homepageUrl
          openGraphImageUrl
          usesCustomOpenGraphImage
          updatedAt
          defaultBranchRef {
            name
            target {
              ... on Commit {
                abbreviatedOid
              }
            }
          }
          repositoryTopics(first: 12) {
            nodes {
              topic {
                name
              }
            }
          }
          readmeUpper: object(expression: "HEAD:README.md") {
            ... on Blob {
              text
            }
          }
          readmeLower: object(expression: "HEAD:readme.md") {
            ... on Blob {
              text
            }
          }
        }
      }
    }
  }
`;

function safeString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value.trim() : fallback;
}

function safeStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => safeString(item)).filter(Boolean);
}

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```[a-zA-Z0-9_-]*\s*\r?\n([\s\S]*?)\r?\n```$/);
  return match ? match[1].trim() : trimmed;
}

function extractMarker(readme: string, markerName: string): string | null {
  if (!readme) return null;
  const escaped = markerName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const startEndRegex = new RegExp(
    `<!--\\s*PORTFOLIO:${escaped}:START\\s*-->([\\s\\S]*?)<!--\\s*PORTFOLIO:${escaped}:END\\s*-->`,
    'i'
  );
  const startEndMatch = readme.match(startEndRegex);
  if (startEndMatch?.[1] !== undefined) {
    return startEndMatch[1].trim();
  }

  const singleCommentStartEndRegex = new RegExp(
    `<!--\\s*PORTFOLIO:${escaped}:START(?:\\s*:|\\s+)([\\s\\S]*?)PORTFOLIO:${escaped}:END\\s*-->`,
    'i'
  );
  const singleCommentMatch = readme.match(singleCommentStartEndRegex);
  if (singleCommentMatch?.[1] !== undefined) {
    return singleCommentMatch[1].trim();
  }

  const openCloseRegex = new RegExp(
    `<!--\\s*PORTFOLIO:${escaped}\\s*-->([\\s\\S]*?)<!--\\s*\\/PORTFOLIO:${escaped}\\s*-->`,
    'i'
  );
  const openCloseMatch = readme.match(openCloseRegex);
  if (openCloseMatch?.[1] !== undefined) {
    return openCloseMatch[1].trim();
  }

  const inlineRegex = new RegExp(
    `<!--\\s*PORTFOLIO:${escaped}(?:\\s*:|\\s+)([\\s\\S]*?)-->`,
    'i'
  );
  const inlineMatch = readme.match(inlineRegex);
  if (inlineMatch?.[1] !== undefined) {
    return inlineMatch[1].trim();
  }

  return null;
}

function extractFallbackOverview(readme: string): string | null {
  if (!readme) return null;
  const match = readme.match(
    /<!--\s*PORTFOLIO:START\s*-->([\s\S]*?)<!--\s*PORTFOLIO:END\s*-->/i
  );
  return match?.[1] ? match[1].trim() : null;
}

function parseMetaBlock(readme: string, repoName: string): PortfolioMetaBlock {
  const raw = extractMarker(readme, 'META');
  if (!raw) return {};
  try {
    const cleaned = stripCodeFences(raw);
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      console.warn(
        `[/api/projects] PORTFOLIO:META in "${repoName}" must be a JSON object.`
      );
      return {};
    }
    return parsed as PortfolioMetaBlock;
  } catch (error) {
    console.warn(
      `[/api/projects] Failed to parse PORTFOLIO:META JSON for "${repoName}":`,
      error instanceof Error ? error.message : error
    );
    return {};
  }
}

function parseArchitecture(readme: string): string[] {
  const raw = extractMarker(readme, 'ARCHITECTURE');
  if (!raw) return [];
  const cleaned = stripCodeFences(raw);

  try {
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => safeString(item)).filter(Boolean);
    }
  } catch {
    // Fall back to arrow or line parsing
  }

  if (cleaned.includes('->') || cleaned.includes('→')) {
    return cleaned
      .split(/->|→/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  return cleaned
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•]\s*/, '').trim())
    .filter(Boolean);
}

function parseBenchmarks(readme: string): { label: string; value: string }[] {
  const raw = extractMarker(readme, 'BENCHMARKS');
  if (!raw) return [];
  const cleaned = stripCodeFences(raw);

  try {
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed)) {
      return parsed
        .map((item) => ({
          label: safeString((item as { label?: unknown })?.label),
          value: safeString((item as { value?: unknown })?.value),
        }))
        .filter((b) => Boolean(b.label && b.value));
    }
  } catch {
    // Fall back to line-based parsing
  }

  return cleaned
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•]\s*/, '').replace(/\*\*/g, '').trim())
    .map((line) => {
      const separator = line.includes('|') ? '|' : ':';
      const idx = line.indexOf(separator);
      if (idx === -1) return null;
      const label = line.slice(0, idx).trim();
      const value = line.slice(idx + 1).trim();
      return label && value ? { label, value } : null;
    })
    .filter((b): b is { label: string; value: string } => b !== null);
}

function normalizeSpan(value: unknown): '2x2' | '2x1' | '1x1' {
  const s = safeString(value);
  if (s === '2x2' || s === '2x1' || s === '1x1') return s;
  return '1x1';
}

function normalizePlaygroundId(value: unknown): PlaygroundKind | null {
  const s = safeString(value);
  if (s === 'mcp') return 'mcp_evaliq';
  if (
    s === 'chip8' ||
    s === 'rents' ||
    s === 'shopfloor' ||
    s === 'cslr' ||
    s === 'mcp_evaliq'
  ) {
    return s;
  }
  return null;
}

function extractHostname(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  try {
    const withProtocol = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : `https://${rawUrl}`;
    return new URL(withProtocol).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function isPortfolioOwnDomain(
  liveUrl: string | undefined,
  requestHost?: string | null
): boolean {
  const targetHost = extractHostname(liveUrl);
  if (!targetHost) return false;

  const selfHosts = new Set<string>(
    [
      extractHostname(process.env.APP_URL),
      extractHostname(process.env.VERCEL_URL),
      extractHostname(process.env.VERCEL_PROJECT_PRODUCTION_URL),
      extractHostname(requestHost),
    ].filter((h): h is string => Boolean(h))
  );

  return selfHosts.has(targetHost);
}

function resolvePreviewImageUrl(
  rawPreviewImage: unknown,
  repo: GitHubRepoNode
): string | undefined {
  const previewImage = safeString(rawPreviewImage);
  const nameWithOwner =
    safeString(repo.nameWithOwner) || `paarthjaiswal/${repo.name}`;
  const branch = safeString(repo.defaultBranchRef?.name) || 'main';

  if (previewImage) {
    if (/^https?:\/\//i.test(previewImage)) {
      return previewImage;
    }

    if (previewImage.startsWith('repo:')) {
      const repoPath = previewImage
        .slice('repo:'.length)
        .replace(/^\.?\//, '');
      return `https://raw.githubusercontent.com/${nameWithOwner}/${branch}/${repoPath}`;
    }

    const supabaseUrl = safeString(process.env.SUPABASE_URL).replace(/\/+$/, '');
    const supabaseBucket = safeString(process.env.SUPABASE_STORAGE_BUCKET).replace(
      /^\/+|\/+$/g,
      ''
    );

    if (supabaseUrl && supabaseBucket) {
      return `${supabaseUrl}/storage/v1/object/public/${supabaseBucket}/${previewImage.replace(
        /^\/+/,
        ''
      )}`;
    }

    return `https://raw.githubusercontent.com/${nameWithOwner}/${branch}/${previewImage.replace(
      /^\.?\//,
      ''
    )}`;
  }

  return safeString(repo.openGraphImageUrl) || undefined;
}

function normalizePreviewType(
  value: unknown,
  playgroundType: PlaygroundKind | null,
  liveUrl: string | undefined,
  previewImageUrl: string | undefined,
  requestHost?: string | null
): 'playground' | 'iframe' | 'image' | undefined {
  const s = safeString(value);
  if (s === 'playground' || s === 'iframe' || s === 'image') {
    return s;
  }
  if (playgroundType) return 'playground';
  if (liveUrl && !isPortfolioOwnDomain(liveUrl, requestHost)) return 'iframe';
  if (previewImageUrl) return 'image';
  return undefined;
}

function normalizeDescriptionBlocks(
  meta: PortfolioMetaBlock,
  fallbackProblem: string,
  fallbackOutcome: string,
  repoDescription: string
): ProjectDescriptionBlock[] {
  const blocks: ProjectDescriptionBlock[] = [];

  if (typeof meta.description === 'string') {
    const trimmed = meta.description.trim();
    if (trimmed) {
      for (const paragraph of trimmed.split(/\n\n+/)) {
        const text = paragraph.trim();
        if (text) blocks.push({ text });
      }
    }
  } else if (Array.isArray(meta.description)) {
    for (const item of meta.description) {
      if (typeof item === 'string') {
        const text = item.trim();
        if (text) blocks.push({ text });
      } else if (item && typeof item === 'object' && !Array.isArray(item)) {
        const rawObj = item as {
          label?: unknown;
          text?: unknown;
          bullets?: unknown;
          items?: unknown;
        };
        const label = safeString(rawObj.label) || undefined;
        const text = safeString(rawObj.text) || undefined;
        const rawBullets = Array.isArray(rawObj.bullets)
          ? rawObj.bullets
          : Array.isArray(rawObj.items)
          ? rawObj.items
          : [];
        const bullets = safeStringList(rawBullets);
        if (text || bullets.length > 0) {
          blocks.push({
            ...(label ? { label } : {}),
            ...(text ? { text } : {}),
            ...(bullets.length > 0 ? { bullets } : {}),
          });
        }
      }
    }
  }

  if (blocks.length === 0) {
    if (fallbackProblem) {
      blocks.push({ label: 'Problem', text: fallbackProblem });
    }
    if (fallbackOutcome) {
      blocks.push({ label: 'Outcome', text: fallbackOutcome });
    }
    if (blocks.length === 0 && repoDescription.trim()) {
      blocks.push({ text: repoDescription.trim() });
    }
  }

  return blocks;
}

function flattenDescriptionBlocks(blocks: ProjectDescriptionBlock[]): string {
  return blocks
    .map((block) => {
      const parts: string[] = [];
      if (block.text) parts.push(block.text);
      if (block.bullets && block.bullets.length > 0) {
        parts.push(block.bullets.join('; '));
      }
      const content = parts.join(' ');
      if (!content) return '';
      return block.label ? `${block.label}: ${content}` : content;
    })
    .filter(Boolean)
    .join(' ');
}

function mapRepoToProject(
  repo: GitHubRepoNode,
  requestHost?: string | null
): { project: ProjectItem; order: number; updatedAtMs: number } {
  const readme = repo.readmeUpper?.text ?? repo.readmeLower?.text ?? '';
  const meta = parseMetaBlock(readme, repo.name);

  const topics = (repo.repositoryTopics?.nodes ?? [])
    .map((node) => safeString(node?.topic?.name))
    .filter((topic) => Boolean(topic) && topic.toLowerCase() !== 'portfolio');

  const metaSkills = safeStringList(meta.skills);
  const metaTechStack = safeStringList(meta.techStack);
  const skills =
    metaSkills.length > 0
      ? metaSkills
      : metaTechStack.length > 0
      ? metaTechStack
      : topics;
  const stackTags = metaTechStack.length > 0 ? metaTechStack : skills;

  const playgroundType = normalizePlaygroundId(meta.playgroundId);
  const liveUrl = safeString(meta.liveUrl) || safeString(repo.homepageUrl) || undefined;
  const previewImageUrl = resolvePreviewImageUrl(meta.previewImage, repo);
  const previewType = normalizePreviewType(
    meta.previewType,
    playgroundType,
    liveUrl,
    previewImageUrl,
    requestHost
  );

  const problem =
    safeString(meta.problem) || safeString(extractMarker(readme, 'PROBLEM'));
  const explicitOutcome =
    safeString(meta.outcome) ||
    safeString(extractMarker(readme, 'OUTCOME')) ||
    safeString(extractFallbackOverview(readme));
  const repoDescription = safeString(repo.description);
  const descriptionBlocks = normalizeDescriptionBlocks(
    meta,
    problem,
    explicitOutcome,
    repoDescription
  );
  const outcome =
    explicitOutcome ||
    flattenDescriptionBlocks(descriptionBlocks) ||
    repoDescription;
  const impactMetric =
    safeString(meta.impactMetric) || safeString(extractMarker(readme, 'IMPACT'));
  const schemaSnippet =
    safeString(meta.schemaSnippet) ||
    stripCodeFences(safeString(extractMarker(readme, 'SCHEMA')));
  const metaArchitecture = safeStringList(meta.architectureFlow);
  const architectureFlow =
    metaArchitecture.length > 0 ? metaArchitecture : parseArchitecture(readme);
  const metaBenchmarks = Array.isArray(meta.benchmarks)
    ? meta.benchmarks
        .map((item) => ({
          label: safeString((item as { label?: unknown })?.label),
          value: safeString((item as { value?: unknown })?.value),
        }))
        .filter((b) => Boolean(b.label && b.value))
    : [];
  const benchmarks =
    metaBenchmarks.length > 0 ? metaBenchmarks : parseBenchmarks(readme);

  const order =
    typeof meta.order === 'number' && Number.isFinite(meta.order)
      ? meta.order
      : 999;
  const updatedAtMs = Number.isFinite(Date.parse(repo.updatedAt))
    ? Date.parse(repo.updatedAt)
    : 0;

  const fallbackYear = updatedAtMs
    ? String(new Date(updatedAtMs).getUTCFullYear())
    : '';

  const project: ProjectItem = {
    id: repo.name,
    order,
    title: safeString(meta.title) || repo.name,
    subtitle: safeString(meta.subtitle) || topics[0] || 'GitHub Project',
    timeframe: safeString(meta.timeframe) || fallbackYear,
    span: normalizeSpan(meta.span),
    playgroundType,
    previewType,
    previewImageUrl,
    liveUrl,
    githubUrl: safeString(repo.url) || undefined,
    githubRepo: `paarthjaiswal/${repo.name}`,
    skills,
    descriptionBlocks,
    hrSummary: {
      problem,
      outcome,
      impactMetric,
      roleFit: safeString(meta.roleFit),
    },
    techSpec: {
      architectureFlow,
      schemaSnippet,
      benchmarks,
      repoCommit: safeString(repo.defaultBranchRef?.target?.abbreviatedOid),
    },
    stackTags,
  };

  return { project, order, updatedAtMs };
}

export async function fetchGitHubProjectsResponse(
  skillFilter?: string | null,
  requestHost?: string | null
): Promise<ProjectsApiResponse> {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    throw new Error('GITHUB_TOKEN is not configured on the server.');
  }

  const response = await fetch(GITHUB_GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'User-Agent': 'paarthjaiswal-portfolio-api',
    },
    body: JSON.stringify({
      query: PORTFOLIO_REPOS_GRAPHQL,
      variables: { query: GITHUB_SEARCH_QUERY },
    }),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL responded with HTTP ${response.status}`);
  }

  const payload = (await response.json()) as GitHubGraphQLResponse;
  if (payload.errors?.length) {
    throw new Error(
      payload.errors.map((err) => err.message).join('; ') ||
        'GitHub GraphQL query error'
    );
  }

  const nodes = (payload.data?.search?.nodes ?? []).filter(
    (node): node is GitHubRepoNode => Boolean(node && node.name)
  );

  const mapped = nodes
    .map((node) => mapRepoToProject(node, requestHost))
    .sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return b.updatedAtMs - a.updatedAtMs;
    })
    .map((entry) => entry.project);

  const normalizedFilter = skillFilter?.trim().toLowerCase() ?? null;
  const items = normalizedFilter
    ? mapped.filter((project) =>
        project.skills.some((s) => s.toLowerCase() === normalizedFilter)
      )
    : mapped;

  return {
    section: {
      eyebrow: 'Interactive Systems & Product Architecture',
      heading: 'Flagship Engineering Work',
    },
    items,
    fetchedAt: new Date().toISOString(),
  };
}

export default async function handler(
  req: VercelLikeRequest,
  res: VercelLikeResponse
): Promise<void> {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const rawSkill = req.query?.skill;
  const skillFilter = Array.isArray(rawSkill) ? rawSkill[0] : rawSkill ?? null;
  const rawHost = req.headers?.['x-forwarded-host'] ?? req.headers?.host;
  const requestHost = Array.isArray(rawHost) ? rawHost[0] : rawHost ?? null;

  try {
    const payload = await fetchGitHubProjectsResponse(skillFilter, requestHost);
    res.setHeader(
      'Cache-Control',
      's-maxage=300, stale-while-revalidate=3600'
    );
    res.status(200).json(payload);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Unable to fetch portfolio projects from GitHub.';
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
}
