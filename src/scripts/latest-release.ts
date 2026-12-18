export interface ReleaseFile {
	name: string;
	size: number;
	url: string;
}

export interface Release {
	version: string;
	url: string;
	files: ReleaseFile[];
}

export type LatestRelease = { status: 'found'; release: Release } | { status: 'none' } | { status: 'failed' };

export type Platform = 'windows-x64' | 'linux-x64' | 'macos-arm64' | 'macos-x64';

export type Program = 'client' | 'conversion-tool';

const conversionToolPrefix = 'OpenPKO-Conversion-';

const conversionToolArchives: Record<Platform, string> = {
	'windows-x64': 'zip',
	'linux-x64': 'tar.gz',
	'macos-arm64': 'zip',
	'macos-x64': 'zip',
};

export function conversionToolFileName(platform: Platform, version: string): string {
	return `${conversionToolPrefix}${version}-${platform}.${conversionToolArchives[platform]}`;
}

export function releasesPage(repository: string): string {
	return `https://github.com/${repository}/releases`;
}

const requests = new Map<string, Promise<LatestRelease>>();

export function readLatestRelease(repository: string): Promise<LatestRelease> {
	let answer = requests.get(repository);

	if (!answer) {
		answer = readCachedOrFetch(repository);
		requests.set(repository, answer);
	}

	return answer;
}

export function findFile(release: Release, program: Program, platform: Platform): ReleaseFile | undefined {
	return release.files.find(
		(file) =>
			file.name.startsWith(conversionToolPrefix) === (program === 'conversion-tool') &&
			file.name.includes(`-${platform}.`),
	);
}

export function fillReleaseLinks(container: ParentNode, release: Release, program: Program): void {
	for (const link of container.querySelectorAll<HTMLAnchorElement>('[data-platform]')) {
		const file = findFile(release, program, link.dataset.platform as Platform);

		link.href = file ? file.url : release.url;
		link.querySelector('[data-meta]')!.textContent = file
			? `${release.version} · ${formatSize(file.size)}`
			: release.version;
	}
}

export function formatSize(bytes: number): string {
	const megabytes = bytes / 1_000_000;

	return `${megabytes.toFixed(megabytes < 10 ? 1 : 0)} MB`;
}

async function readCachedOrFetch(repository: string): Promise<LatestRelease> {
	const key = `openpko:latest-release:${repository}`;
	const cached = readSession(key);

	if (cached) {
		return cached;
	}

	const answer = await fetchLatestRelease(repository);

	if (answer.status !== 'failed') {
		writeSession(key, answer);
	}

	return answer;
}

async function fetchLatestRelease(repository: string): Promise<LatestRelease> {
	try {
		const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`, {
			headers: { Accept: 'application/vnd.github+json' },
		});

		if (response.status === 404) {
			return { status: 'none' };
		}

		if (!response.ok) {
			return { status: 'failed' };
		}

		const release = parseRelease(await response.json());

		return release ? { status: 'found', release } : { status: 'failed' };
	} catch {
		return { status: 'failed' };
	}
}

function parseRelease(body: unknown): Release | null {
	if (!isRecord(body) || typeof body.tag_name !== 'string' || typeof body.html_url !== 'string') {
		return null;
	}

	if (!Array.isArray(body.assets)) {
		return null;
	}

	const files = body.assets.flatMap((asset): ReleaseFile[] =>
		isRecord(asset) &&
		typeof asset.name === 'string' &&
		typeof asset.size === 'number' &&
		typeof asset.browser_download_url === 'string'
			? [{ name: asset.name, size: asset.size, url: asset.browser_download_url }]
			: [],
	);

	return { version: body.tag_name, url: body.html_url, files };
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function readSession(key: string): LatestRelease | null {
	try {
		const text = sessionStorage.getItem(key);

		return text ? (JSON.parse(text) as LatestRelease) : null;
	} catch {
		return null;
	}
}

function writeSession(key: string, answer: LatestRelease): void {
	try {
		sessionStorage.setItem(key, JSON.stringify(answer));
	} catch {}
}
