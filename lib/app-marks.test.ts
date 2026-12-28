import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PRODUCT_IDS } from "./lines";
import { APP_HUE, appMarkInner, appMarkSvg, type AppMarkVariant } from "./app-marks";

const VARIANTS: AppMarkVariant[] = ["light", "dark", "mono"];
const ids = (s: string) => [...s.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
const refs = (s: string) => [...s.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]);

test("cada logo en cada versión: sin huecos y con todas sus referencias resueltas", () => {
	for (const id of PRODUCT_IDS)
		for (const variant of VARIANTS)
			for (const small of [false, true]) {
				const svg = appMarkInner(id, { prefix: "x", variant, small });
				assert.doesNotMatch(svg, /NaN|undefined|null/, `${id} ${variant}`);
				const own = ids(svg);
				assert.equal(new Set(own).size, own.length, `${id} ${variant}: ids repetidos`);
				for (const r of refs(svg)) assert.ok(own.includes(r), `${id} ${variant}: falta #${r}`);
			}
});

test("dos instancias en la misma página no comparten ids", () => {
	for (const id of PRODUCT_IDS) {
		const a = ids(appMarkInner(id, { prefix: "a" }));
		const b = ids(appMarkInner(id, { prefix: "b" }));
		assert.equal(a.filter((x) => b.includes(x)).length, 0);
	}
});

test("mono hereda el color: ningún color propio fuera de las máscaras", () => {
	for (const id of PRODUCT_IDS) {
		const svg = appMarkInner(id, { prefix: "x", variant: "mono" });
		assert.match(svg, /currentColor/);
		for (const [hex] of svg.matchAll(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/g)) assert.ok(hex === "#000" || hex === "#fff", `${id}: ${hex}`);
	}
});

test("la versión pequeña abre los cortes de Vault, Orbit y Atlas", () => {
	const differs = PRODUCT_IDS.filter((id) => appMarkInner(id, { prefix: "x" }) !== appMarkInner(id, { prefix: "x", small: true }));
	assert.deepEqual(differs, ["vault", "orbit", "atlas"]);
});

test("los colores son los de styles/sky.css", () => {
	const css = readFileSync(new URL("../styles/sky.css", import.meta.url), "utf8");
	for (const id of PRODUCT_IDS) assert.ok(css.includes(`--sk-${id}: ${APP_HUE[id]};`), id);
});

test("appMarkSvg es un archivo suelto válido", () => {
	assert.match(appMarkSvg("orbit"), /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 64 64">.*<\/svg>$/s);
});
