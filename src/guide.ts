import { GUIDE_ORDER } from './site';
import type { Lang } from './i18n';

export interface GuidePage {
  slug: string;
  title: string;
  Content: any;
  headings: { depth: number; slug: string; text: string }[];
  // true when the page has no translation yet and is shown in English.
  fallback: boolean;
}

// Written by the release CI: the guide in English and its Spanish translation.
const sources: Record<Lang, Record<string, any>> = {
  en: import.meta.glob<any>('./content/guide/*.md', { eager: true }),
  es: import.meta.glob<any>('./content/guide-es/*.md', { eager: true }),
};

function read(modules: Record<string, any>, fallback: boolean): GuidePage[] {
  return Object.entries(modules).map(([file, mod]) => {
    const slug = file.replace(/^.*\//, '').replace(/\.md$/, '');
    const headings = mod.getHeadings();
    const h1 = headings.find((h: { depth: number }) => h.depth === 1);
    return { slug, title: h1 ? h1.text : slug, Content: mod.Content, headings, fallback };
  });
}

// The guide's pages in lang, in GUIDE_ORDER, each titled by its first
// heading. A page the translation lacks is shown in English.
export function guidePages(lang: Lang): GuidePage[] {
  const pages = new Map(read(sources.en, lang !== 'en').map((p) => [p.slug, p]));
  if (lang !== 'en') for (const p of read(sources[lang], false)) pages.set(p.slug, p);
  const rank = (slug: string) => {
    const i = GUIDE_ORDER.indexOf(slug);
    return i === -1 ? GUIDE_ORDER.length : i;
  };
  return [...pages.values()].sort((a, b) => rank(a.slug) - rank(b.slug) || a.slug.localeCompare(b.slug));
}
