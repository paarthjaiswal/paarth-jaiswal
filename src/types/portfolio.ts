export type AudienceMode = 'hr' | 'tech';

export interface ProfileHighlight {
  _key?: string;
  label: string;
  value: string;
}

export interface ProfileFooterCopy {
  eyebrow?: string;
  heading?: string;
  description?: string;
  copyrightText?: string;
}

export interface ProfileData {
  name: string;
  role: string;
  availabilityBanner: string;
  tagline: string;
  location: string;
  availability: string;
  email: string;
  githubHandle: string;
  githubUrl: string;
  linkedinHandle: string;
  linkedinUrl: string;
  defaultHeroPortraitUrl: string;
  heroPhotoAlt?: string;
  resumeUrl?: string;
  heroCallouts: {
    topRight?: string;
    bottomRight?: string;
  };
  summaryHr: string;
  summaryTech: string;
  highlights: ProfileHighlight[];
  footer?: ProfileFooterCopy;
}

export interface WebhookSource {
  source: string;
  status: string;
  latencyMs: number;
}

export interface TelemetryData {
  schema: string;
  commitHash: string;
  syncedAt: string;
  pipeline: string;
  revalidateSeconds: number;
  endpoints: string[];
  webhookSources: WebhookSource[];
}

export interface SkillCategory {
  id: string;
  title: string;
  skills: string[];
  proficiencies?: Record<string, string>;
}

export interface SkillsApiResponse {
  section: {
    eyebrow: string;
    heading: string;
    helperText: string;
  };
  categories: SkillCategory[];
  fetchedAt: string;
}

export interface ProjectTechSpec {
  architectureFlow: string[];
  schemaSnippet: string;
  benchmarks: { _key?: string; label: string; value: string }[];
  repoCommit: string;
}

export type PlaygroundKind =
  | 'chip8'
  | 'rents'
  | 'shopfloor'
  | 'cslr'
  | 'mcp_evaliq';

export interface ProjectDescriptionBlock {
  label?: string;
  text?: string;
  bullets?: string[];
}

export interface ProjectItem {
  id: string;
  order?: number;
  title: string;
  subtitle: string;
  timeframe: string;
  span: '2x2' | '2x1' | '1x1';
  playgroundType: PlaygroundKind | null;
  previewType?: 'playground' | 'iframe' | 'image';
  previewImageUrl?: string;
  fallbackPreviewImageUrl?: string;
  liveUrl?: string;
  githubUrl?: string;
  githubRepo?: string;
  skills: string[];
  descriptionBlocks: ProjectDescriptionBlock[];
  hrSummary: {
    problem: string;
    outcome: string;
    impactMetric: string;
    roleFit: string;
  };
  techSpec: ProjectTechSpec;
  stackTags: string[];
}

export type Project = ProjectItem;

export interface ProjectsApiResponse {
  section: {
    eyebrow: string;
    heading: string;
  };
  items: ProjectItem[];
  fetchedAt: string;
}

export type CertificationColumnKey =
  | 'credential'
  | 'issuerAndSkills'
  | 'issueDate'
  | 'action';

export interface CertificationColumn {
  key: CertificationColumnKey;
  label: string;
  align: 'left' | 'right';
}

export interface CredentialItem {
  id: string;
  title: string;
  issuer: string;
  status: 'Verified' | 'In Progress' | 'Completed';
  issueDate: string;
  credentialCode: string;
  skills: string[];
  summary: string;
  proofType?: 'link' | 'pdf' | 'both' | 'none';
  credentialUrl?: string;
  fileUrl?: string;
  columns: {
    credential: {
      code: string;
      status: 'Verified' | 'In Progress' | 'Completed';
      title: string;
    };
    issuerAndSkills: {
      issuer: string;
      skills: string[];
    };
    issueDate: string;
    action: {
      label: string;
      verifyUrl: string;
    };
  };
  verificationDetails: {
    digestSha256: string;
    verificationSource: string;
    deliverables: string[];
    issuerUrl: string;
  };
}

export interface CertificationsApiResponse {
  section: {
    eyebrow: string;
    heading: string;
    recordCountLabel: string;
  };
  columns: CertificationColumn[];
  items: CredentialItem[];
  fetchedAt: string;
}

export interface ProfileApiResponse {
  profile: ProfileData;
  fetchedAt: string;
}

export interface TelemetryApiResponse {
  telemetry: TelemetryData;
  indexedCounts: {
    skillCategories: number;
    skills: number;
    projects: number;
    certifications: number;
  };
  fetchedAt: string;
}

export interface PortfolioBundle {
  profile: ProfileData | null;
  telemetry: TelemetryData;
  skills: SkillsApiResponse;
  projects: ProjectsApiResponse;
  certifications: CertificationsApiResponse;
  fetchedAt: string;
}
