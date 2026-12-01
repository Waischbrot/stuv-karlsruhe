import QRCode from 'qrcode';

/** QR code as inline SVG markup (transparent background, ink modules). */
export function qrSvg(url: string): Promise<string> {
	return QRCode.toString(url, {
		type: 'svg',
		margin: 0,
		color: { dark: '#161616', light: '#0000' }
	});
}
