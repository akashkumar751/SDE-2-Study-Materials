import type { ProjectDeepDive } from '@/types/content';
import { rmWebPortal } from '@/content/projects/rmWebPortal';
import { smallcaseIntegration } from '@/content/projects/smallcaseIntegration';
import { portfolioHealth } from '@/content/projects/portfolioHealth';
import { earnSipPlatform } from '@/content/projects/earnSipPlatform';

export const PROJECTS: ProjectDeepDive[] = [
  rmWebPortal,
  smallcaseIntegration,
  portfolioHealth,
  earnSipPlatform,
];

export const PROJECT_BY_SLUG: Record<string, ProjectDeepDive> = Object.fromEntries(
  PROJECTS.map((p) => [p.slug, p]),
);

export function getProject(slug: string): ProjectDeepDive | undefined {
  return PROJECT_BY_SLUG[slug];
}
