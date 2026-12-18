import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import { site } from './src/site.config';

const origin = 'https://openpko.org';

export default defineConfig({
	site: origin,
	redirects: {
		'/discord': site.discordInvite,
	},
	integrations: [
		starlight({
			title: 'OpenPKO',
			description: 'An open-source client for Tales of Pirates.',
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
				{ tag: 'meta', attrs: { property: 'og:image', content: `${origin}/social-preview.png` } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				...(site.analyticsToken
					? [
							{
								tag: 'script' as const,
								attrs: {
									defer: true,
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
