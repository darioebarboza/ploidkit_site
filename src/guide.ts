import { GUIDE_ORDER } from './site';

export interface GuidePage {
  slug: string;
  title: string;
  Content: any;
  headings: { depth: number; slug: string; text: string }[];
}

// The guide's pages, from src/content/guide (written by the release CI), in
// GUIDE_ORDER, each titled by its first heading.
export async function guidePages(): Promise<GuidePage[]> {
  const modules = import.meta.glob<any>('./content/guide/*.md', { eager: true });
  const pages = Object.entries(modules).map(([file, mod]) => {
    const slug = file.replace(/^.*\//, '').replace(/\.md$/, '');
    const headings = mod.getHeadings();
    const h1 = headings.find((h: { depth: number }) => h.depth === 1);
    return { slug, title: h1 ? h1.text : slug, Content: mod.Content, headings };
  });
  const rank = (slug: string) => {
    const i = GUIDE_ORDER.indexOf(slug);
    return i === -1 ? GUIDE_ORDER.length : i;
  };
  return pages.sort((a, b) => rank(a.slug) - rank(b.slug) || a.slug.localeCompare(b.slug));
}
