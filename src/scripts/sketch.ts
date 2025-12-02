import type P5 from "p5";
import { controls, internal } from "./stores";

/** Sets up the sketch */
const setup = async (p5: typeof P5.prototype): Promise<void> => {
	const { width, height } = controls;

	p5.pixelDensity(1);
	p5.createCanvas(width, height);
};

/** Draws the sketch to the canvas */
const draw = (p5: typeof P5.prototype): void => {
	const {
		width,
		height,
		text,
		dotSize,
		fontSize,
		dotColor,
		bgColor,
		gridStep,
		blurAmount,
		useImage,
		useVideo,
	} = controls;

	// Følg ændringer i width/height fra UI
	if (p5.width !== width || p5.height !== height) {
		p5.resizeCanvas(width, height);
	}

	const cw = p5.width;
	const ch = p5.height;

	// 1) Lav masken på offscreen graphics
	const pg = p5.createGraphics(cw, ch);
	pg.pixelDensity(1);
	pg.clear();
	pg.background(0, 0);

	const img = internal.sourceImage;
	const vid = internal.sourceVideo;

	const haveVideo = useVideo && !!vid;
	const haveImage = useImage && img;

  if (haveVideo && vid) {
    // --- VIDEO SOM MASKE (live) ---
    // Fit video til canvas (contain)
    const vw = vid.width || cw;
    const vh = vid.height || ch;
    const scale = Math.min(cw / vw, ch / vh);
    const w = vw * scale;
    const h = vh * scale;
    const x = (cw - w) / 2;
    const y = (ch - h) / 2;

    // Brug det aktuelle frame fra videoen
    pg.image(vid, x, y, w, h);

	} else if (haveImage && img) {
		// --- BILLEDE SOM MASKE ---
		const scale = Math.min(cw / img.width, ch / img.height);
		const w = img.width * scale;
		const h = img.height * scale;
		const x = (cw - w) / 2;
		const y = (ch - h) / 2;

		pg.image(img, x, y, w, h);
	} else {
		// --- TEKST SOM MASKE ---
		const txt = (text || "miami").trim();

		pg.textAlign(p5.CENTER, p5.CENTER);
		pg.textSize(fontSize);
		pg.textStyle(p5.BOLD);
		pg.textLeading(fontSize * 0.9);
		pg.fill(255);
		pg.noStroke();

		const boxW = cw * 0.8;
		const boxH = ch * 0.8;
		const boxX = (cw - boxW) / 2;
		const boxY = (ch - boxH) / 2;

		pg.text(txt, boxX, boxY, boxW, boxH);
	}

	const usingTextMask = !haveVideo && !haveImage;

	// Blur masken for at få bløde former
	if (blurAmount > 0) {
		pg.filter(p5.BLUR, blurAmount);
	}

	pg.loadPixels();

	// 2) Baggrund
	p5.background(bgColor);
	p5.noStroke();
	p5.fill(dotColor);

	const step = Math.max(2, Math.floor(gridStep));

	// 3) Grid-baserede prikker
	for (let y = 0; y < ch; y += step) {
	for (let x = 0; x < cw; x += step) {
		const idx = 4 * (x + y * cw);
		const r = pg.pixels[idx + 0];
		const g = pg.pixels[idx + 1];
		const b = pg.pixels[idx + 2];
		const a = pg.pixels[idx + 3];

		// Lysstyrke 0–255
		const brightness = (r + g + b) / 3;

		// Brug alpha som styrke når vi har tekst (hvid tekst på transparent),
		// og brightness når vi har billede/video.
		const rawStrength = usingTextMask ? a / 255 : brightness / 255;

		// Helt gennemsigtige / helt mørke punkter = ingen prik
		if (rawStrength < 0.02) continue;

		// Easing-kurve: giver meget større forskel på små / store prikker
		const eased = Math.pow(rawStrength, 1.8); // justér 1.4–2.2 for mere/mindre kontrast

		// Min/max faktor på prikstørrelse
		const minFactor = 0.15; // hvor små prikker i yderkanten
		const maxFactor = 2.0;  // hvor store prikker i midten

		const factor = minFactor + (maxFactor - minFactor) * eased;
		const d = dotSize * factor;

		p5.circle(x, y, d);
	}
}
};

export { draw, setup };
