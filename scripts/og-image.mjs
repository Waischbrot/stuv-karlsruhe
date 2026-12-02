// Builds static/og.jpg, the default link preview (1200×630): campus photo with the StuV logo.
// Title and description come from the page meta tags, so the image carries no text of its own.
// Run after changing the hero photo or logo: node scripts/og-image.mjs
import sharp from 'sharp';

const W = 1200;
const H = 630;
const logo = await sharp('static/logo-stuv.png').resize({ height: 130 }).png().toBuffer();
const { width: lw = 0, height: lh = 0 } = await sharp(logo).metadata();
const pad = 36;
const frame = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
	<rect width="${W}" height="${H}" fill="#000" fill-opacity=".12"/>
	<rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3"/>
	<rect x="64" y="${H - 64 - lh - 2 * pad}" width="${lw + 2 * pad}" height="${lh + 2 * pad}" fill="#f7f7f7"/>
</svg>`;
await sharp('static/img/hero-campus.webp')
	.resize(W, H, { fit: 'cover' })
	.composite([
		{ input: Buffer.from(frame), top: 0, left: 0 },
		{ input: logo, top: H - 64 - lh - pad, left: 64 + pad }
	])
	.jpeg({ quality: 84, mozjpeg: true })
	.toFile('static/og.jpg');
console.log('static/og.jpg');
