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
  "skills": *[_type == "skill"] | order(categoryOrder asc, sortOrder asc) {
    _id,
    name,
    category,
    proficiency,
    categoryOrder,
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
  name?: string | null;
  category?: string | null;
  proficiency?: string | null;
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
  proofType?: 'link' | 'pdf' | 'both' | null;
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

function extractHandleFromUrl(url?: string | null): string {
  if (!url) return '';
  try {
    const pathname = new URL(url).pathname.replace(/^\/+|\/+$/g, '');
    const parts = pathname.split('/').filter(Boolean);
    return parts[parts.length - 1] ?? '';
  } catch {
    return '';
  }
}

function normalizePlaygroundId(id?: string | null): PlaygroundKind | null {
  if (!id) return null;
  if (id === 'mcp') return 'mcp_evaliq';
  if (
    id === 'chip8' ||
    id === 'rents' ||
    id === 'shopfloor' ||
    id === 'cslr' ||
    id === 'mcp_evaliq'
  ) {
    return id;
  }
  return null;
}

function normalizeSpan(span?: string | null): '2x2' | '2x1' | '1x1' {
  if (span === '2x2' || span === '2x1' || span === '1x1') return span;
  return '1x1';
}

function normalizeStatus(
  status?: string | null
): 'Verified' | 'In Progress' | 'Completed' {
  if (
    status === 'Verified' ||
    status === 'In Progress' ||
    status === 'Completed'
  ) {
    return status;
  }
  return 'Verified';
}

function mapSanityProfile(raw: SanityProfileRaw | null): ProfileData | null {
  if (!raw) return null;
  return {
    name: raw.name ?? '',
    role: raw.role ?? '',
    availabilityBanner: raw.availabilityBanner ?? '',
    tagline: raw.tagline ?? '',
    location: raw.location ?? '',
    availability: raw.availability ?? '',
    email: raw.email ?? '',
    githubHandle: raw.githubHandle || extractHandleFromUrl(raw.githubUrl),
    githubUrl: raw.githubUrl ?? '',
    linkedinHandle: raw.linkedinHandle || extractHandleFromUrl(raw.linkedinUrl),
    linkedinUrl: raw.linkedinUrl ?? '',
    defaultHeroPortraitUrl: raw.heroPhotoUrl ?? '',
    heroPhotoAlt: raw.heroPhotoAlt ?? undefined,
    resumeUrl: raw.resumeUrl ?? undefined,
    heroCallouts: {
      topRight: raw.heroCallouts?.topRight ?? undefined,
      bottomRight: raw.heroCallouts?.bottomRight ?? undefined,
    },
    summaryHr: raw.summaryHr ?? '',
    summaryTech: raw.summaryTech ?? raw.summaryHr ?? '',
    highlights: (raw.highlights ?? [])
      .filter((h) => Boolean(h?.label || h?.value))
      .map((h) => ({
        _key: h._key,
        label: h.label ?? '',
        value: h.value ?? '',
      })),
    footer: raw.footer
      ? {
          eyebrow: raw.footer.eyebrow ?? undefined,
          heading: raw.footer.heading ?? undefined,
          description: raw.footer.description ?? undefined,
          copyrightText: raw.footer.copyrightText ?? undefined,
        }
      : undefined,
  };
}

function mapSanitySkills(rawSkills: SanitySkillRaw[] | null): SkillCategory[] {
  const list = rawSkills ?? [];
  const grouped = new Map<string, SkillCategory>();

  for (const item of list) {
    const skillName = item.name?.trim();
    if (!skillName) continue;
    const categoryTitle = item.category?.trim() || 'General';
    const categoryId = categoryTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    let bucket = grouped.get(categoryTitle);
    if (!bucket) {
      bucket = {
        id: categoryId || 'general',
        title: categoryTitle,
        skills: [],
        proficiencies: {},
      };
      grouped.set(categoryTitle, bucket);
    }

    if (!bucket.skills.includes(skillName)) {
      bucket.skills.push(skillName);
    }
    if (item.proficiency && bucket.proficiencies) {
      bucket.proficiencies[skillName] = item.proficiency;
    }
  }

  return Array.from(grouped.values());
}

async function resolveProjectOverview(
  repo: string | null | undefined,
  fallback: string,
  signal?: AbortSignal
): Promise<string> {
  if (!repo) return fallback;
  try {
    const res = await fetch(`/api/readme?repo=${encodeURIComponent(repo)}`, {
      headers: { Accept: 'application/json' },
      signal,
    });
    if (!res.ok) return fallback;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return fallback;
    const json = (await res.json()) as { overview?: string };
    return json.overview || fallback;
  } catch {
    return fallback;
  }
}

async function mapSanityProjects(
  rawProjects: SanityProjectRaw[] | null,
  signal?: AbortSignal
): Promise<ProjectItem[]> {
  const list = rawProjects ?? [];
  return Promise.all(
    list.map(async (item) => {
      const stackTags = (item.techStack ?? []).filter(Boolean);
      const linkedSkills = (item.skills ?? []).filter(Boolean);
      const fallback = item.fallbackOverview ?? '';
      const resolvedOverview = await resolveProjectOverview(
        item.githubRepo,
        fallback,
        signal
      );

      const problem = item.hrSummary?.problem ?? '';
      const outcome = item.hrSummary?.outcome || resolvedOverview;

      return {
        id: item.slug || item._id,
        title: item.title ?? 'Untitled Project',
        subtitle: item.subtitle ?? '',
        timeframe: item.timeframe ?? '',
        span: normalizeSpan(item.span),
        playgroundType: normalizePlaygroundId(item.playgroundId),
        previewType: item.previewType ?? undefined,
        previewImageUrl: item.previewImageUrl ?? undefined,
        liveUrl: item.liveUrl ?? undefined,
        githubRepo: item.githubRepo ?? undefined,
        skills: linkedSkills.length > 0 ? linkedSkills : stackTags,
        hrSummary: {
          problem,
          outcome,
          impactMetric: item.hrSummary?.impactMetric ?? '',
          roleFit: item.hrSummary?.roleFit ?? '',
        },
        techSpec: {
          architectureFlow: (item.techSpec?.architectureFlow ?? []).filter(Boolean),
          schemaSnippet: item.techSpec?.schemaSnippet ?? '',
          benchmarks: (item.techSpec?.benchmarks ?? [])
            .filter((b) => Boolean(b?.label || b?.value))
            .map((b) => ({
              _key: b._key,
              label: b.label ?? '',
              value: b.value ?? '',
            })),
          repoCommit: item.techSpec?.repoCommit ?? '',
        },
        stackTags,
      };
    })
  );
}

function mapSanityCertificates(
  rawCertificates: SanityCertificateRaw[] | null
): CredentialItem[] {
  return (rawCertificates ?? []).map((item) => {
    const status = normalizeStatus(item.status);
    const code = item.credentialId ?? '';
    const title = item.title ?? 'Untitled Credential';
    const issuer = item.issuer ?? '';
    const issueDate = item.issueDate ?? '';
    const skills = (item.skills ?? []).filter(Boolean);
    const verifyUrl =
      item.credentialUrl || item.verificationDetails?.issuerUrl || '';
    const actionLabel = item.actionLabel || 'Verify Credential';

    return {
      id: item.slug || item._id,
      title,
      issuer,
      status,
      issueDate,
      credentialCode: code,
      skills,
      summary: item.summary ?? '',
      proofType: item.proofType ?? undefined,
      credentialUrl: item.credentialUrl ?? undefined,
      fileUrl: item.fileUrl ?? undefined,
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
          verifyUrl,
        },
      },
      verificationDetails: {
        digestSha256: item.verificationDetails?.digestSha256 ?? '',
        verificationSource: item.verificationDetails?.verificationSource ?? '',
        deliverables: (item.verificationDetails?.deliverables ?? []).filter(
          Boolean
        ),
        issuerUrl: verifyUrl,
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
