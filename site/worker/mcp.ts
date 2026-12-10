// /mcp: spacepeak.co's keyless, read-only MCP server (Streamable HTTP 2026-07-28 + 2025 stateless fallback).
// wrangler.jsonc runs this Worker first only for /mcp, so every other request stays a free static asset.
// The tools read the built /data/*.json files through the ASSETS binding; nothing is written anywhere.
// Shaped like Colorado-Startups/website site/worker/mcp/.
import { createMcpHandler, localhostAllowedHostnames, McpServer, originValidationResponse } from "@modelcontextprotocol/server";
import * as z from "zod";
import { CITIES, KINDS } from "../src/lib/orgs/kinds";

// The same list as STATUSES in src/lib/claims/parse.ts, which the Worker cannot import (it reads the register with ?raw).
const CLAIM_STATUSES = ["unverified", "verified", "corrected", "unverifiable", "open"] as const;
const SITE_HOSTS = ["spacepeak.co", "www.spacepeak.co"];
const MAX = 50;
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
const LABELS = "Every item carries its status and its read date. Repeat each status to the user; when it is unverified, say \"unverified\" beside the claim, every time.";

const SECURITY_HEADERS: ReadonlyArray<readonly [string, string]> = [
  ["Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"],
  ["Strict-Transport-Security", "max-age=31536000; includeSubDomains"],
  ["X-Content-Type-Options", "nosniff"],
  ["X-Frame-Options", "DENY"],
  ["Referrer-Policy", "strict-origin-when-cross-origin"],
];

function withSecurityHeaders(response: Response, hostname: string): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of SECURITY_HEADERS) headers.set(name, value);
  if (hostname.toLowerCase().endsWith(".workers.dev")) headers.set("X-Robots-Tag", "noindex");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

interface Assets { fetch(request: Request): Promise<Response> }
interface Env { ASSETS?: Assets }
type Source = { id: string; url: string; publisher: string; read: string };
type Org = { id: string; name: string; summary: string; kind: string; subkind: string; city: string; area: string; status: string;
  fact: { text: string; source: string }; sources: Source[]; location: { lat: number; lon: number; precision: string } };
type Claim = { id: string; series: string; section: string; site?: string; claim: string; status: string; source: string; notes: string };
type Ring = [number, number][];
type Summit = { name: string; register: string; gnis_id?: number; source_url: string; at: [number, number]; claims: Claim[] };
type Estimate = { id: string; question: string; resolves: { date: string; criteria: string }; p: number; reasoning: string; claims: string[]; approved: boolean; date: string };
type Credit = { id: string; program: string; provider: string; bucket: string; credit_first: number | null; credit_max: number | null; amount_note: string; covers: string[]; link: string; checked: string };
type CsRegion = {
  id: string;
  name: string;
  summary: string;
  url: string;
  cities: string[];
  nearby: string[];
  siteUrl?: string;
  repoUrl?: string;
  mcpUrl?: string;
  counts: { startups: number; investors: number; events: number; resources: number };
  activity: { score: number; rank: number; totalRegions: number; formula: string; asOf: string };
};

interface OpenData {
  generated: string;
  orgs: Org[];
  claims: Claim[];
  metrics: unknown;
  loop: { name: string; roads: string[]; ring: Ring; note: string; source_url: string } | null;
  summits: Summit[];
  csRegions: CsRegion[];
  estimates: Estimate[];
  credits: { checked: string; rows: Credit[] } | null;
}

const EMPTY: OpenData = { generated: "", orgs: [], claims: [], metrics: null, loop: null, summits: [], csRegions: [], estimates: [], credits: null };
let cached: Promise<OpenData> | null = null;

async function read(assets: Assets, path: string): Promise<any> {
  const res = await assets.fetch(new Request(`https://assets.invalid/data/${path}`));
  if (!res.ok) throw new Error(`/data/${path}: HTTP ${res.status}`);
  return res.json();
}

async function readOptional(assets: Assets, path: string): Promise<any> {
  const res = await assets.fetch(new Request(`https://assets.invalid/data/${path}`));
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`/data/${path}: HTTP ${res.status}`);
  return res.json();
}

