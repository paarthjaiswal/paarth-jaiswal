import { createClient } from '@sanity/client';
import type {
  CertificationColumn,
  CertificationsApiResponse,
  CredentialItem,
  PlaygroundKind,
  PortfolioBundle,
  ProfileApiResponse,
  ProfileData,
  ProjectDescriptionBlock,
  ProjectItem,
  ProjectsApiResponse,
  SkillCategory,
  SkillsApiResponse,
  TelemetryApiResponse,
} from '../types/portfolio';

const sanityProjectId = import.meta.env.VITE_SANITY_PROJECT_ID;
const sanityDataset = import.meta.env.VITE_SANITY_DATASET || 'production';

export const sanityClient = sanityProjectId
  ? createClient({
      projectId: sanityProjectId,
      dataset: sanityDataset,
      apiVersion: '2026-01-01',
      useCdn: true,
    })
  : null;

export const PORTFOLIO_QUERY = /* groq */ `{
  "profile": *[_type == "siteProfile"][0] {
    "name": coalesce(name, heading),
    role,
    availabilityBanner,
    tagline,
    location,
    availability,
    email,
    githubHandle,
    githubUrl,
    linkedinHandle,
    linkedinUrl,
    "heroPhotoUrl": heroPhoto.asset->url,
    heroPhotoAlt,
    heroCallouts {
      topRight,
      bottomRight
    },
    "summaryHr": coalesce(summaryHr, overview),
    "summaryTech": coalesce(summaryTech, overview),
    highlights[] {
      _key,
      label,
      value
    },
    "resumeUrl": resumePdf.asset->url,
    skillsSection {
      eyebrow,
      heading,
      helperText
    },
    projectsSection {
      eyebrow,
      heading
    },
    certificationsSection {
      eyebrow,
      heading,
      recordCountLabel
    },
    footer {
      eyebrow,
      heading,
      description,
      copyrightText
    },
    telemetry {
      commitHash,
      pipeline
    }
  },
  "skills": *[_type == "skill"] | order(coalesce(category->sortOrder, 999) asc, sortOrder asc) {
    _id,
    name,
    "category": coalesce(category->title, select(category._type == "reference" => "Other", category), "Other"),
    proficiency,
    "categoryOrder": coalesce(category->sortOrder, 999),
    sortOrder
  },
  "certificates": *[_type == "certificate"] | order(sortOrder asc) {
    _id,
    "slug": slug.current,
    title,
    issuer,
    status,
    issueDate,
    credentialId,
    skills,
    summary,
    actionLabel,
    proofType,
    credentialUrl,
    "fileUrl": credentialFile.asset->url,
    verificationDetails {
      verificationSource,
      digestSha256,
      deliverables,
      issuerUrl
    }
  }
}`;

interface SanityProfileRaw {
  name?: string | null;
  role?: string | null;
  availabilityBanner?: string | null;
  tagline?: string | null;
  location?: string | null;
  availability?: string | null;
  email?: string | null;
  githubHandle?: string | null;
  githubUrl?: string | null;
  linkedinHandle?: string | null;
  linkedinUrl?: string | null;
  heroPhotoUrl?: string | null;
  heroPhotoAlt?: string | null;
  heroCallouts?: {
    topRight?: string | null;
    bottomRight?: string | null;
  } | null;
  summaryHr?: string | null;
  summaryTech?: string | null;
  highlights?: Array<{
    _key?: string;
    label?: string | null;
    value?: string | null;
  }> | null;
  resumeUrl?: string | null;
  skillsSection?: {
    eyebrow?: string | null;
    heading?: string | null;
    helperText?: string | null;
  } | null;
  projectsSection?: {
    eyebrow?: string | null;
    heading?: string | null;
  } | null;
  certificationsSection?: {
    eyebrow?: string | null;
    heading?: string | null;
    recordCountLabel?: string | null;
  } | null;
  footer?: {
    eyebrow?: string | null;
    heading?: string | null;
    description?: string | null;
    copyrightText?: string | null;
  } | null;
  telemetry?: {
    commitHash?: string | null;
    pipeline?: string | null;
  } | null;
}

interface SanitySkillRaw {
  _id: string;
  name?: unknown;
  category?: unknown;
  proficiency?: unknown;
  categoryOrder?: number | null;
  sortOrder?: number | null;
}

