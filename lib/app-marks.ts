/**
 * Los logos de los seis productos (2026-12-28): la geometría y los tonos, puros
 * y sin React. Los pinta `AppMark` (`components/sky.tsx`) y con ellos genera el
 * kit de cada app `ondesk/scripts/render-brand.mjs`: no hay otra copia.
 *
 * La gramática es la del planeta de OnDesk: una pieza iluminada (degradado
 * radial con la luz arriba a la izquierda), otra lisa en un segundo tono y un
 * corte limpio entre las dos. viewBox de 64.
 *
 * Versiones: `light` y `dark` (para fondo claro u oscuro), `mono` (un color,
 * `currentColor`, con la segunda pieza al 55 %) y `small`, para 18 px o menos,
 * que abre los cortes de Vault, Orbit y Atlas.
 */
import type { ProductId } from "./lines";
import { mixHex } from "./nova-star";

/** El color de cada app: el mismo que `--sk-{id}` en `styles/sky.css`. */
export const APP_HUE: Record<ProductId, string> = {
	pulse: "#0b9fb3",
	vault: "#17996a",
	orbit: "#ee6c2b",
	nexus: "#4466f2",
	halo: "#8f55e8",
	atlas: "#5aa82e",
};

export type AppMarkVariant = "light" | "dark" | "mono";

interface Paint {
	/** El relleno de la pieza iluminada. */
	body: string;
	/** El segundo tono, como relleno y como trazo. */
	second: string;
	secondStroke: string;
	/** La zona común de Nexus; en `mono` no se pinta: queda calada. */
	overlap: string | null;
	small: boolean;
	/** El id de una pieza de `<defs>`, propio de esta instancia. */
	id: (key: string) => string;
}

interface Shape {
	defs: string;
	art: string;
}

const WHITE = "#ffffff";
const INK = "#0e1b2e";

/** Una máscara sobre todo el lienzo: lo negro de `cut` se quita. */
const mask = (id: string, cut: string) =>
	`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><rect width="64" height="64" fill="#fff"/>${cut}</mask>`;

