import { lookup } from 'node:dns/promises';
import type { LookupAddress } from 'node:dns';
import { isIP } from 'node:net';
import { chromium, type Browser } from 'playwright';

const maxImageBytes = 5 * 1024 * 1024;
const browserViewport = { width: 960, height: 600 };
let browserPromise: Promise<Browser> | undefined;
let captureQueue = Promise.resolve();

function isPrivateAddress(address: string): boolean {
    if (isIP(address) === 4) {
        const [first, second, third] = address.split('.').map(Number);
        return (
            first === 0 ||
            first === 10 ||
            first === 127 ||
            first >= 224 ||
            (first === 100 && second >= 64 && second <= 127) ||
            (first === 169 && second === 254) ||
            (first === 172 && second >= 16 && second <= 31) ||
            (first === 192 && (second === 168 || (second === 0 && third <= 2))) ||
            (first === 198 &&
                (second === 18 || second === 19 || (second === 51 && third === 100))) ||
            (first === 203 && second === 0 && third === 113)
        );
    }

    const normalized = address.toLowerCase();
    return (
        isIP(address) !== 6 ||
        !/^2[0-9a-f]{3}:|^3[0-9a-f]{3}:/.test(normalized) ||
        normalized.startsWith('2001:db8:')
    );
}

async function isPublicHost(hostname: string): Promise<boolean> {
    const host = hostname.toLowerCase().replace(/\.$/, '');
    if (
        !host ||
        host === 'localhost' ||
        host.endsWith('.localhost') ||
        host.endsWith('.local') ||
        host.endsWith('.internal') ||
        host === 'github.com' ||
        host.endsWith('.github.com')
    ) {
        return false;
    }

    const unwrappedHost = host.replace(/^\[|\]$/g, '');
    if (isIP(unwrappedHost)) return !isPrivateAddress(unwrappedHost);

    let addresses: LookupAddress[];
    try {
        addresses = await lookup(unwrappedHost, { all: true, verbatim: true });
    } catch {
        return false;
    }

    return addresses.length > 0 && addresses.every(({ address }) => !isPrivateAddress(address));
}

async function isPublicWebUrl(
    value: string,
    checkedHosts: Map<string, Promise<boolean>>,
): Promise<boolean> {
    let url: URL;
    try {
        url = new URL(value);
    } catch {
        return false;
    }

    if (
        (url.protocol !== 'https:' && url.protocol !== 'http:') ||
        url.username ||
        url.password ||
        (url.port && url.port !== (url.protocol === 'https:' ? '443' : '80'))
    ) {
        return false;
    }

    const host = url.hostname.toLowerCase();
    let check = checkedHosts.get(host);
    if (!check) {
        check = isPublicHost(host);
        checkedHosts.set(host, check);
    }
    return check;
}

async function getBrowser(): Promise<Browser> {
    if (browserPromise) {
        const browser = await browserPromise;
        if (browser.isConnected()) return browser;
    }

    browserPromise = chromium.launch({ headless: true }).catch((error: unknown) => {
        browserPromise = undefined;
        throw error;
    });
    return browserPromise;
}

async function capture(url: string): Promise<Uint8Array> {
    const checkedHosts = new Map<string, Promise<boolean>>();
    if (!(await isPublicWebUrl(url, checkedHosts))) {
        throw new Error('Project preview URL is not a public website');
    }

    const browser = await getBrowser();
    const context = await browser.newContext({
        viewport: browserViewport,
        deviceScaleFactor: 1,
        serviceWorkers: 'block',
        reducedMotion: 'reduce',
    });

    try {
        const page = await context.newPage();
        await page.route('**/*', async (route) => {
            if (await isPublicWebUrl(route.request().url(), checkedHosts)) {
                await route.continue();
            } else {
                await route.abort('blockedbyclient');
            }
        });
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 12_000 });
        await page.waitForTimeout(350);

        const image = await page.screenshot({
            type: 'png',
            fullPage: false,
            animations: 'disabled',
            timeout: 5_000,
        });
        if (image.byteLength > maxImageBytes) {
            throw new Error('Project preview exceeds the PNG size limit');
        }
        return image;
    } finally {
        await context.close();
    }
}

export function captureProjectPreview(url: string): Promise<Uint8Array> {
    const task = captureQueue.then(() => capture(url));
    captureQueue = task.then(
        () => undefined,
        () => undefined,
    );
    return task;
}
