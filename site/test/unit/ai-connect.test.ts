// Issue #131 + W4 7-app AI setup: each snippet in the shape its app's docs give, on the canonical origin.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ANTIGRAVITY_SERVER, SERVER, snippets } from "../../src/lib/ai/connect";

const s = snippets("https://spacepeak.co");
const remote = { type: "remote", url: "https://spacepeak.co/mcp" };

describe("AI snippets", () => {
  it("use the origin they are given", () => {
    expect([s.site, s.llms, s.mcp, s.catalog]).toEqual(
      ["https://spacepeak.co/", "https://spacepeak.co/llms.txt", "https://spacepeak.co/mcp", "https://spacepeak.co/data/catalog.json"]);
    expect(snippets(new URL("https://example.test/")).mcp).toBe("https://example.test/mcp");
  });

  it("commands match the documented shapes for all CLI-supported apps", () => {
    expect(s.claudeCode.split(" ")).toEqual(["claude", "mcp", "add", "--transport", "http", SERVER, s.mcp]);
    expect(s.opencode.split(" ")).toEqual(["opencode", "mcp", "add", SERVER, "--url", s.mcp]);
    expect(s.devin.split(" ")).toEqual(["devin", "mcp", "add", "-s", "user", SERVER, s.mcp]);
    expect(s.gemini.split(" ")).toEqual(["gemini", "mcp", "add", "-t", "http", SERVER, s.mcp]);
    expect(s.antigravity.split(" ")).toEqual(["agy", "mcp", "add", "--type", "http", ANTIGRAVITY_SERVER, s.mcp]);
  });

  it("all JSON configs parse in their documented shapes, including Antigravity serverUrl", () => {
    expect(JSON.parse(s.opencodeV2)).toEqual({ mcp: { servers: { [SERVER]: remote } } });
    expect(JSON.parse(s.opencodeV1)).toEqual({ mcp: { [SERVER]: { ...remote, enabled: true } } });
    expect(JSON.parse(s.devinConfig)).toEqual({ mcpServers: { [SERVER]: { url: s.mcp, transport: "http" } } });
    expect(JSON.parse(s.zedConfig)).toEqual({ context_servers: { [SERVER]: { url: s.mcp } } });
    expect(JSON.parse(s.copilotConfig)).toEqual({ mcpServers: { [SERVER]: { type: "http", url: s.mcp, tools: ["*"] } } });
    expect(JSON.parse(s.geminiConfig)).toEqual({ mcpServers: { [SERVER]: { httpUrl: s.mcp } } });
    expect(JSON.parse(s.antigravityConfig)).toEqual({ mcpServers: { [ANTIGRAVITY_SERVER]: { serverUrl: s.mcp } } });
  });

  it("name the server as the Worker names itself", () => {
    expect(readFileSync(new URL("../../worker/mcp.ts", import.meta.url), "utf8")).toContain(`{ name: "${SERVER}"`);
  });
});
