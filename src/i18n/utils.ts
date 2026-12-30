import { type CollectionEntry, getCollection } from 'astro:content';
import { DEFAULT_LOCALE, LOCALES, type Locale, UI } from './ui';

export function normalizeLocale(locale?: string): Locale {
	return locale === 'es' ? 'es' : DEFAULT_LOCALE;
}

export function useTranslations(locale: Locale) {
	return UI[locale];
}

export function getDateLocale(locale: Locale): string {
	return locale === 'es' ? 'es-ES' : 'en-US';
}

export function getLocalizedPath(pathname: string, targetLocale: Locale): string {
	const cleaned = pathname.startsWith('/') ? pathname : `/${pathname}`;
	const segments = cleaned.split('/').filter(Boolean);

	if (segments.length > 0 && (LOCALES as readonly string[]).includes(segments[0])) {
		segments.shift();
	}

	const rest = segments.join('/');
	if (targetLocale === DEFAULT_LOCALE) {
		return rest ? `/${rest}${cleaned.endsWith('/') ? '/' : ''}` : '/';
	}
	return rest ? `/${targetLocale}/${rest}${cleaned.endsWith('/') ? '/' : ''}` : `/${targetLocale}/`;
}

export function getHomePath(locale: Locale): string {
	return locale === DEFAULT_LOCALE ? '/' : `/${locale}/`;
}

export function getProjectsAnchor(locale: Locale): string {
	return locale === DEFAULT_LOCALE ? '/#proyectos' : `/${locale}/#proyectos`;
}

export function getBlogIndexPath(locale: Locale): string {
	return locale === DEFAULT_LOCALE ? '/blog' : `/${locale}/blog`;
}

export function getBlogPostPath(locale: Locale, slug: string): string {
	return locale === DEFAULT_LOCALE ? `/blog/${slug}/` : `/${locale}/blog/${slug}/`;
}

export interface ParsedBlogPost {
	slug: string;
	contentLocale: Locale;
	isFallback: boolean;
	entry: CollectionEntry<'blog'>;
}

export function parsePostIdentity(entry: CollectionEntry<'blog'>): {
	slug: string;
	contentLocale: Locale;
} {
	const match = entry.id.match(/^(en|es)\/(.+)$/);
	if (match) {
		return {
			contentLocale: match[1] as Locale,
			slug: match[2],
		};
	}
	return {
		contentLocale: entry.data.lang ?? DEFAULT_LOCALE,
		slug: entry.id,
	};
}

/**
 * Returns blog posts resolved for the requested locale.
 * Prefers a translation matching `locale` for each canonical slug and
 * gracefully falls back to the other locale when a post has not been translated yet.
 */
export async function getBlogPostsForLocale(locale: Locale): Promise<ParsedBlogPost[]> {
	const entries = await getCollection('blog');
	const bySlug = new Map<string, Partial<Record<Locale, CollectionEntry<'blog'>>>>();

	for (const entry of entries) {
		const { slug, contentLocale } = parsePostIdentity(entry);
		const group = bySlug.get(slug) ?? {};
		group[contentLocale] = entry;
		bySlug.set(slug, group);
	}

	const fallbackLocale: Locale = locale === 'en' ? 'es' : 'en';
	const resolved: ParsedBlogPost[] = [];

	for (const [slug, group] of bySlug.entries()) {
		const exact = group[locale];
		if (exact) {
			resolved.push({
				slug,
				contentLocale: locale,
				isFallback: false,
				entry: exact,
			});
			continue;
		}
		const fallback = group[fallbackLocale];
		if (fallback) {
			resolved.push({
				slug,
				contentLocale: fallbackLocale,
				isFallback: true,
				entry: fallback,
			});
		}
	}

	return resolved.sort(
		(a, b) => b.entry.data.pubDate.valueOf() - a.entry.data.pubDate.valueOf(),
	);
}
