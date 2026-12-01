// Builds the mascot sticker variants: node scripts/build-mascot.mjs
// Source: assets/mascot/croc-hoodie.png (cut out from the StuV Instagram artwork).
// Output: static/img/croc/<variant>.webp with white sticker outline and soft shadow.
import sharp from 'sharp';

const SRC = 'assets/mascot/croc-hoodie.png';
const OUT = 'static/img/croc';
const W = 700;
const H = 640;
const croc = { x: 90, y: 120, w: 524, h: 470 }; // 2x source, placed on the canvas

const stroke = (w = 7) =>
	`stroke="#1c2a1f" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const line = stroke();
const props = {
	peek: '',
	helmet: `
		<g transform="rotate(-8 400 170)">
			<path d="M262 186 C258 70 330 36 400 36 C470 36 540 70 538 186 Z" fill="#ffc72c" ${line}/>
			<path d="M372 40 C368 90 370 150 376 186 M428 40 C434 90 432 150 424 186" fill="none" ${stroke(5)}/>
			<path d="M226 186 H574 C590 186 590 212 574 212 H226 C210 212 210 186 226 186 Z" fill="#f2a900" ${line}/>
		</g>`,
	sign: `
		<g transform="rotate(-4 380 545)">
			<rect x="110" y="470" width="540" height="150" rx="14" fill="#fffdf6" ${line}/>
			<circle cx="140" cy="500" r="7" fill="#1c2a1f"/><circle cx="620" cy="500" r="7" fill="#1c2a1f"/>
		</g>`,
	letter: `
		<g transform="rotate(7 470 545)">
			<rect x="340" y="455" width="270" height="175" rx="10" fill="#ffffff" ${line}/>
			<path d="M342 462 L475 560 L608 462" fill="none" ${line}/>
			<path d="M475 522 C455 496 422 512 440 540 L475 572 L510 540 C528 512 495 496 475 522 Z" fill="#e2001a" ${stroke(5)}/>
		</g>`,
	ball: `
		<g transform="rotate(-12 205 548)">
			<circle cx="205" cy="548" r="82" fill="#f47621" ${line}/>
			<path d="M123 548 H287 M205 466 V630" fill="none" ${stroke(5)}/>
			<path d="M148 488 C180 520 180 576 148 608 M262 488 C230 520 230 576 262 608" fill="none" ${stroke(5)}/>
		</g>`,
	party: `
		<g transform="rotate(14 430 120)">
			<path d="M360 186 L440 6 L520 186 Z" fill="#e2001a" ${line}/>
			<path d="M392 116 L486 102 M374 156 L506 140 M412 70 L466 62" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
			<circle cx="440" cy="2" r="20" fill="#ffc72c" ${stroke(5)}/>
		</g>
		<g ${stroke(0)}>
			<rect x="150" y="70" width="18" height="34" rx="4" fill="#fcdde6" transform="rotate(-25 159 87)"/>
			<rect x="600" y="140" width="18" height="34" rx="4" fill="#c9c97e" transform="rotate(30 609 157)"/>
			<circle cx="230" cy="40" r="10" fill="#f47621"/><circle cx="630" cy="70" r="9" fill="#e2001a"/>
		</g>`
};

const sticker = `
	<filter id="st" x="-10%" y="-10%" width="120%" height="125%">
		<feMorphology in="SourceAlpha" operator="dilate" radius="11" result="g"/>
		<feFlood flood-color="#fff"/><feComposite in2="g" operator="in" result="o"/>
		<feGaussianBlur in="g" stdDeviation="10" result="b"/><feOffset in="b" dy="10" result="s"/>
		<feFlood flood-color="#000" flood-opacity=".16"/><feComposite in2="s" operator="in" result="sh"/>
		<feMerge><feMergeNode in="sh"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>
	</filter>`;

const src = await sharp(SRC).resize(croc.w, croc.h, { kernel: 'lanczos3' }).png().toBuffer();
const href = `data:image/png;base64,${src.toString('base64')}`;

for (const [name, svgProps] of Object.entries(props)) {
	// peek: head and shoulders only, for sitting on edges
	const height = name === 'peek' ? 540 : H;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${height}">
		<defs>${sticker}</defs>
		<g filter="url(#st)">
			<image x="${croc.x}" y="${croc.y}" width="${croc.w}" height="${croc.h}" xlink:href="${href}"/>
			${svgProps}
		</g></svg>`;
	const info = await sharp(Buffer.from(svg))
		.trim({ threshold: 1 })
		.resize({ width: 520, withoutEnlargement: true })
		.webp({ quality: 86, alphaQuality: 90 })
		.toFile(`${OUT}/${name}.webp`);
	console.log(name, `${info.width}x${info.height}`, `${(info.size / 1024).toFixed(1)} kB`);
}
