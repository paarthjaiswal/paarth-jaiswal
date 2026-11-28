import { createClient } from '@sanity/client';
import type {
  CertificationColumn,
  CertificationsApiResponse,
  CredentialItem,
  PlaygroundKind,
  PortfolioBundle,
  ProfileApiResponse,
  ProfileData,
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
  "projects": *[_type == "project"] | order(sortOrder asc) {
    _id,
    "slug": slug.current,
    title,
    subtitle,
    timeframe,
    span,
    skills,
    techStack,
    githubRepo,
    fallbackOverview,
    hrSummary {
      problem,
      outcome,
      impactMetric,
      roleFit
    },
    techSpec {
      architectureFlow,
      schemaSnippet,
      benchmarks[] {
        _key,
        label,
        value
      },
      repoCommit
    },
    liveUrl,
    previewType,
    playgroundId,
    "previewImageUrl": previewImage.asset->url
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

interface SanityProjectRaw {
  _id: string;
  slug?: string | null;
  title?: string | null;
  subtitle?: string | null;
  timeframe?: string | null;
  span?: string | null;
  skills?: string[] | null;
  techStack?: string[] | null;
  githubRepo?: string | null;
  fallbackOverview?: string | null;
  hrSummary?: {
    problem?: string | null;
    outcome?: string | null;
    impactMetric?: string | null;
    roleFit?: string | null;
  } | null;
  techSpec?: {
    architectureFlow?: string[] | null;
    schemaSnippet?: string | null;
    benchmarks?: Array<{
      _key?: string;
      label?: string | null;
      value?: string | null;
    }> | null;
    repoCommit?: string | null;
  } | null;
  liveUrl?: string | null;
  previewType?: 'playground' | 'iframe' | 'image' | null;
  playgroundId?: string | null;
  previewImageUrl?: string | null;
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
  projects: SanityProjectRaw[] | null;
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

async function resolveProjectOverview(
  repo: unknown,
  fallback: string,
  signal?: AbortSignal
): Promise<string> {
  const safeRepo = safeTrim(repo);
  if (!safeRepo) return fallback;
  try {
    const res = await fetch(`/api/readme?repo=${encodeURIComponent(safeRepo)}`, {
      headers: { Accept: 'application/json' },
      signal,
    });
    if (!res.ok) return fallback;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return fallback;
    const json = (await res.json()) as { overview?: unknown };
    return safeTrim(json?.overview) || fallback;
  } catch {
    return fallback;
  }
}

async function mapSanityProjects(
  rawProjects: SanityProjectRaw[] | null,
  signal?: AbortSignal
): Promise<ProjectItem[]> {
  const list = Array.isArray(rawProjects) ? rawProjects : [];
  return Promise.all(
    list.map(async (item) => {
      const stackTags = safeStringArray(item?.techStack);
      const linkedSkills = safeStringArray(item?.skills);
      const fallback = safeTrim(item?.fallbackOverview);
      const githubRepo = safeOptionalTrim(item?.githubRepo);
      const resolvedOverview = await resolveProjectOverview(
        githubRepo,
        fallback,
        signal
      );

      const problem = safeTrim(item?.hrSummary?.problem);
      const outcome = safeTrim(item?.hrSummary?.outcome) || resolvedOverview;

      return {
        id: safeTrim(item?.slug) || safeTrim(item?._id) || 'project',
        title: safeTrim(item?.title) || 'Untitled Project',
        subtitle: safeTrim(item?.subtitle),
        timeframe: safeTrim(item?.timeframe),
        span: normalizeSpan(item?.span),
        playgroundType: normalizePlaygroundId(item?.playgroundId),
        previewType:
          item?.previewType === 'playground' ||
          item?.previewType === 'iframe' ||
          item?.previewType === 'image'
            ? item.previewType
            : undefined,
        previewImageUrl: safeOptionalTrim(item?.previewImageUrl),
        liveUrl: safeOptionalTrim(item?.liveUrl),
        githubRepo,
        skills: linkedSkills.length > 0 ? linkedSkills : stackTags,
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
    })
  );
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
  const data = await sanityClient.fetch<SanityPortfolioPayload>(
    PORTFOLIO_QUERY,
    {},
    signal ? { signal } : undefined
  );
  const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
  const now = new Date().toISOString();

  const rawProfile = data?.profile ?? null;
  const profile = mapSanityProfile(rawProfile);
  const categories = mapSanitySkills(data?.skills ?? null);
  const projectItems = await mapSanityProjects(data?.projects ?? null, signal);
  const credentialItems = mapSanityCertificates(data?.certificates ?? null);

  return {
    profile,
    telemetry: {
      schema: 'sanity.groq.portfolio/v2',
      commitHash: rawProfile?.telemetry?.commitHash || 'live',
      syncedAt: now,
      pipeline:
        rawProfile?.telemetry?.pipeline ||
        'Sanity Content Lake (GROQ) + GitHub README Sync',
      revalidateSeconds: 60,
      endpoints: ['Sanity GROQ API', '/api/readme'],
      webhookSources: [
        {
          source: `sanity.${sanityDataset}.groq`,
          status: '200 OK',
          latencyMs,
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
          'Interactive Systems & Product Architecture',
        heading:
          rawProfile?.projectsSection?.heading || 'Flagship Engineering Work',
      },
      items: projectItems,
      fetchedAt: now,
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