interface SanityCertificateRaw {
  _id: string;
  slug?: string | null;
  title?: string | null;
  issuer?: string | null;
  status?: string | null;
  issueDate?: string | null;
  credentialId?: string | null;
  skills?: string[] | null;
  summary?: string | null;
  actionLabel?: string | null;
  proofType?: 'link' | 'pdf' | 'both' | 'none' | null;
  credentialUrl?: string | null;
  fileUrl?: string | null;
  verificationDetails?: {
    verificationSource?: string | null;
    digestSha256?: string | null;
    deliverables?: string[] | null;
    issuerUrl?: string | null;
  } | null;
}

interface SanityPortfolioPayload {
  profile: SanityProfileRaw | null;
  skills: SanitySkillRaw[] | null;
  certificates: SanityCertificateRaw[] | null;
}

const DEFAULT_CERTIFICATION_COLUMNS: CertificationColumn[] = [
  { key: 'credential', label: 'Credential / Milestone', align: 'left' },
  { key: 'issuerAndSkills', label: 'Issuer & Verified Skills', align: 'left' },
  { key: 'issueDate', label: 'Issue Date', align: 'left' },
  { key: 'action', label: 'Action', align: 'right' },
];

function safeTrim(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value.trim() : fallback;
}

function safeOptionalTrim(value: unknown): string | undefined {
  const trimmed = safeTrim(value);
  return trimmed || undefined;
}

function safeStringArray(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return values.map((v) => safeTrim(v)).filter(Boolean);
}

function extractHandleFromUrl(url?: unknown): string {
  const safeUrl = safeTrim(url);
  if (!safeUrl) return '';
  try {
    const pathname = new URL(safeUrl).pathname.replace(/^\/+|\/+$/g, '');
    const parts = pathname.split('/').filter(Boolean);
    return parts[parts.length - 1] ?? '';
  } catch {
    return '';
  }
}

function normalizePlaygroundId(id?: unknown): PlaygroundKind | null {
  const value = safeTrim(id);
  if (!value) return null;
  if (value === 'mcp') return 'mcp_evaliq';
  if (
    value === 'chip8' ||
    value === 'rents' ||
    value === 'shopfloor' ||
    value === 'cslr' ||
    value === 'mcp_evaliq'
  ) {
    return value;
  }
  return null;
}

function normalizeSpan(span?: unknown): '2x2' | '2x1' | '1x1' {
  const value = safeTrim(span);
  if (value === '2x2' || value === '2x1' || value === '1x1') return value;
  return '1x1';
}

function normalizeStatus(
  status?: unknown
): 'Verified' | 'In Progress' | 'Completed' {
  const value = safeTrim(status);
  if (
    value === 'Verified' ||
    value === 'In Progress' ||
    value === 'Completed'
  ) {
    return value;
  }
  return 'Verified';
}

function mapSanityProfile(raw: SanityProfileRaw | null): ProfileData | null {
  if (!raw || typeof raw !== 'object') return null;
  const githubUrl = safeTrim(raw.githubUrl);
  const linkedinUrl = safeTrim(raw.linkedinUrl);
  const summaryHr = safeTrim(raw.summaryHr);

  return {
    name: safeTrim(raw.name),
    role: safeTrim(raw.role),
    availabilityBanner: safeTrim(raw.availabilityBanner),
    tagline: safeTrim(raw.tagline),
    location: safeTrim(raw.location),
    availability: safeTrim(raw.availability),
    email: safeTrim(raw.email),
    githubHandle: safeTrim(raw.githubHandle) || extractHandleFromUrl(githubUrl),
    githubUrl,
    linkedinHandle:
      safeTrim(raw.linkedinHandle) || extractHandleFromUrl(linkedinUrl),
    linkedinUrl,
    defaultHeroPortraitUrl: safeTrim(raw.heroPhotoUrl),
    heroPhotoAlt: safeOptionalTrim(raw.heroPhotoAlt),
    resumeUrl: safeOptionalTrim(raw.resumeUrl),
    heroCallouts: {
      topRight: safeOptionalTrim(raw.heroCallouts?.topRight),
      bottomRight: safeOptionalTrim(raw.heroCallouts?.bottomRight),
    },
    summaryHr,
    summaryTech: safeTrim(raw.summaryTech) || summaryHr,
    highlights: Array.isArray(raw.highlights)
      ? raw.highlights
          .map((h) => ({
            _key: safeOptionalTrim(h?._key),
            label: safeTrim(h?.label),
            value: safeTrim(h?.value),
          }))
          .filter((h) => Boolean(h.label || h.value))
      : [],
    footer: raw.footer
      ? {
          eyebrow: safeOptionalTrim(raw.footer.eyebrow),
          heading: safeOptionalTrim(raw.footer.heading),
          description: safeOptionalTrim(raw.footer.description),
          copyrightText: safeOptionalTrim(raw.footer.copyrightText),
        }
      : undefined,
  };
}

