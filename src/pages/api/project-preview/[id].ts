import type { APIRoute } from 'astro';
import { notionService } from '../../../lib/notion.ts';
import { captureProjectPreview } from '../../../lib/project-preview.ts';

export const prerender = false;

const notionPageIdPattern = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

export const GET: APIRoute = async ({ params }) => {
    const id = params.id;
    if (!id || !notionPageIdPattern.test(id)) return new Response(null, { status: 404 });

    const website = await notionService.getProjectWebsite(id);
    if (!website) return new Response(null, { status: 404 });

    try {
        const image = await captureProjectPreview(website);
        const body = new ArrayBuffer(image.byteLength);
        new Uint8Array(body).set(image);

        return new Response(body, {
            headers: {
                'Cache-Control': 'private, no-store',
                'Content-Type': 'image/png',
                'X-Content-Type-Options': 'nosniff',
            },
        });
    } catch (error) {
        console.error(`Failed to capture project preview (${id}):`, error);
        return new Response(null, {
            status: 502,
            headers: { 'Cache-Control': 'private, no-store' },
        });
    }
};
