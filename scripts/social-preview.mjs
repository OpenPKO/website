import sharp from 'sharp';

const width = 1200;
const height = 630;
const iconSize = 420;
const background = '#141517';

const icon = await sharp('src/assets/icon.png').resize(iconSize, iconSize).toBuffer();

await sharp({ create: { width, height, channels: 3, background } })
	.composite([{ input: icon }])
	.png()
	.toFile('public/social-preview.png');
