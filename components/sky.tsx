/**
 * La marca de OnDesk y los logos de las apps, para la consola, el sitio y los
 * seis productos. La geometría de los logos está en `lib/app-marks`. El color de
 * una app sólo vive en su logo (y, con `appVar`, en el interruptor de una demo).
 */
import { useId } from "react";
import { appMarkInner, type AppMarkVariant } from "../lib/app-marks";
import type { ProductId } from "../lib/lines";

/** La variable CSS del color de una app, para el `--tile` de un interruptor. */
export function appVar(id: ProductId): string {
	return `var(--sk-${id})`;
}

/** La marca de OnDesk: un planeta y su luna. Geometría pura, la misma de ondesk.cc. */
export function Mark({ className = "size-6" }: { className?: string }) {
	// useId trae caracteres que una referencia url(#…) de SVG no admite.
	const id = `mk${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
	return (
		<svg viewBox="0 0 28 28" className={className} aria-hidden="true">
			<defs>
				<radialGradient id={`${id}-p`} cx="0.36" cy="0.32" r="0.8">
					<stop offset="0" stopColor="#9cc3ff" />
					<stop offset="0.55" stopColor="#3f7cec" />
					<stop offset="1" stopColor="#1f4fb6" />
				</radialGradient>
				<mask id={`${id}-m`}>
					<rect width="28" height="28" fill="#fff" />
					<circle cx="22" cy="7" r="5.4" fill="#000" />
				</mask>
			</defs>
			<circle cx="12" cy="15" r="10" fill={`url(#${id}-p)`} mask={`url(#${id}-m)`} />
			<circle cx="22" cy="7" r="3.6" fill="#1f4fb6" />
		</svg>
	);
}

/** El hueco de cada tamaño (el que tenía la baldosa: 48, 40, 28 y 22 px) y el logo que lo llena. */
const APP_MARK_SIZE = {
	lg: ["size-12", "size-10"],
	md: ["size-10", "size-[34px]"],
	sm: ["size-7", "size-6"],
	xs: ["size-[22px]", "size-[18px]"],
} as const;

/**
 * El logo de una app. `variant="dark"` para fondo oscuro y `"mono"` cuando el
 * color lo pone el padre (los interruptores de las demos).
 */
export function AppMark({
	id,
	size = "md",
	variant,
	className = "",
}: {
	id: ProductId;
	size?: keyof typeof APP_MARK_SIZE;
	variant?: AppMarkVariant;
	className?: string;
}) {
	const prefix = `am${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
	const [box, art] = APP_MARK_SIZE[size];
	return (
		<span className={`inline-flex shrink-0 items-center justify-center ${box} ${className}`} aria-hidden="true">
			{/* Geometría propia y constante: nada de fuera llega a este HTML. */}
			<svg viewBox="0 0 64 64" className={art} dangerouslySetInnerHTML={{ __html: appMarkInner(id, { prefix, variant, small: size === "xs" }) }} />
		</span>
	);
}
