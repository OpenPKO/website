import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import { site } from './src/site.config';
import { socialPreviewHeight, socialPreviewVersion, socialPreviewWidth } from './src/social-preview';

const origin = 'https://openpko.org';

export default defineConfig({
	site: origin,
	integrations: [
		starlight({
			title: 'OpenPKO',
			description: site.tagline,
			favicon: '/favicon.ico',
			customCss: ['@fontsource/barlow/600.css', './src/styles/theme.css'],
			components: {
				Footer: './src/components/Footer.astro',
				Header: './src/components/Header.astro',
				Hero: './src/components/Hero.astro',
				MobileMenuFooter: './src/components/MobileMenuFooter.astro',
				ThemeProvider: './src/components/ThemeProvider.astro',
			},
			head: [
				{
					tag: 'meta',
					attrs: {
						property: 'og:image',
						content: `${origin}/social-preview.png?v=${await socialPreviewVersion()}`,
					},
				},
				{ tag: 'meta', attrs: { property: 'og:image:width', content: String(socialPreviewWidth) } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: String(socialPreviewHeight) } },
				{ tag: 'meta', attrs: { property: 'og:image:alt', content: `OpenPKO: ${site.tagline}` } },
				...(site.analyticsToken
					? [
							{
								tag: 'script' as const,
								attrs: {
									type: 'module',
									src: 'https://static.cloudflareinsights.com/beacon.min.js',
									'data-cf-beacon': JSON.stringify({ token: site.analyticsToken }),
								},
							},
						]
					: []),
			],
			sidebar: [
				{ label: 'Overview', slug: 'docs' },
				{ label: 'Server owners', items: [{ autogenerate: { directory: 'docs/server-owners' } }] },
			],
		}),
	],
});
