import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
    if (!site) throw new Error("Set Astro's site URL to generate the sitemap.");

    const homeURL = new URL('/', site).href;
    const workURL = new URL('/work', site).href;
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
	<url>
		<loc>${homeURL}</loc>
	</url>
	<url>
		<loc>${workURL}</loc>
	</url>
</urlset>`;

    return new Response(sitemap, {
        headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    });
};