/** The open data, read once per isolate. A failed read is not kept, so the next request tries again. */
function loadData(assets: Assets | undefined): Promise<OpenData> {
  if (!assets) return Promise.resolve(EMPTY);
  cached ??= Promise.all([
    read(assets, "orgs.json"),
    read(assets, "claims.json"),
    read(assets, "metrics.json"),
    read(assets, "map.geojson"),
    readOptional(assets, "cs-regions.json"),
    readOptional(assets, "estimates.json"),
    readOptional(assets, "resources.json"),
  ])
    .then(([o, c, metrics, map, csRegionsPayload, estimatesPayload, resourcesPayload]) => {
      if (!Array.isArray(o.orgs) || !Array.isArray(c.claims) || !Array.isArray(map.features)) throw new Error("/data/: unexpected shape");
      const r = map.features.find((f: any) => f.properties?.layer === "region" && f.geometry?.type === "Polygon");
      const loop = r ? { name: r.properties.name, roads: r.properties.roads, ring: r.geometry.coordinates[0], note: r.properties.note, source_url: r.properties.source_url } : null;
      const summits: Summit[] = map.features
        .filter((f: any) => f.properties?.layer === "summit" && f.geometry?.type === "Point")
        .map((f: any) => {
          const m = /USGS GNIS feature (\d+)/.exec(String(f.properties.source ?? ""));
          return {
            name: f.properties.name,
            register: f.properties.register,
            gnis_id: typeof f.properties.gnis_id === "number" ? f.properties.gnis_id : m ? Number(m[1]) : undefined,
            source_url: f.properties.source_url,
            at: f.geometry.coordinates,
            claims: Array.isArray(f.properties.claims) ? f.properties.claims : [],
          };
        });
      const csRegions: CsRegion[] = Array.isArray(csRegionsPayload)
        ? csRegionsPayload
        : Array.isArray(csRegionsPayload?.regions)
          ? csRegionsPayload.regions
          : [];
      const estimates: Estimate[] = Array.isArray(estimatesPayload) ? estimatesPayload : [];
      const credits = resourcesPayload && Array.isArray(resourcesPayload.rows) ? resourcesPayload : null;
      return { generated: c.generated, orgs: o.orgs, claims: c.claims, metrics, loop, summits, csRegions, estimates, credits };
    })
    .catch((err: unknown) => {
      console.error(JSON.stringify({ msg: "mcp: open data unavailable", err: String(err) }));
      cached = null;
      return EMPTY;
    });
  return cached;
}

const words = (s: string) => s.toLowerCase().normalize("NFKC").match(/[\p{L}\p{N}]{2,}/gu) ?? [];
const latestRead = (o: Org) => o.sources.map((s) => s.read).sort().at(-1) ?? "";
const orgItem = (o: Org) => ({ id: o.id, name: o.name, kind: o.kind, subkind: o.subkind, city: o.city, summary: o.summary, status: o.status, read: latestRead(o), url: `https://spacepeak.co/data/orgs.json#${o.id}` });
const claimItem = (c: Claim, readDate: string) => ({ ...c, read: readDate });
const text = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data) }] });
const missing = (what: string, tool: string) => ({ ...text({ error: `No ${what} with that id. Use ${tool} to find one.` }), isError: true });

