import type { APIRoute } from 'astro';
import { renderSocialPreview } from '../social-preview';

export const GET: APIRoute = async () =>
	new Response(new Uint8Array(await renderSocialPreview()), { headers: { 'Content-Type': 'image/png' } });