const ellipse = (rx: number, ry: number) => `M${32 - rx} 32a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

const SHAPES: Record<ProductId, (p: Paint) => Shape> = {
	/** Una esfera y la onda que crece detrás. */
	pulse: ({ body, second, id }) => ({
		defs: mask(id("a"), `<circle cx="23.5" cy="40.5" r="23.5" fill="#000"/>`),
		art: `<circle cx="23.5" cy="40.5" r="19" ${body}/><circle cx="32.5" cy="31.5" r="27" ${second} mask="url(#${id("a")})"/>`,
	}),
	/** Una puerta redonda con su cerradura. */
	vault: ({ body, secondStroke, small, id }) => ({
		defs: mask(
			id("a"),
			`<g transform="translate(32 ${small ? 33 : 32.5}) scale(${small ? 1.22 : 1}) translate(-32 -33)"><circle cx="32" cy="27.5" r="6.8" fill="#000"/><path d="M29.4 29H34.6L37 43.5H27Z" fill="#000" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/></g>`,
		),
		art: `<circle cx="32" cy="32" r="${small ? 20 : 20.5}" ${body} mask="url(#${id("a")})"/><circle cx="32" cy="32" r="${small ? 27.25 : 26.2}" fill="none" ${secondStroke} stroke-width="${small ? 5.5 : 4.6}"/>`,
	}),
	/** Un planeta y su anillo: la mitad de atrás se esconde, la de delante corta el planeta. */
	orbit: ({ body, second, small, id }) => {
		// inner/outer: el anillo. gap*: las dos curvas del corte, su altura en el centro y en los extremos.
		const o = small
			? { outerY: 11.5, innerX: 24.5, innerY: 4, gapTop: -1.5, gapBottom: 16.2, endTop: -3, endBottom: 13.5 }
			: { outerY: 10.4, innerX: 24.4, innerY: 4.8, gapTop: 1.6, gapBottom: 13.7, endTop: -1, endBottom: 11.5 };
		const tilt = `transform="rotate(-28 32 32)"`;
		const gap = `M6 ${32 + o.endTop}Q32 ${32 + 2 * o.gapTop - o.endTop} 58 ${32 + o.endTop}V${32 + o.endBottom}Q32 ${32 + 2 * o.gapBottom - o.endBottom} 6 ${32 + o.endBottom}Z`;
		return {
			defs:
				mask(id("a"), `<path ${tilt} d="${gap}" fill="#000"/>`) +
				mask(id("b"), `<circle cx="32" cy="32" r="${o.innerX}" fill="#000"/><path d="M-20 32H84V84H-20Z" ${tilt} fill="#fff"/>`),
			// La máscara va en el grupo: sobre el propio trazado giraría dos veces.
			art: `<circle cx="32" cy="32" r="21" ${body} mask="url(#${id("a")})"/><g mask="url(#${id("b")})"><path ${tilt} fill-rule="evenodd" d="${ellipse(31.5, o.outerY)}${ellipse(o.innerX, o.innerY)}" ${second}/></g>`,
		};
	},
	/** Dos esferas que comparten un espacio. */
	nexus: ({ body, second, overlap, id }) => {
		const near = `cx="21.5" cy="38.5" r="20"`;
		const far = `cx="42.5" cy="25.5" r="20"`;
		if (!overlap)
			return {
				defs: mask(id("a"), `<circle ${far} fill="#000"/>`) + mask(id("b"), `<circle ${near} fill="#000"/>`),
				art: `<circle ${far} ${second} mask="url(#${id("b")})"/><circle ${near} ${body} mask="url(#${id("a")})"/>`,
			};
		return {
			defs: `<clipPath id="${id("k")}"><circle ${near}/></clipPath>`,
			art: `<circle ${far} ${second}/><circle ${near} ${body}/><circle ${far} fill="${overlap}" clip-path="url(#${id("k")})"/>`,
		};
	},
	/** Un anillo de luz y la luna que se le suma. */
	halo: ({ body, second, id }) => ({
		defs: mask(id("a"), `<circle cx="52" cy="12" r="13" fill="#000"/>`),
		art: `<path fill-rule="evenodd" d="M31.5 4.5a28 28 0 1 0 .01 0ZM31.5 17a15.5 15.5 0 1 1-.01 0Z" ${body} mask="url(#${id("a")})"/><circle cx="52" cy="12" r="8.5" ${second}/>`,
	}),
	/** Un globo en tres capas. */
	atlas: ({ body, second, small, id }) => {
		const width = small ? 5.6 : 4.5;
		const top = small ? "M0 20Q32 31 64 20" : "M0 21Q32 33 64 21";
		const edge = 40 + width / 2;
		return {
			defs:
				mask(id("a"), `<path d="${top}M0 40Q32 52 64 40" fill="none" stroke="#000" stroke-width="${width}"/><path d="M0 40Q32 52 64 40V64H0Z" fill="#000"/>`) +
				mask(id("b"), `<path d="M0 0H64V${edge}Q32 ${edge + 12} 0 ${edge}Z" fill="#000"/>`),
			art: `<circle cx="32" cy="32" r="28.5" ${body} mask="url(#${id("a")})"/><circle cx="32" cy="32" r="28.5" ${second} mask="url(#${id("b")})"/>`,
		};
	},
};

/**
 * El contenido de un logo, para meterlo en un `<svg viewBox="0 0 64 64">`.
 * `prefix` tiene que ser único en la página: las máscaras y el degradado se
 * buscan por id, y con uno repetido un logo usaría los de otro.
 */
export function appMarkInner(app: ProductId, { prefix, variant = "light", small = false }: { prefix: string; variant?: AppMarkVariant; small?: boolean }): string {
	const id = (key: string) => `${prefix}-${key}`;
	if (variant === "mono") {
		const { defs, art } = SHAPES[app]({
			body: `fill="currentColor"`,
			second: `fill="currentColor" fill-opacity="0.55"`,
			secondStroke: `stroke="currentColor" stroke-opacity="0.55"`,
			overlap: null,
			small,
			id,
		});
		return `<defs>${defs}</defs>${art}`;
	}
	const hue = APP_HUE[app];
	const dark = variant === "dark";
	const stops = dark
		? [mixHex(hue, WHITE, 0.68), mixHex(hue, WHITE, 0.22), mixHex(hue, INK, 0.1)]
		: [mixHex(hue, WHITE, 0.5), hue, mixHex(hue, INK, 0.32)];
	const second = dark ? mixHex(hue, WHITE, 0.5) : mixHex(hue, INK, 0.32);
	const { defs, art } = SHAPES[app]({
		body: `fill="url(#${id("g")})"`,
		second: `fill="${second}"`,
		secondStroke: `stroke="${second}"`,
		overlap: mixHex(hue, WHITE, dark ? 0.86 : 0.72),
		small,
		id,
	});
	return `<defs><radialGradient id="${id("g")}" cx="0.36" cy="0.32" r="0.8"><stop offset="0" stop-color="${stops[0]}"/><stop offset="0.55" stop-color="${stops[1]}"/><stop offset="1" stop-color="${stops[2]}"/></radialGradient>${defs}</defs>${art}`;
}

/** El logo como archivo SVG suelto. */
export function appMarkSvg(app: ProductId, { variant = "light", small = false, prefix = `${app}-${variant}` }: { variant?: AppMarkVariant; small?: boolean; prefix?: string } = {}): string {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${appMarkInner(app, { prefix, variant, small })}</svg>`;
}