function mapSanitySkills(rawSkills: SanitySkillRaw[] | null): SkillCategory[] {
  const list = Array.isArray(rawSkills) ? rawSkills : [];
  const grouped = new Map<string, SkillCategory>();

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const skillName = safeTrim(item.name);
    if (!skillName) continue;
    const categoryTitle = safeTrim(item.category) || 'Other';
    const categoryId = categoryTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    let bucket = grouped.get(categoryTitle);
    if (!bucket) {
      bucket = {
        id: categoryId || 'other',
        title: categoryTitle,
        skills: [],
        proficiencies: {},
      };
      grouped.set(categoryTitle, bucket);
    }

    if (!bucket.skills.includes(skillName)) {
      bucket.skills.push(skillName);
    }
    const proficiency = safeTrim(item.proficiency);
    if (proficiency && bucket.proficiencies) {
      bucket.proficiencies[skillName] = proficiency;
    }
  }

  return Array.from(grouped.values());
}

function normalizeDescriptionBlocks(
  rawBlocks: unknown,
  problem: string,
  outcome: string
): ProjectDescriptionBlock[] {
  const blocks: ProjectDescriptionBlock[] = [];
  if (Array.isArray(rawBlocks)) {
    for (const item of rawBlocks) {
      if (!item || typeof item !== 'object') continue;
      const raw = item as {
        label?: unknown;
        text?: unknown;
        bullets?: unknown;
      };
      const label = safeOptionalTrim(raw.label);
      const text = safeOptionalTrim(raw.text);
      const bullets = safeStringArray(raw.bullets);
      if (text || bullets.length > 0) {
        blocks.push({
          ...(label ? { label } : {}),
          ...(text ? { text } : {}),
          ...(bullets.length > 0 ? { bullets } : {}),
        });
      }
    }
  }

  if (blocks.length === 0) {
    if (problem) blocks.push({ label: 'Problem', text: problem });
    if (outcome) blocks.push({ label: 'Outcome', text: outcome });
  }

  return blocks;
}

function normalizeProjectItem(item: Partial<ProjectItem> | null | undefined): ProjectItem {
  const stackTags = safeStringArray(item?.stackTags);
  const skills = safeStringArray(item?.skills);
  const problem = safeTrim(item?.hrSummary?.problem);
  const rawOutcome = safeTrim(item?.hrSummary?.outcome);
  const descriptionBlocks = normalizeDescriptionBlocks(
    item?.descriptionBlocks,
    problem,
    rawOutcome
  );
  const outcome =
    rawOutcome ||
    descriptionBlocks
      .map((b) => [b.text, b.bullets?.join('; ')].filter(Boolean).join(' '))
      .filter(Boolean)
      .join(' ');

  return {
    id: safeTrim(item?.id) || 'project',
    order:
      typeof item?.order === 'number' && Number.isFinite(item.order)
        ? item.order
        : 999,
    title: safeTrim(item?.title) || 'Untitled Project',
    subtitle: safeTrim(item?.subtitle),
    timeframe: safeTrim(item?.timeframe),
    span: normalizeSpan(item?.span),
    playgroundType: normalizePlaygroundId(item?.playgroundType),
    previewType:
      item?.previewType === 'playground' ||
      item?.previewType === 'iframe' ||
      item?.previewType === 'image'
        ? item.previewType
        : undefined,
    previewImageUrl: safeOptionalTrim(item?.previewImageUrl),
    fallbackPreviewImageUrl: safeOptionalTrim(item?.fallbackPreviewImageUrl),
    liveUrl: safeOptionalTrim(item?.liveUrl),
    githubUrl: safeOptionalTrim(item?.githubUrl),
    githubRepo: safeOptionalTrim(item?.githubRepo),
    skills: skills.length > 0 ? skills : stackTags,
    descriptionBlocks,
    hrSummary: {
      problem,
      outcome,
      impactMetric: safeTrim(item?.hrSummary?.impactMetric),
      roleFit: safeTrim(item?.hrSummary?.roleFit),
    },
    techSpec: {
      architectureFlow: safeStringArray(item?.techSpec?.architectureFlow),
      schemaSnippet: safeTrim(item?.techSpec?.schemaSnippet),
      benchmarks: Array.isArray(item?.techSpec?.benchmarks)
        ? item.techSpec.benchmarks
            .map((b) => ({
              _key: safeOptionalTrim(b?._key),
              label: safeTrim(b?.label),
              value: safeTrim(b?.value),
            }))
            .filter((b) => Boolean(b.label || b.value))
        : [],
      repoCommit: safeTrim(item?.techSpec?.repoCommit),
    },
    stackTags,
  };
}

