import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { DEFAULT_LOCALE } from '../i18n/ui';
import { getBlogPostPath, getBlogPostsForLocale } from '../i18n/utils';

export async function GET(context) {
	const posts = await getBlogPostsForLocale(DEFAULT_LOCALE);
	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		items: posts.map((post) => ({
			...post.entry.data,
			link: getBlogPostPath(DEFAULT_LOCALE, post.slug),
		})),
	});
}
