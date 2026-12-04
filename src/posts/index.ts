import docutrail from './docutrail.md?raw';

export type Post = {
  slug: string;
  title: string;
  summary: string;
  date: string; // ISO date
  tags: string[];
  body: string; // Markdown
  repo?: string;
};

export const posts: Post[] = [
  {
    slug: 'docutrail',
    title: 'DocuTrail: teaching an agent to write the docs nobody wants to write',
    summary:
      'How I built an agent that clicks through a web app, captures each step and writes a reviewed Docusaurus guide, and the design decisions that made it reliable.',
    date: '2026-12-04',
    tags: ['Agents', 'Playwright', 'LiteLLM', 'FastAPI'],
    body: docutrail,
    repo: 'https://github.com/logeshwars/docutrail',
  },
];

export const readingMinutes = (md: string) => Math.max(1, Math.round(md.split(/\s+/).length / 220));

export const formatDate = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
