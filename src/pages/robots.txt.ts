import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
    if (!site) throw new Error("Set Astro's site URL to generate robots.txt.");

    const sitemapURL = new URL('sitemap.xml', site);
    const robots = ['User-agent: *', 'Allow: /', `Sitemap: ${sitemapURL.href}`, ''].join('\n');

    return new Response(robots, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
};
