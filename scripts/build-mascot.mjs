// Builds the mascot sticker poses: node scripts/build-mascot.mjs
// Source: assets/mascot/croc-hoodie.png (cut out from the StuV Instagram artwork).
// Output: static/img/croc/<pose>.webp with white sticker outline and soft shadow.
// Props are drawn in a 700x640 design space and shifted by PAD on a larger canvas.
import sharp from 'sharp';

const SRC = 'assets/mascot/croc-hoodie.png';
const OUT = 'static/img/croc';
const PAD = { x: 40, y: 80 };
const W = 780;
const H = 740;
const croc = { x: 90, y: 120, w: 524, h: 470 }; // 2x source in design space

const stroke = (w = 7) =>
	`stroke="#1c2a1f" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const line = stroke();
/**
 * Paw gripping an edge at y: palm above, three fingers hanging over it.
 * @param {number} x
 * @param {number} y
 */
const hand = (x, y) => `
	<g transform="translate(${x} ${y})">
		<path d="M-46 4 C-48 -24 -28 -36 0 -36 C28 -36 48 -24 46 4 Z" fill="#5f9b3c" ${line}/>
		<g fill="#5f9b3c" ${stroke(6)}>
			<rect x="-40" y="-6" width="22" height="34" rx="11"/>
			<rect x="-12" y="-6" width="22" height="38" rx="11"/>
			<rect x="16" y="-6" width="22" height="34" rx="11"/>
		</g>
	</g>`;
/** Peek pose: px kept below the edge line (fingers); fixed crop so the edge position is known. */
const PEEK_BELOW = 50;
const PEEK_CROP = { left: 110, top: 160, width: 640 };

const props = {
	peek: { edge: 520, front: hand(240, 520) + hand(500, 520) },
	helmet: `
		<g transform="rotate(7 400 168)">
			<path d="M305 168 C302 98 350 74 400 74 C452 74 498 98 495 168 Z" fill="#ffc72c" ${line}/>
			<path d="M382 78 C378 110 380 145 384 168 M418 78 C422 110 420 145 416 168" fill="none" ${stroke(5)}/>
			<rect x="282" y="158" width="236" height="22" rx="11" fill="#f2a900" ${line}/>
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
		<g stroke="none">
			<rect x="150" y="70" width="18" height="34" rx="4" fill="#fcdde6" transform="rotate(-25 159 87)"/>
			<rect x="600" y="140" width="18" height="34" rx="4" fill="#c9c97e" transform="rotate(30 609 157)"/>
			<circle cx="230" cy="40" r="10" fill="#f47621"/><circle cx="630" cy="70" r="9" fill="#e2001a"/>
		</g>`,
	sunglasses: `
		<g transform="rotate(-6 330 250)">
			<ellipse cx="262" cy="255" rx="64" ry="46" fill="#161616" ${line}/>
			<ellipse cx="402" cy="248" rx="60" ry="44" fill="#161616" ${line}/>
			<path d="M324 250 Q334 236 344 248 M460 240 L540 222" fill="none" ${line}/>
			<path d="M226 236 L252 226 M370 228 L392 220" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".85"/>
		</g>`,
	megaphone: `
		<g transform="rotate(-22 520 540)">
			<rect x="430" y="512" width="56" height="50" rx="10" fill="#1c2a1f"/>
			<path d="M480 506 L630 446 L630 626 L480 566 Z" fill="#e2001a" ${line}/>
			<ellipse cx="630" cy="536" rx="20" ry="90" fill="#ff5a6b" ${line}/>
		</g>
		<path d="M672 380 q22 30 6 66 M700 354 q34 48 10 102" fill="none" ${stroke(6)}/>`,
	ticket: `
		<g transform="rotate(-10 260 560)">
			<rect x="110" y="488" width="300" height="136" rx="14" fill="#ffc72c" ${line}/>
			<path d="M330 498 V614" fill="none" stroke="#1c2a1f" stroke-width="4" stroke-dasharray="10 9"/>
			<text x="220" y="574" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="46" fill="#1c2a1f">TICKET</text>
			<path d="M370 536 l8 16 l18 2 l-13 12 l4 18 l-17 -9 l-16 9 l4 -18 l-13 -12 l18 -2 Z" fill="#e2001a"/>
		</g>`,
	cap: `
		<g transform="rotate(8 410 140)">
			<path d="M330 136 L330 176 Q410 204 490 176 L490 136 Z" fill="#161616" ${line}/>
			<path d="M250 120 L410 76 L570 122 L410 166 Z" fill="#262626" ${line}/>
			<path d="M410 120 L548 130 L552 206" fill="none" stroke="#ffc72c" stroke-width="6" stroke-linecap="round"/>
			<rect x="540" y="200" width="24" height="40" rx="6" fill="#ffc72c" ${stroke(4)}/>
			<circle cx="410" cy="120" r="9" fill="#ffc72c"/>
		</g>`,
	coffee: `
		<g transform="rotate(5 220 560)">
			<path d="M290 512 C340 512 340 590 290 590" fill="none" ${stroke(16)}/>
			<path d="M290 512 C330 512 330 590 290 590" fill="none" stroke="#ffffff" stroke-width="6"/>
			<path d="M140 486 H300 L292 616 C290 630 278 638 264 638 H176 C162 638 150 630 148 616 Z" fill="#ffffff" ${line}/>
			<ellipse cx="220" cy="488" rx="80" ry="14" fill="#6b3f22" ${stroke(5)}/>
			<path d="M220 560 C208 545 186 553 196 572 L220 594 L244 572 C254 553 232 545 220 560 Z" fill="#e2001a"/>
		</g>
		<path d="M194 470 c-14 -18 12 -26 0 -46 M226 466 c-14 -18 12 -26 0 -46" fill="none" stroke="#9aa1a6" stroke-width="6" stroke-linecap="round"/>`,
	bubble: `
		<path d="M60 40 H330 Q356 40 356 66 V180 Q356 206 330 206 H180 L132 252 L140 206 H60 Q34 206 34 180 V66 Q34 40 60 40 Z" fill="#ffffff" ${line}/>
		<text x="195" y="150" text-anchor="middle" font-family="Marker Felt, Comic Sans MS, sans-serif" font-weight="700" font-size="78" fill="#e2001a">Hi!</text>`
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
const image = `<image x="${croc.x}" y="${croc.y}" width="${croc.w}" height="${croc.h}" xlink:href="data:image/png;base64,${src.toString('base64')}"/>`;

const only = process.argv.slice(2);
for (const [name, def] of Object.entries(props)) {
	if (only.length && !only.includes(name)) continue;
	let body;
	let height = H;
	if (typeof def === 'string') {
		body = `<g filter="url(#st)">${image}${def}</g>`;
	} else {
		// Peek: croc clipped at the edge after the outline filter (clean cut), fingers hang over it.
		height = PAD.y + def.edge + PEEK_BELOW;
		body = `<clipPath id="edge"><rect x="-200" y="-200" width="${W + 400}" height="${def.edge + 200}"/></clipPath>
			<g clip-path="url(#edge)"><g filter="url(#st)">${image}</g></g>
			<g filter="url(#st)">${def.front}</g>`;
	}
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${height}">
		<defs>${sticker}</defs><g transform="translate(${PAD.x} ${PAD.y})">${body}</g></svg>`;
	const base = sharp(Buffer.from(svg));
	const cropped =
		typeof def === 'string'
			? base.trim({ threshold: 1 })
			: base.extract({ ...PEEK_CROP, height: height - PEEK_CROP.top });
	const info = await cropped
		.resize({ width: 560, withoutEnlargement: true })
		.webp({ quality: 86, alphaQuality: 90 })
		.toFile(`${OUT}/${name}.webp`);
	process.stdout.write(
		`${name} ${info.width}x${info.height} ${(info.size / 1024).toFixed(1)} kB\n`
	);
}
