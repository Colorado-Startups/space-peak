import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GET, ROBOTS } from "../../src/pages/robots.txt";
import { GET as getSecurityTxt, securityTxt } from "../../src/pages/.well-known/security.txt";

const site = (path: string) => new URL(`../../${path}`, import.meta.url);
const read = (path: string) => readFileSync(site(path), "utf8");

// Parse _headers the way Workers static assets does: a URL line, then indented "Name: value" lines.
function parseHeaders(text: string): Map<string, Record<string, string>> {
  const rules = new Map<string, Record<string, string>>();
  let current: Record<string, string> | undefined;
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      current = {};
      rules.set(line.trim(), current);
      continue;
    }
    const at = line.indexOf(":");
    if (!current || at < 0) throw new Error(`bad header line: ${line}`);
    current[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  return rules;
}

const rules = parseHeaders(read("public/_headers"));

describe("_headers", () => {
  it("sends the CSP, HSTS, nosniff and referrer policy on every path", () => {
    expect(rules.get("/*")).toEqual({
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; " +
        "font-src 'self'; connect-src 'self' https://tiles.openfreemap.org https://tiles.mapterhorn.com; " +
        "worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
  });

  it("keeps the workers.dev host out of search and opens /data/ to any origin", () => {
    expect(rules.get("https://spacepeak.coloradostartups.workers.dev/*")).toEqual({ "X-Robots-Tag": "noindex" });
    expect(rules.get("/data/*")).toEqual({ "Access-Control-Allow-Origin": "*" });
  });

  it("types GeoJSON, Markdown, the API catalog, AI catalog, MCP server card and security.txt", () => {
    expect(rules.get("/*.geojson")).toEqual({ "Content-Type": "application/geo+json" });
    expect(rules.get("/*.md")).toEqual({ "Content-Type": "text/markdown; charset=utf-8" });
    expect(rules.get("/.well-known/api-catalog")).toEqual({ "Content-Type": 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"' });
    expect(rules.get("/.well-known/ai-catalog.json")).toMatchObject({
      "Content-Type": "application/ai-catalog+json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    });
    expect(rules.get("/.well-known/mcp/server-card.json")).toMatchObject({
      "Content-Type": "application/mcp-server-card+json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    });
    expect(rules.get("/.well-known/security.txt")).toEqual({ "Content-Type": "text/plain; charset=utf-8" });
  });

  it("keeps .well-known discovery JSON files valid and concise", () => {
    const card = JSON.parse(read("public/.well-known/mcp/server-card.json"));
    expect(card.description.length).toBeLessThanOrEqual(100);
    expect(card.remotes[0].url).toBe("https://spacepeak.co/mcp");
    const aiCatalog = JSON.parse(read("public/.well-known/ai-catalog.json"));
    expect(aiCatalog.entries[0].url).toBe("https://spacepeak.co/.well-known/mcp/server-card.json");
  });

  it("stays inside the Workers limits: 100 rules, 2,000 characters a line, one splat a rule", () => {
    expect(rules.size).toBeLessThanOrEqual(100);
    for (const line of read("public/_headers").split("\n")) expect(line.length).toBeLessThanOrEqual(2000);
    for (const url of rules.keys()) expect(url.split("*").length).toBeLessThanOrEqual(2);
  });
});

describe("_redirects, robots.txt and security.txt", () => {
  it("has no redirect rules yet", () => {
    expect(read("public/_redirects").split("\n").filter((l) => l.trim() && !l.startsWith("#"))).toEqual([]);
  });

  it("allows all crawlers with Content-Signal and points at the sitemap index", async () => {
    const res = await GET({} as Parameters<typeof GET>[0]);
    expect(await res.text()).toBe(ROBOTS);
    expect(res.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    expect(ROBOTS).toMatch(/^User-agent: \*\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: \/\n/);
    expect(ROBOTS).toContain("\nSitemap: https://spacepeak.co/sitemap-index.xml\n");
  });

  it("follows RFC 9116: advisories contact, one Expires 364 days after the build day, canonical URL", () => {
    const txt = securityTxt(new Date("2026-12-07T15:30:00Z"));
    expect(txt).toContain("Contact: https://github.com/Colorado-Startups/space-peak/security/advisories/new\n");
    expect(txt.match(/^Expires: .+$/gm)).toEqual(["Expires: 2027-12-06T00:00:00.000Z"]);
    expect(txt).toContain("Canonical: https://spacepeak.co/.well-known/security.txt\n");
    expect(existsSync(site("public/.well-known/security.txt")), "the endpoint is the one source").toBe(false);
  });

  it("serves security.txt with an Expires in the future and under a year ahead", async () => {
    const res = await getSecurityTxt({} as Parameters<typeof getSecurityTxt>[0]);
    expect(res.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    const ahead = Date.parse(/^Expires: (.+)$/m.exec(await res.text())?.[1] ?? "") - Date.now();
    expect(ahead).toBeGreaterThan(362 * 86_400_000);
    expect(ahead).toBeLessThan(365 * 86_400_000);
  });
});

describe("built pages", () => {
  // CI runs astro build before vitest; script-src 'self' blocks any inline script.
  const dist = site("dist/");
  it("emit no inline scripts, so script-src needs no 'unsafe-inline'", () => {
    expect(existsSync(dist), "run astro build first").toBe(true);
    const html = readdirSync(dist, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".html"));
    expect(html.length).toBeGreaterThan(0);
    for (const file of html) {
      // HTML tag and attribute names ignore case, so the guard does too (CodeQL js/bad-tag-filter).
      const tags = readFileSync(new URL(file, dist), "utf8").match(/<script\b[^>]*>/gi) ?? [];
      for (const tag of tags) expect(tag, file).toMatch(/\ssrc=|type="application\/ld\+json"/i);
    }
    expect(read("dist/robots.txt")).toBe(ROBOTS);
    expect(read("dist/.well-known/security.txt")).toMatch(/^Expires: \d{4}-\d\d-\d\dT00:00:00\.000Z$/m);
    expect(existsSync(site("dist/_headers"))).toBe(true);
  });
});