async function fetchProjectsFromApi(
  signal?: AbortSignal
): Promise<{ response: ProjectsApiResponse; status: string; latencyMs: number }> {
  const startedAt = performance.now();
  const now = new Date().toISOString();
  const emptyResponse: ProjectsApiResponse = {
    section: {
      eyebrow: 'Interactive Systems & Product Architecture',
      heading: 'Flagship Engineering Work',
    },
    items: [],
    fetchedAt: now,
  };

  try {
    const raw = await fetchJson<Partial<ProjectsApiResponse>>(
      '/api/projects',
      signal
    );
    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    const items = Array.isArray(raw?.items)
      ? raw.items.map((item) => normalizeProjectItem(item))
      : [];

    return {
      response: {
        section: {
          eyebrow:
            safeTrim(raw?.section?.eyebrow) || emptyResponse.section.eyebrow,
          heading:
            safeTrim(raw?.section?.heading) || emptyResponse.section.heading,
        },
        items,
        fetchedAt: safeTrim(raw?.fetchedAt) || now,
      },
      status: '200 OK',
      latencyMs,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    return {
      response: emptyResponse,
      status: 'FALLBACK (0 items)',
      latencyMs,
    };
  }
}

function mapSanityCertificates(
  rawCertificates: SanityCertificateRaw[] | null
): CredentialItem[] {
  const list = Array.isArray(rawCertificates) ? rawCertificates : [];
  return list.map((item) => {
    const rawProofType = safeTrim(item?.proofType);
    const proofType =
      rawProofType === 'link' ||
      rawProofType === 'pdf' ||
      rawProofType === 'both' ||
      rawProofType === 'none'
        ? rawProofType
        : undefined;
    const status = safeTrim(item?.status)
      ? normalizeStatus(item?.status)
      : proofType === 'none'
      ? 'In Progress'
      : 'Verified';
    const code = safeTrim(item?.credentialId);
    const title = safeTrim(item?.title) || 'Untitled Credential';
    const issuer = safeTrim(item?.issuer);
    const issueDate = safeTrim(item?.issueDate);
    const skills = safeStringArray(item?.skills);
    const credentialUrl = safeOptionalTrim(item?.credentialUrl);
    const fileUrl = safeOptionalTrim(item?.fileUrl);
    const issuerUrl =
      credentialUrl || safeTrim(item?.verificationDetails?.issuerUrl);
    const actionLabel = safeTrim(item?.actionLabel) || 'Verify Credential';

    return {
      id: safeTrim(item?.slug) || safeTrim(item?._id) || 'credential',
      title,
      issuer,
      status,
      issueDate,
      credentialCode: code,
      skills,
      summary: safeTrim(item?.summary),
      proofType,
      credentialUrl,
      fileUrl,
      columns: {
        credential: {
          code,
          status,
          title,
        },
        issuerAndSkills: {
          issuer,
          skills,
        },
        issueDate,
        action: {
          label: actionLabel,
          verifyUrl: issuerUrl,
        },
      },
      verificationDetails: {
        digestSha256: safeTrim(item?.verificationDetails?.digestSha256),
        verificationSource: safeTrim(
          item?.verificationDetails?.verificationSource
        ),
        deliverables: safeStringArray(item?.verificationDetails?.deliverables),
        issuerUrl,
      },
    };
  });
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Request failed for ${url} (${res.status})`);
  }

  return (await res.json()) as T;
}

export async function fetchAllPortfolioSections(
  signal?: AbortSignal
): Promise<PortfolioBundle> {
  if (!sanityClient) {
    const [profileRes, skillsRes, projectsRes, certificationsRes, telemetryRes] =
      await Promise.all([
        fetchJson<ProfileApiResponse>('/api/profile', signal),
        fetchJson<SkillsApiResponse>('/api/skills', signal),
        fetchJson<ProjectsApiResponse>('/api/projects', signal),
        fetchJson<CertificationsApiResponse>('/api/certifications', signal),
        fetchJson<TelemetryApiResponse>('/api/telemetry', signal),
      ]);

    return {
      profile: profileRes.profile,
      telemetry: telemetryRes.telemetry,
      skills: skillsRes,
      projects: projectsRes,
      certifications: certificationsRes,
      fetchedAt: telemetryRes.fetchedAt,
    };
  }

  const startedAt = performance.now();
  const [data, projectsResult] = await Promise.all([
    sanityClient.fetch<SanityPortfolioPayload>(
      PORTFOLIO_QUERY,
      {},
      signal ? { signal } : undefined
    ),
    fetchProjectsFromApi(signal),
  ]);
  const sanityLatencyMs = Math.max(1, Math.round(performance.now() - startedAt));
  const now = new Date().toISOString();

  const rawProfile = data?.profile ?? null;
  const profile = mapSanityProfile(rawProfile);
  const categories = mapSanitySkills(data?.skills ?? null);
  const credentialItems = mapSanityCertificates(data?.certificates ?? null);

  return {
    profile,
    telemetry: {
      schema: 'sanity.groq.github.portfolio/v3',
      commitHash: rawProfile?.telemetry?.commitHash || 'live',
      syncedAt: now,
      pipeline:
        rawProfile?.telemetry?.pipeline ||
        'Sanity Content Lake (GROQ) + GitHub GraphQL (/api/projects)',
      revalidateSeconds: 300,
      endpoints: ['Sanity GROQ API', '/api/projects'],
      webhookSources: [
        {
          source: `sanity.${sanityDataset}.groq`,
          status: '200 OK',
          latencyMs: sanityLatencyMs,
        },
        {
          source: 'api.github.projects',
          status: projectsResult.status,
          latencyMs: projectsResult.latencyMs,
        },
      ],
    },
    skills: {
      section: {
        eyebrow:
          rawProfile?.skillsSection?.eyebrow || 'Interactive Proof Filter',
        heading: rawProfile?.skillsSection?.heading || 'Skill-to-Proof Matrix',
        helperText:
          rawProfile?.skillsSection?.helperText ||
          'Select any technology to highlight matching projects and credentials.',
      },
      categories,
      fetchedAt: now,
    },
    projects: {
      section: {
        eyebrow:
          rawProfile?.projectsSection?.eyebrow ||
          projectsResult.response.section.eyebrow,
        heading:
          rawProfile?.projectsSection?.heading ||
          projectsResult.response.section.heading,
      },
      items: projectsResult.response.items,
      fetchedAt: projectsResult.response.fetchedAt,
    },
    certifications: {
      section: {
        eyebrow:
          rawProfile?.certificationsSection?.eyebrow ||
          'Verified Credentials & Milestones Ledger',
        heading:
          rawProfile?.certificationsSection?.heading ||
          'Certifications & Engineering Milestones',
        recordCountLabel:
          rawProfile?.certificationsSection?.recordCountLabel ||
          `${credentialItems.length} verified records`,
      },
      columns: DEFAULT_CERTIFICATION_COLUMNS,
      items: credentialItems,
      fetchedAt: now,
    },
    fetchedAt: now,
  };
}

/**
 * Validates external or mailto URLs returned from API payloads before binding to href.
 */
export function getSafeHref(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
    return '#';
  } catch {
    return '#';
  }
}
