import type {
  CertificationsApiResponse,
  PortfolioBundle,
  ProfileApiResponse,
  ProjectsApiResponse,
  SkillsApiResponse,
  TelemetryApiResponse,
} from '../types/portfolio';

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
