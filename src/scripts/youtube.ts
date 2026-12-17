const videoIdPattern = /^[\w-]{11}$/;

export function youTubeVideoId(address: string): string {
	const id = findVideoId(new URL(address));

	if (!id || !videoIdPattern.test(id)) {
		throw new Error(`Not a YouTube video address: ${address}`);
	}

	return id;
}

function findVideoId(url: URL): string | null | undefined {
	const host = url.hostname.replace(/^(www|m)\./, '');

	if (host === 'youtu.be') {
		return url.pathname.slice(1);
	}

	if (host !== 'youtube.com' && host !== 'youtube-nocookie.com') {
		return null;
	}

	if (url.pathname === '/watch') {
		return url.searchParams.get('v');
	}

	return /^\/(?:embed|shorts|live)\/([^/]+)/.exec(url.pathname)?.[1];
}