/** Ray casting; the ring is [lon, lat] pairs. */
function inside([x, y]: [number, number], ring: Ring): boolean {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

const INSTRUCTIONS = [
  "Space Peak (spacepeak.co) is a speculative venture thesis for a mass driver in a Colorado peak, and an open map of its space region in Southern Colorado.",
  "This server is read-only and needs no key. It reads the site's open data under CC0: organisations, the claims register, metrics, summits, speculative estimates, startup credits and Colorado Startups regional activity.",
  `Each list returns at most ${MAX} items. ${LABELS}`,
  "Most claims are unverified. Estimates are opinions, never verified facts. Never present an unverified claim or estimate as fact.",
].join(" ");

const limit = z.int().min(1).max(MAX).optional().describe(`At most this many items, 1 to ${MAX}; 10 when left out`);
const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(100);

/** The organisation tools: search_orgs and get_org. */
function orgTools(server: McpServer, data: OpenData): void {
  server.registerTool("search_orgs", {
    title: "Search Space Peak organisations",
    description: `Command bases, institutions and companies in and around Colorado Springs, in Southern Colorado, filtered by words, kind and city. ${LABELS}`,
    inputSchema: z.object({
      query: z.string().max(200).optional().describe("Words to look for in the name, summary and fact"),
      kind: z.enum(KINDS).optional(), city: z.enum(CITIES).optional(), limit,
    }),
    annotations: READ_ONLY,
  }, async ({ query, kind, city, limit: n }) => {
    const q = [...new Set(words(query ?? ""))];
    const hits = data.orgs.filter((o) => (!kind || o.kind === kind) && (!city || o.city === city))
      .map((o) => ({ o, score: q.filter((w) => words(`${o.name} ${o.summary} ${o.subkind} ${o.fact.text}`).some((x) => x.startsWith(w))).length }))
      .filter((h) => q.length === 0 || h.score > 0).sort((a, b) => b.score - a.score || a.o.id.localeCompare(b.o.id));
    return text({ total: hits.length, orgs: hits.slice(0, n ?? 10).map((h) => orgItem(h.o)) });
  });

  server.registerTool("get_org", {
    title: "One Space Peak organisation",
    description: `One organisation's full record: kind, city, located point and precision, its sourced fact and every source with its read date. Find the id with search_orgs. ${LABELS}`,
    inputSchema: z.object({ id: id.describe("The organisation id, such as 'uccs'") }),
    annotations: READ_ONLY,
  }, async ({ id: want }) => {
    const o = data.orgs.find((x) => x.id === want);
    return o ? text({ ...o, read: latestRead(o) }) : missing("organisation", "search_orgs");
  });
}

/** The claims register tools: list_claims and get_claim. */
function claimTools(server: McpServer, data: OpenData): void {
  server.registerTool("list_claims", {
    title: "Space Peak claims register",
    description: `Claims the thesis makes about a peak or the region, from 02_substance/claims_register.md, filtered by series letter and status. read is the date the register last changed. ${LABELS}`,
    inputSchema: z.object({
      series: z.string().regex(/^[A-Z]$/).optional().describe("One series letter, such as 'S' for summits or 'R' for the region"),
      status: z.enum(CLAIM_STATUSES).optional(), limit,
    }),
    annotations: READ_ONLY,
  }, async ({ series, status, limit: n }) => {
    const rows = data.claims.filter((c) => (!series || c.series === series) && (!status || c.status === status));
    return text({ total: rows.length, claims: rows.slice(0, n ?? 10).map((c) => claimItem(c, data.generated)) });
  });

  server.registerTool("get_claim", {
    title: "One Space Peak claim",
    description: `One claim from the register by id, with its status, source and notes. ${LABELS}`,
    inputSchema: z.object({ id: z.string().regex(/^[A-Z]-\d{1,4}$/).describe("The claim id, such as 'S-01'") }),
    annotations: READ_ONLY,
  }, async ({ id: want }) => {
    const c = data.claims.find((x) => x.id === want);
    return c ? text(claimItem(c, data.generated)) : missing("claim", "list_claims");
  });
}

/** The counts, region loop, summits, estimates, credits and CS network tools. */
function summaryTools(server: McpServer, data: OpenData): void {
  server.registerTool("get_metrics", {
    title: "Space Peak metrics",
    description: "Counts from the open data: organisations by kind and city, and claims by status. A count of verified claims is not a claim itself.",
    inputSchema: z.object({}),
    annotations: READ_ONLY,
  }, async () => text(data.metrics ?? { error: "metrics unavailable" }));

  server.registerTool("region_info", {
    title: "The Space Peak region",
    description: `The Colorado Startups region loop around Colorado Springs and Fountain: its name, roads and source, with the region claims (series R). Give lat and lon to learn whether a point is inside the loop. The loop is a proposal, not a legal line or a launch site. ${LABELS}`,
    inputSchema: z.object({ lat: z.number().min(-90).max(90).optional(), lon: z.number().min(-180).max(180).optional() }),
    annotations: READ_ONLY,
  }, async ({ lat, lon }) => {
    if (!data.loop) return { ...text({ error: "region unavailable" }), isError: true };
    const { ring, ...loop } = data.loop;
    const point = lat !== undefined && lon !== undefined ? { inside_loop: inside([lon, lat], ring) } : {};
    const claims = data.claims.filter((c) => c.series === "R").slice(0, MAX).map((c) => claimItem(c, data.generated));
    return text({ ...loop, ...point, claims });
  });

  server.registerTool("region_activity", {
    title: "Space Peak regional activity snapshot",
    description: "Space Peak's rank, score and 4-way counts (startups, investors, upcoming events, non-investor resources) synced from coloradostartups.org/data/regions.json.",
    inputSchema: z.object({}),
    annotations: READ_ONLY,
  }, async () => {
    const sp = data.csRegions.find((r) => r.id === "space-peak");
    if (!sp) return { ...text({ error: "region activity unavailable" }), isError: true };
    return text({
      id: sp.id,
      name: sp.name,
      rank: sp.activity.rank,
      totalRegions: sp.activity.totalRegions,
      score: sp.activity.score,
      formula: sp.activity.formula,
      asOf: sp.activity.asOf,
      counts: sp.counts,
      cities: sp.cities,
      nearby: sp.nearby,
      networkUrl: "https://coloradostartups.org/regions/",
      regionUrl: `https://coloradostartups.org${sp.url}`,
    });
  });

  server.registerTool("network_regions", {
    title: "Colorado Startups network regions",
    description: "All six Colorado Startups regions ranked by verifiable activity (startups, investors, upcoming events, non-investor resources), from data/cs-regions.json.",
    inputSchema: z.object({
      region_id: id.optional().describe("Optional region id such as 'space-peak' or 'photon-mountain'"),
    }),
    annotations: READ_ONLY,
  }, async ({ region_id }) => {
    if (data.csRegions.length === 0) return { ...text({ error: "network regions unavailable" }), isError: true };
    const sorted = [...data.csRegions].sort((a, b) => a.activity.rank - b.activity.rank || a.id.localeCompare(b.id));
    if (region_id) {
      const match = sorted.find((r) => r.id === region_id);
      return match ? text(match) : missing("region", "network_regions");
    }
    return text({
      total: sorted.length,
      source: "https://coloradostartups.org/data/regions.json",
      regions: sorted.map((r) => ({
        id: r.id,
        name: r.name,
        rank: r.activity.rank,
        score: r.activity.score,
        asOf: r.activity.asOf,
        counts: r.counts,
        cities: r.cities,
        siteUrl: r.siteUrl ?? null,
        mcpUrl: r.mcpUrl ?? null,
      })),
    });
  });

  server.registerTool("list_summits", {
    title: "Speculative thesis summits",
    description: `The four toured summits in Southern Colorado from map.geojson, each with its USGS GNIS feature ID, coordinates and speculative claims. ${LABELS}`,
    inputSchema: z.object({}),
    annotations: READ_ONLY,
  }, async () => text({
    total: data.summits.length,
    status: "speculative",
    summits: data.summits.map((s) => ({
      name: s.name,
      register: s.register,
      gnis_id: s.gnis_id,
      coordinates: s.at,
      source_url: s.source_url,
      claims: s.claims.map((c) => claimItem(data.claims.find((x) => x.id === c.id) ?? c, data.generated)),
    })),
  }));

  server.registerTool("list_estimates", {
    title: "Speculative odds and estimates",
    description: "Yes/no estimates for the Space Peak venture thesis from data/estimates.json. Every estimate is a speculative opinion, never a verified fact.",
    inputSchema: z.object({
      approved_only: z.boolean().optional().describe("When true, keep only approved estimates"),
    }),
    annotations: READ_ONLY,
  }, async ({ approved_only }) => {
    const rows = approved_only ? data.estimates.filter((e) => e.approved) : data.estimates;
    return text({
      total: rows.length,
      note: "Estimates are speculative opinions, never verified facts.",
      estimates: rows,
    });
  });

  server.registerTool("search_credits", {
    title: "Search startup compute and cloud credits",
    description: "Startup cloud, GPU and inference credit programs from data/resources.json, filtered by words, bucket and resource type.",
    inputSchema: z.object({
      query: z.string().max(200).optional().describe("Words to match in program, provider or note"),
      bucket: z.enum(["incorporated", "funded_or_partner"]).optional(),
      cover: z.enum(["cpu", "gpu", "inference", "other"]).optional(),
      limit,
    }),
    annotations: READ_ONLY,
  }, async ({ query, bucket, cover, limit: n }) => {
    if (!data.credits) return { ...text({ error: "credits catalog unavailable" }), isError: true };
    const q = [...new Set(words(query ?? ""))];
    const hits = data.credits.rows
      .filter((r) => (!bucket || r.bucket === bucket) && (!cover || r.covers.includes(cover)))
      .map((r) => ({ r, score: q.filter((w) => words(`${r.program} ${r.provider} ${r.amount_note}`).some((x) => x.startsWith(w))).length }))
      .filter((h) => q.length === 0 || h.score > 0)
      .sort((a, b) => b.score - a.score || a.r.id.localeCompare(b.r.id));
    return text({
      checked: data.credits.checked,
      total: hits.length,
      credits: hits.slice(0, n ?? 10).map((h) => h.r),
    });
  });
}

/** A new MCP server with all 11 read-only tools over one copy of the open data. */
export function buildServer(data: OpenData): McpServer {
  // The 11 tools are fixed when the site builds, and each request gets a new server, so the list never
  // changes and no change notice could reach a client. The SDK declares listChanged: true unless told.
  const server = new McpServer({ name: "spacepeak", title: "Space Peak", version: "1.0.0" }, {
    instructions: INSTRUCTIONS,
    capabilities: { tools: { listChanged: false } },
  });
  orgTools(server, data);
  claimTools(server, data);
  summaryTools(server, data);
  return server;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/mcp") return env.ASSETS ? env.ASSETS.fetch(request) : new Response(null, { status: 404 });

    const accept = request.headers.get("Accept") ?? "";
    if (request.method === "GET" && accept.includes("text/html")) {
      return withSecurityHeaders(new Response(null, { status: 303, headers: { Location: "/ai/" } }), url.hostname);
    }

    // DNS-rebinding rule: the Host must be the site, a workers.dev preview or localhost (wrangler dev),
    // and a browser Origin must be that same host or the site's own. CLI/AI clients send no Origin.
    const host = url.hostname;
    if (![...SITE_HOSTS, ...localhostAllowedHostnames()].includes(host) && !host.endsWith(".workers.dev"))
      return withSecurityHeaders(Response.json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Host not allowed" } }, { status: 403 }), host);
    const rejected = originValidationResponse(request, [...SITE_HOSTS, host]);
    if (rejected) return withSecurityHeaders(rejected, host);

    if (request.method === "GET") {
      return withSecurityHeaders(new Response("Method not allowed.", { status: 405, headers: { Allow: "POST" } }), host);
    }

    try {
      const data = await loadData(env.ASSETS);
      const res = await createMcpHandler(() => buildServer(data), {
        legacy: "stateless", responseMode: "json", maxRequestBodySize: 64 * 1024,
        onerror: (err) => console.error(JSON.stringify({ msg: "mcp", err: err.message })),
      }).fetch(request);
      return withSecurityHeaders(res, host);
    } catch (err) {
      console.error(JSON.stringify({ msg: "mcp failed", err: String(err) }));
      return withSecurityHeaders(Response.json({ jsonrpc: "2.0", id: null, error: { code: -32603, message: "unavailable" } }, { status: 503 }), host);
    }
  },
};
