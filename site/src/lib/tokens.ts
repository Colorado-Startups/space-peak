// A design token's value, read from tokens.css at build time, for the few places CSS cannot reach:
// an HTML attribute such as an image's sizes cannot hold var(--size-wrap).
import { readFileSync } from "node:fs";
import tokensCss from "../styles/tokens.css?raw";

/** The value tokens.css gives a custom property, such as "1180px" for --size-wrap. Throws when it gives none. */
export function tokenValue(name: `--${string}`, css: string = tokensCss): string {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const value = new RegExp(`(?:^|[\\s;{])${escaped}\\s*:\\s*([^;}]+)`).exec(css)?.[1].trim();
  if (!value) throw new Error(`tokens.css has no ${name}`);
  return value;
}

// The SVG drawings read tokens.css from disk: Vitest blanks a CSS import, even ?raw. Astro and Vitest both run in site/.
const HEX: Record<string, string> = {};
for (const [, name, hex] of readFileSync(`${process.cwd()}/src/styles/tokens.css`, "utf8").matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)) HEX[name!] ??= hex!;

/** The first six-digit hex tokens.css gives --name, for an SVG drawn at build time. Throws when it gives none. */
export function color(name: string): string {
  if (!HEX[name]) throw new Error(`styles/tokens.css has no six-digit hex for --${name}`);
  return HEX[name];
}
