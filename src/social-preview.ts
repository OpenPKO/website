import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import sharp, { type OutputInfo } from 'sharp';
import { site } from './site.config';

export const socialPreviewWidth = 1200;
export const socialPreviewHeight = 630;

// The dark-theme values of these variables in src/styles/theme.css.
const backgroundColor = '#141517'; // --pko-surface-window
const nameColor = '#f2f3f4'; // --pko-ink
const taglineColor = '#bbbcbd'; // --sl-color-gray-2

const iconHeight = 300;
const iconGap = 72;
const taglineGap = 28;

export async function renderSocialPreview(): Promise<Buffer> {
	const icon = await sharp('src/assets/icon.png')
		.trim()
		.resize({ height: iconHeight })
		.png()
		.toBuffer({ resolveWithObject: true });
	const name = await renderText('OpenPKO', 'Barlow SemiBold 140', 'Barlow-SemiBold.ttf', nameColor);
	const tagline = await renderText(
		site.tagline,
		'Barlow Medium 54',
		'Barlow-Medium.ttf',
		taglineColor,
		name.info.width,
	);

	const textWidth = Math.max(name.info.width, tagline.info.width);
	const textHeight = name.info.height + taglineGap + tagline.info.height;
	const iconLeft = Math.round((socialPreviewWidth - icon.info.width - iconGap - textWidth) / 2);
	const textLeft = iconLeft + icon.info.width + iconGap;
	const nameTop = Math.round((socialPreviewHeight - textHeight) / 2);

	return sharp({
		create: {
			width: socialPreviewWidth,
			height: socialPreviewHeight,
			channels: 3,
			background: backgroundColor,
		},
	})
		.composite([
			{ input: icon.data, left: iconLeft, top: Math.round((socialPreviewHeight - icon.info.height) / 2) },
			{ input: name.data, left: textLeft, top: nameTop },
			{ input: tagline.data, left: textLeft, top: nameTop + name.info.height + taglineGap },
		])
		.png()
		.toBuffer();
}

export async function socialPreviewVersion(): Promise<string> {
	return createHash('sha256')
		.update(await renderSocialPreview())
		.digest('hex')
		.slice(0, 8);
}

function renderText(
	text: string,
	font: string,
	fontFile: string,
	color: string,
	wrapWidth?: number,
): Promise<{ data: Buffer; info: OutputInfo }> {
	return sharp({
		text: {
			text: `<span foreground="${color}">${text}</span>`,
			font,
			fontfile: resolve('src/assets/fonts', fontFile),
			width: wrapWidth,
			rgba: true,
		},
	})
		.png()
		.toBuffer({ resolveWithObject: true });
}
