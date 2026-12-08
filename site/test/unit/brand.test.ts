import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PLAN, lightOnly, sourceUrl } from "../../../scripts/brand/pull.mjs";

const path = (p: string) => new URL(`../../../${p}`, import.meta.url);
const read = (p: string) => readFileSync(path(p), "utf8");
const sha256 = (p: string) => createHash("sha256").update(readFileSync(path(p))).digest("hex");
const lock = JSON.parse(read("brand.lock.json"));

// Linear sRGB of a #RGB or #RRGGBB colour.
const linear = (hex: string) => {
  const h = hex.length === 4 ? hex.replace(/\w/g, (c) => c + c) : hex;
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
};
const lum = (hex: string) => linear(hex).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i]!, 0);
// WCAG 2 contrast ratio of two colours.
function contrast(a: string, b: string) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
// OKLCH lightness and chroma (Ottosson's OKLab), as the brand's tools/check_ink.py computes them.
function oklch(hex: string) {
  const [r, g, b] = linear(hex) as [number, number, number];
  const rows = [[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]];
  const [l, m, s] = rows.map(([x, y, z]) => Math.cbrt(x! * r + y! * g + z! * b)) as [number, number, number];
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const b2 = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, C: Math.hypot(a, b2) };
}
// #RGB or #RRGGBB as upper-case #RRGGBB, so #fff and #FFFFFF are one colour.
const six = (hex: string) => (hex.length === 4 ? hex.replace(/\w/g, (c) => c + c) : hex).toUpperCase();
// The navy floor (brand plan section 6, tests 1 to 3): what a colour breaks, or [] when it is clean.
const NAVY = "#001970";
function floor(hex: string): string[] {
  const { L, C } = oklch(hex);
  const out: string[] = [];
  if (L < oklch(NAVY).L - 0.007 || lum(hex) < lum(NAVY)) out.push("under navy");
  if ((L < 0.32 && C < 0.08) || (L < 0.4 && C < 0.05)) out.push("deep and grey");
  if (six(hex) !== "#FFFFFF" && (C < 0.004 || (L < 0.6 && C < 0.03))) out.push("pure grey");
  return out;
}
const token = (css: string, name: string) => css.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`))?.[1];

describe("brand pull", () => {
  it("pins Colorado-Startups/brand v5.0.0-beta.1, holds only the painting, and plans every locked file", () => {
    expect(lock).toMatchObject({ repo: "Colorado-Startups/brand", tag: "v5.0.0-beta.1" });
    expect(lock.hold).toEqual({ "dist/places/springs.jpg": "v5.0.0-alpha.7" });
    expect(lock.hold_why).toMatch(/draw\.ts/);
    const raw = "https://raw.githubusercontent.com/Colorado-Startups/brand";
    expect(sourceUrl(lock, "dist/places/springs.jpg")).toBe(`${raw}/v5.0.0-alpha.7/dist/places/springs.jpg`);
    expect(sourceUrl(lock, "dist/tokens.css")).toBe(`${raw}/v5.0.0-beta.1/dist/tokens.css`);
    expect(Object.keys(lock.files).sort()).toEqual(Object.keys(PLAN).sort());
  });

  it("every committed output matches its sha256 in the lock", () => {
    expect(Object.keys(lock.outputs).length).toBe(11);
    for (const [p, want] of Object.entries(lock.outputs)) expect(sha256(p), p).toBe(want);
  });

  it("copies keep the release's hash; springs-720 over 60 KB or springs-680 over 30 KB warns", () => {
    for (const [src, plan] of Object.entries(PLAN as Record<string, { out: string; widths?: number[]; css?: boolean }>))
      if (!plan.widths && !plan.css) expect(lock.outputs[plan.out], src).toBe(lock.files[src]);
    for (const [file, kb] of [["springs-720", 60], ["springs-680", 30]] as const) {
      const size = statSync(path(`site/public/art/${file}.webp`)).size / 1024;
      if (size > kb) console.warn(`[brand] guideline: ${file}.webp is ${size.toFixed(1)} KB, about ${kb} KB suggested for LCP`);
    }
  });
});

describe("light only", () => {
  it("ships no dark-theme rules in any stylesheet", () => {
    for (const p of ["tokens", "space-peak", "base", "index"].map((n) => `site/src/styles/${n}.css`))
      expect(read(p), p).not.toMatch(/prefers-color-scheme|data-theme|color-scheme:\s*dark/);
  });

  it("lightOnly drops the dark blocks and refuses a file with no :root", () => {
    const css = ':root {\n  --a: #fff;\n}\n@media (prefers-color-scheme: dark) {\n}\n:root[data-theme="dark"] {\n}\n';
    expect(lightOnly(css)).toBe(":root {\n  --a: #fff;\n}\n");
    expect(() => lightOnly("body {}")).toThrow(/:root/);
  });
});

describe("Space Peak colours", () => {
  const sp = read("site/src/styles/space-peak.css");
  const tokens = read("site/src/styles/tokens.css");
  // Comments go first: they cite issues as #123, which is not a colour.
  const strip = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/(^|[^:\\])\/\/.*$/gm, "$1");
  const hexes = (text: string) => [...strip(text).matchAll(/#(?:[0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\b/g)].map((m) => six(m[0]));
  // Every text file the site ships or builds from.
  const files = ["site/src", "site/public"].flatMap((dir) =>
    (readdirSync(path(dir), { recursive: true }) as string[]).filter((f) => /\.(css|astro|ts|svg|html)$/.test(f)).map((f) => `${dir}/${f}`));

  it("clears the navy floor: no hex in site/src or site/public is under navy, deep and grey, or a pure grey (issue 231)", () => {
    expect(files.length).toBeGreaterThan(50);
    expect(hexes(tokens).length).toBeGreaterThan(50);
    for (const f of files) for (const hex of hexes(read(f))) expect(floor(hex), `${hex} in ${f}`).toEqual([]);
    for (const bad of ["#000000", "#000A33", "#1a1a2e", "#001049", "#06007E", "#333", "#595959"]) expect(floor(bad), bad).not.toEqual([]);
    expect(floor(NAVY)).toEqual([]);
    expect(floor("#fff")).toEqual([]);
    expect(hexes("a { color: #fff; } /* #123 */ // #456\n<!-- #789 -->")).toEqual(["#FFFFFF"]);
  });

  it("sets text navy, takes text-dim, focus and the region pair from the brand, and keeps the four kinds", () => {
    expect(sp).toContain("--c-ink: var(--cs-navy);");
    expect(sp).toContain("--c-text: var(--c-ink);");
    expect(token(tokens, "--cs-navy")).toBe(NAVY);
    expect(sp).toContain("--cs-region-ink: var(--cs-columbine-ink);");
    for (const name of ["--c-text-dim", "--c-focus", "--c-region-space-peak", "--c-on-region-space-peak"]) expect(sp).not.toContain(`${name}:`);
    // Kinds alias the brand's --co-* tokens instead of repeating hex (#58 review).
    const brand = { blue: "co-blue", green: "co-tree-green", purple: "co-purple", yellow: "co-yellow" };
    for (const [k, co] of Object.entries(brand)) expect(sp).toContain(`--c-kind-${k}: var(--${co});`);
    expect(Object.values(brand).map((co) => token(tokens, `--${co}`))).toEqual(["#001970", "#245D38", "#6D3A5D", "#FFD100"]);
  });

  it("Base.astro imports index.css; button text is navy on the region fill at 4.5:1 or better", () => {
    expect(read("site/src/layouts/Base.astro")).toMatch(/import "\.\.\/styles\/index\.css";(?![\s\S]*<style)/);
    const index = read("site/src/styles/index.css");
    const button = index.slice(index.indexOf(".button"));
    expect(button).toMatch(/background: var\(--c-region-space-peak\)/);
    expect(button).toMatch(/color: var\(--c-on-region-space-peak\)/);
    expect(token(tokens, "--c-on-region-space-peak")).toBe(NAVY);
    expect(contrast(NAVY, token(tokens, "--c-region-space-peak")!)).toBeGreaterThanOrEqual(4.5);
    // Why the granite pink fill went: navy on #C67273 is 4.41:1, under 4.5.
    expect(contrast(token(tokens, "--cs-columbine-ink")!, "#FFFFFF")).toBeGreaterThanOrEqual(4.5); // the region ink's lines and marks
  });
});
