import { Client, type PageObjectResponse } from '@notionhq/client';

const notionApiKey = import.meta.env.NOTION_API_KEY || import.meta.env.NOTION_TOKEN;
const notionDatabaseId = import.meta.env.NOTION_DATABASE_KEY || import.meta.env.NOTION_DATABASE_ID;

const notion = new Client({
    auth: notionApiKey,
});

export interface NotionPage {
    id: string;
    title: string;
    description?: string;
    status?: string;
    tags?: string[];
    technologies?: string[];
    url?: string;
    createdTime: string;
    lastEditedTime: string;
    properties?: Record<string, unknown>;
}

export class NotionService {
    private databaseId?: string;
    private dataSourceId?: string;

    constructor(databaseId?: string) {
        this.databaseId = databaseId || notionDatabaseId;
    }

    isConfigured(): boolean {
        return Boolean(notionApiKey && this.databaseId);
    }

    private async getDataSourceId(): Promise<string> {
        if (this.dataSourceId) {
            return this.dataSourceId;
        }

        if (!this.databaseId) {
            throw new Error('Notion database ID is not configured');
        }

        const database = await notion.databases.retrieve({
            database_id: this.databaseId,
        });

        if (!('data_sources' in database) || database.data_sources.length === 0) {
            throw new Error('No data source found for the configured Notion database');
        }

        this.dataSourceId = database.data_sources[0].id;
        return this.dataSourceId;
    }

    async getPages(pageSize = 10): Promise<NotionPage[]> {
        if (!this.isConfigured()) {
            return [];
        }

        try {
            const response = await notion.dataSources.query({
                data_source_id: await this.getDataSourceId(),
                page_size: pageSize,
                result_type: 'page',
                sorts: [
                    {
                        timestamp: 'last_edited_time',
                        direction: 'descending',
                    },
                ],
            });

            return Promise.all(
                response.results.map((page) =>
                    this.transformPageWithContent(page as PageObjectResponse),
                ),
            );
        } catch (error) {
            console.error('Error fetching Notion pages:', error);
            return [];
        }
    }

    async getAllPages(): Promise<NotionPage[]> {
        if (!this.isConfigured()) {
            return [];
        }

        try {
            const pages: PageObjectResponse[] = [];
            let cursor: string | undefined;
            let hasMore = true;

            while (hasMore) {
                const response = await notion.dataSources.query({
                    data_source_id: await this.getDataSourceId(),
                    page_size: 100,
                    result_type: 'page',
                    sorts: [
                        {
                            timestamp: 'last_edited_time',
                            direction: 'descending',
                        },
                    ],
                    ...(cursor ? { start_cursor: cursor } : {}),
                });

                pages.push(...(response.results as PageObjectResponse[]));
                hasMore = response.has_more;
                cursor = response.next_cursor ?? undefined;

                if (hasMore && !cursor) {
                    throw new Error('Notion returned more pages without a cursor');
                }
            }

            return Promise.all(pages.map((page) => this.transformPageWithContent(page)));
        } catch (error) {
            console.error('Error fetching all Notion pages:', error);
            throw error;
        }
    }

    async getPagesByFilter(filter: any, pageSize = 10): Promise<NotionPage[]> {
        if (!this.isConfigured()) {
            return [];
        }

        try {
            const response = await notion.dataSources.query({
                data_source_id: await this.getDataSourceId(),
                filter,
                page_size: pageSize,
                result_type: 'page',
                sorts: [
                    {
                        timestamp: 'last_edited_time',
                        direction: 'descending',
                    },
                ],
            });

            return Promise.all(
                response.results.map((page) =>
                    this.transformPageWithContent(page as PageObjectResponse),
                ),
            );
        } catch (error) {
            console.error('Error fetching filtered Notion pages:', error);
            return [];
        }
    }

    private async transformPageWithContent(page: PageObjectResponse): Promise<NotionPage> {
        const transformedPage = this.transformPage(page);

        if (transformedPage.description) {
            return transformedPage;
        }

        try {
            const response = await notion.blocks.children.list({
                block_id: page.id,
                page_size: 10,
            });
            const description = response.results
                .map((block) =>
                    block.type === 'paragraph' && 'paragraph' in block
                        ? block.paragraph.rich_text
                              .map((part) => part.plain_text)
                              .join('')
                              .trim()
                        : '',
                )
                .find(Boolean);

            return description ? { ...transformedPage, description } : transformedPage;
        } catch (error) {
            console.error(`Error fetching Notion page content (${page.id}):`, error);
            return transformedPage;
        }
    }

    private transformPage(page: PageObjectResponse): NotionPage {
        const properties = page.properties;
        const isTechnologyProperty = (name: string) =>
            [
                'tech',
                'technologies',
                'technology',
                'techstack',
                'stack',
                'technologystack',
            ].includes(name.toLowerCase().replace(/[^a-z0-9]/g, ''));

        const titleProperty = Object.values(properties).find(
            (property) => property.type === 'title',
        );
        const title = titleProperty?.title.map((part) => part.plain_text).join('') || 'Untitled';

        const descriptionProperty = Object.values(properties).find(
            (property) => property.type === 'rich_text',
        );
        const description = descriptionProperty?.rich_text.map((part) => part.plain_text).join('');

        const statusProperty = Object.values(properties).find(
            (property) => property.type === 'select',
        );
        const status = statusProperty?.select?.name;

        const tagsProperty = Object.entries(properties).find(
            ([name, property]) => property.type === 'multi_select' && !isTechnologyProperty(name),
        )?.[1];
        const tags = tagsProperty?.multi_select.map((tag) => tag.name) || [];
        const technologiesProperty = Object.entries(properties).find(
            ([name, property]) => property.type === 'multi_select' && isTechnologyProperty(name),
        )?.[1];
        const technologies =
            technologiesProperty?.type === 'multi_select'
                ? technologiesProperty.multi_select.map((technology) => technology.name)
                : [];

        const urlProperty = Object.values(properties).find((property) => property.type === 'url');
        const url = urlProperty?.url;

        return {
            id: page.id,
            title,
            description,
            status,
            tags,
            technologies,
            url,
            createdTime: page.created_time,
            lastEditedTime: page.last_edited_time,
            properties,
        };
    }
}

export const notionService = new NotionService();
