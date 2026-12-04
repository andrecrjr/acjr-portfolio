export enum Technology {
    React = 'React',
    TypeScript = 'TypeScript',
    JavaScript = 'JavaScript',
    Python = 'Python',
    NextJs = 'Next.js',
    NodeJs = 'Node.js',
    Vite = 'Vite',
    Docker = 'Docker',
    GraphQL = 'GraphQL',
    TailwindCss = 'Tailwind CSS',
    PostgreSQL = 'PostgreSQL',
    Bun = 'Bun',
    Storybook = 'Storybook',
}

const technologyIcons: Record<Technology, string> = {
    [Technology.React]: '/icons/technology/react.png',
    [Technology.TypeScript]: '/icons/technology/typescript.png',
    [Technology.JavaScript]: '/icons/technology/javascript.png',
    [Technology.Python]: '/icons/technology/python.png',
    [Technology.NextJs]: '/icons/technology/nextdotjs.png',
    [Technology.NodeJs]: '/icons/technology/nodedotjs.png',
    [Technology.Vite]: '/icons/technology/vite.png',
    [Technology.Docker]: '/icons/technology/docker.png',
    [Technology.GraphQL]: '/icons/technology/graphql.png',
    [Technology.TailwindCss]: '/icons/technology/tailwindcss.png',
    [Technology.PostgreSQL]: '/icons/technology/postgresql.png',
    [Technology.Bun]: '/icons/technology/bun.png',
    [Technology.Storybook]: '/icons/technology/storybook.png',
};

const technologyAliases: Record<string, Technology> = {
    bun: Technology.Bun,
    docker: Technology.Docker,
    graphql: Technology.GraphQL,
    javascript: Technology.JavaScript,
    js: Technology.JavaScript,
    vanillajs: Technology.JavaScript,
    next: Technology.NextJs,
    nextjs: Technology.NextJs,
    node: Technology.NodeJs,
    nodejs: Technology.NodeJs,
    postgres: Technology.PostgreSQL,
    postgresql: Technology.PostgreSQL,
    pgsql: Technology.PostgreSQL,
    python: Technology.Python,
    react: Technology.React,
    reactjs: Technology.React,
    storybook: Technology.Storybook,
    tailwind: Technology.TailwindCss,
    tailwindcss: Technology.TailwindCss,
    ts: Technology.TypeScript,
    typescript: Technology.TypeScript,
    vite: Technology.Vite,
};

function normalizeTechnologyName(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .replace(/\d+$/, '');
}

export function getTechnologyIcon(name: string): string | undefined {
    const technology = technologyAliases[normalizeTechnologyName(name)];
    return technology ? technologyIcons[technology] : undefined;
}
