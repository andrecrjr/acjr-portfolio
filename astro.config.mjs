// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

export default defineConfig({
    output: 'server',
    site: 'https://ac-jr.com',
    adapter: node({
        mode: 'standalone',
        experimentalStaticHeaders: true,
    }),
    compressHTML: true,
    build: {
        inlineStylesheets: 'auto',
    },
    vite: {
        build: {
            cssMinify: true,
            minify: true,
        },
    },
});
