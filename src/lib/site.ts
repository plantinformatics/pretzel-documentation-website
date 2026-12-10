export const siteName = 'Pretzel Documentation';
export const siteUrl = 'https://docs.plantinformatics.io';
export const pretzelUrl = 'https://agg.plantinformatics.io/';
export const repoUrl = 'https://github.com/plantinformatics/pretzel-documentation-website';

export function editUrl(path: string) {
  return `${repoUrl}/edit/main/content/docs/${encodeURI(path)}`;
}
