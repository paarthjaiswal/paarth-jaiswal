// src/services/portfolioApi.ts
import { createClient } from '@sanity/client';

export const sanityClient = createClient({
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID,
  dataset: import.meta.env.VITE_SANITY_DATASET || 'production',
  apiVersion: '2026-01-01',
  useCdn: true,
});

const PORTFOLIO_QUERY = `{
  "profile": *[_type == "siteProfile"][0] {
    heading,
    overview,
    "heroPhotoUrl": heroPhoto.asset->url,
    email,
    githubUrl,
    linkedinUrl,
    "resumeUrl": resumePdf.asset->url
  },
  "skills": *[_type == "skill"] | order(sortOrder asc) {
    _id, name, category, proficiency
  },
  "certificates": *[_type == "certificate"] | order(sortOrder asc) {
    _id, title, issuer, issueDate, credentialId, proofType, credentialUrl,
    "fileUrl": credentialFile.asset->url
  },
  "projects": *[_type == "project"] | order(sortOrder asc) {
    _id, title, githubRepo, fallbackOverview, techStack, liveUrl,
    previewType, playgroundId,
    "previewImageUrl": previewImage.asset->url
  }
}`;

export async function fetchPortfolioData() {
  const data = await sanityClient.fetch(PORTFOLIO_QUERY);

  const enrichedProjects = await Promise.all(
    (data.projects || []).map(async (project: any) => {
      if (!project.githubRepo) {
        return { ...project, overview: project.fallbackOverview };
      }
      try {
        const res = await fetch(`/api/readme?repo=${encodeURIComponent(project.githubRepo)}`);
        if (!res.ok) throw new Error('README fetch failed');
        const { overview } = await res.json();
        return { ...project, overview: overview || project.fallbackOverview };
      } catch {
        return { ...project, overview: project.fallbackOverview };
      }
    })
  );

  return { ...data, projects: enrichedProjects };
}