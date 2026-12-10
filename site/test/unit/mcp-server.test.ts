import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allClaims } from "../../src/lib/claims/parse";
import { buildFiles } from "../../src/lib/data/build";
import { allEstimates } from "../../src/lib/estimates/schema";
import { buildMapData } from "../../src/lib/map/data";
import { mapGeojson } from "../../src/pages/data/map.geojson";
import worker from "../../worker/mcp";

const VERSION = "2026-07-28";
const META = {
  "io.modelcontextprotocol/protocolVersion": VERSION,
  "io.modelcontextprotocol/clientInfo": { name: "spacepeak-unit", version: "1.0.0" },
  "io.modelcontextprotocol/clientCapabilities": {},
};

const files = buildFiles([], allClaims(), "2026-12-10");
const csRegionsJson = readFileSync(new URL("../../../data/cs-regions.json", import.meta.url), "utf8");
const resourcesJson = readFileSync(new URL("../../../data/resources.json", import.meta.url), "utf8");
const estimatesJson = JSON.stringify(allEstimates());
const mapGeojsonText = JSON.stringify(mapGeojson(buildMapData([])));

const ASSETS = {
  fetch: async (req: Request) => {
    const path = new URL(req.url).pathname;
    const map: Record<string, string | undefined> = {
      "/data/orgs.json": files.get("orgs.json"),
      "/data/claims.json": files.get("claims.json"),
      "/data/metrics.json": files.get("metrics.json"),
      "/data/map.geojson": mapGeojsonText,
      "/data/cs-regions.json": csRegionsJson,
      "/data/estimates.json": estimatesJson,
      "/data/resources.json": resourcesJson,
    };
    const body = map[path];
    return body === undefined ? new Response(null, { status: 404 }) : new Response(body, { headers: { "Content-Type": "application/json" } });
  },
};

async function callModern(method: string, params: Record<string, unknown> = {}) {
  const res = await worker.fetch(new Request("https://spacepeak.co/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": VERSION,
      "Mcp-Method": method,
      ...(typeof params.name === "string" ? { "Mcp-Name": params.name } : {}),
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: META } }),
  }), { ASSETS });
  return res;
}

describe("MCP worker (11 tools + HTTP semantics)", () => {
  it("exposes 11 read-only tools and serves cs-regions, summits, estimates and credits", async () => {
    const listRes = await callModern("tools/list");
    expect(listRes.status).toBe(200);
    const listBody = await listRes.json();
    expect(listBody.result.tools.map((t: { name: string }) => t.name).sort()).toEqual([
      "get_claim",
      "get_metrics",
      "get_org",
      "list_claims",
      "list_estimates",
      "list_summits",
      "network_regions",
      "region_activity",
      "region_info",
      "search_credits",
      "search_orgs",
    ]);

    const activityRes = await callModern("tools/call", { name: "region_activity", arguments: {} });
    const activity = JSON.parse((await activityRes.json()).result.content[0].text);
    expect(activity.id).toBe("space-peak");
    expect(activity.rank).toBeGreaterThanOrEqual(1);
    expect(activity.totalRegions).toBe(6);

    const networkRes = await callModern("tools/call", { name: "network_regions", arguments: {} });
    const network = JSON.parse((await networkRes.json()).result.content[0].text);
    expect(network.total).toBe(6);

    const summitsRes = await callModern("tools/call", { name: "list_summits", arguments: {} });
    const summits = JSON.parse((await summitsRes.json()).result.content[0].text);
    expect(summits.total).toBe(4);
    for (const s of summits.summits) expect(s.gnis_id).toBeTypeOf("number");
    const pikes = summits.summits.find((s: { name: string }) => s.name === "Pikes Peak");
    expect(pikes?.gnis_id).toBe(204770);
    expect(pikes?.claims[0]?.claim).toBeTypeOf("string");
    expect(pikes?.claims[0]?.claim.length).toBeGreaterThan(5);

    const estRes = await callModern("tools/call", { name: "list_estimates", arguments: {} });
    const est = JSON.parse((await estRes.json()).result.content[0].text);
    expect(est.total).toBeGreaterThan(0);

    const credRes = await callModern("tools/call", { name: "search_credits", arguments: { cover: "gpu", limit: 5 } });
    const cred = JSON.parse((await credRes.json()).result.content[0].text);
    expect(cred.total).toBeGreaterThan(0);
    expect(cred.credits.length).toBeLessThanOrEqual(5);
  });

  it("supports 2025 stateless fallback (initialize + tools/list)", async () => {
    const parseBody = async (res: Response) => {
      const raw = await res.text();
      if ((res.headers.get("Content-Type") ?? "").includes("text/event-stream")) {
        const line = raw.split("\n").find((l) => l.startsWith("data: "));
        return JSON.parse(line!.slice(6));
      }
      return JSON.parse(raw);
    };

    const initRes = await worker.fetch(new Request("https://spacepeak.co/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "legacy", version: "1.0.0" } },
      }),
    }), { ASSETS });
    expect(initRes.status).toBe(200);
    const initJson = await parseBody(initRes);
    expect(initJson.result.serverInfo.name).toBe("spacepeak");

    const toolsRes = await worker.fetch(new Request("https://spacepeak.co/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "MCP-Protocol-Version": "2025-11-25" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
    }), { ASSETS });
    expect(toolsRes.status).toBe(200);
    expect((await parseBody(toolsRes)).result.tools).toHaveLength(11);
  });

  it("redirects GET HTML to /ai/ (303), returns 405 + Allow: POST for GET non-HTML, 403 for bad Origin, and sets security headers", async () => {
    const htmlGet = await worker.fetch(new Request("https://spacepeak.co/mcp", {
      method: "GET",
      headers: { Accept: "text/html,application/xhtml+xml" },
    }), { ASSETS });
    expect(htmlGet.status).toBe(303);
    expect(htmlGet.headers.get("Location")).toBe("/ai/");
    expect(htmlGet.headers.get("X-Content-Type-Options")).toBe("nosniff");

    const nonHtmlGet = await worker.fetch(new Request("https://spacepeak.co/mcp", {
      method: "GET",
      headers: { Accept: "text/event-stream" },
    }), { ASSETS });
    expect(nonHtmlGet.status).toBe(405);
    expect(nonHtmlGet.headers.get("Allow")).toBe("POST");
    expect(nonHtmlGet.headers.get("X-Content-Type-Options")).toBe("nosniff");

    const badOrigin = await worker.fetch(new Request("https://spacepeak.co/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://evil.example" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: { _meta: META } }),
    }), { ASSETS });
    expect(badOrigin.status).toBe(403);
    expect(badOrigin.headers.get("Strict-Transport-Security")).toBe("max-age=31536000; includeSubDomains");
    expect(badOrigin.headers.get("X-Robots-Tag")).toBeNull();

    const prodTools = await callModern("tools/list");
    expect(prodTools.headers.get("X-Robots-Tag")).toBeNull();

    const previewTools = await worker.fetch(new Request("https://spacepeak.coloradostartups.workers.dev/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "MCP-Protocol-Version": VERSION,
        "Mcp-Method": "tools/list",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: { _meta: META } }),
    }), { ASSETS });
    expect(previewTools.status).toBe(200);
    expect(previewTools.headers.get("X-Robots-Tag")).toBe("noindex");
  });
});
