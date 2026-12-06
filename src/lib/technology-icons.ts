const aliases: Record<string, string> = {
    js: 'javascript',
    net: 'dotnet',
    next: 'nextdotjs',
    nextjs: 'nextdotjs',
    node: 'nodedotjs',
    nodejs: 'nodedotjs',
    pg: 'postgresql',
    pgsql: 'postgresql',
    postgres: 'postgresql',
    reactjs: 'react',
    tailwind: 'tailwindcss',
    ts: 'typescript',
    vanillajs: 'javascript',
};

const specialAliases: Record<string, string> = {
    'c#': 'csharp',
    'c++': 'cplusplus',
};

const categoryTags = new Set([
    'devtool',
    'landingpage',
    'microsaas',
    'opensource',
    'siteinstitucional',
]);

export function getTechnologyIcon(name: string): string | undefined {
    const label = name
        .trim()
        .toLowerCase()
        .replace(/\s+v?\d+(?:\.\d+)*$/, '');
    const normalized = label.replace(/[^a-z0-9]/g, '');

    if (!normalized || categoryTags.has(normalized)) return undefined;

    const slug = specialAliases[label] ?? aliases[normalized] ?? normalized;
    return 'https://cdn.simpleicons.org/' + slug;
}
