export const siteName = 'Pretzel Documentation';
export const siteUrl = 'https://docs.plantinformatics.io';

const repo = 'https://github.com/plantinformatics/pretzel-documentation-website';

export function editUrl(path: string) {
  return `${repo}/edit/main/content/docs/${encodeURI(path)}`;
}

export const pretzelUrl = 'https://agg.plantinformatics.io/';
export const repoUrl = repo;
