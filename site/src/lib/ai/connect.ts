// Every snippet the home teaser and /ai/ show, built from the site's canonical origin.
// Each shape is the one its app's docs give, read on 2026-12-09; see DOCS below.
export const SERVER = "spacepeak"; // The name the server gives itself in site/worker/mcp.ts.
export const ANTIGRAVITY_SERVER = "space-peak";
export const DOCS = [
  ["Claude", "https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp"],
  ["Claude Code", "https://code.claude.com/docs/en/mcp"],
  ["OpenCode", "https://opencode.ai/docs/mcp-servers"],
  ["OpenCode 1", "https://opencode.ai/v1/docs/mcp-servers/"],
  ["Devin", "https://docs.devin.ai"],
  ["Zed", "https://zed.dev/docs/ai/mcp"],
  ["Goose", "https://block.github.io/goose/docs/getting-started/using-extensions"],
  ["Copilot", "https://code.visualstudio.com/docs/agents/reference/mcp-configuration"],
  ["Gemini CLI", "https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md"],
] as const;

/** Adding a custom connector on claude.ai, in the app's own menu names. */
export const CLAUDE_STEPS = [
  "Customize › Connectors › + Add › Add custom connector",
  "Name it Space Peak, paste the URL › Continue",
  "Check the detected settings › Continue",
  "Authentication: No sign in › Add",
];

export const ZED_STEPS = [
  "Settings › AI › MCP Servers",
  "Click Add Server › Add Remote Server",
  "Name it Space Peak, paste the URL, then save",
];

export const GOOSE_STEPS = [
  "Open the sidebar and select Extensions",
  "Click Add custom extension and choose Streamable HTTP",
  "Name it Space Peak, paste the URL with no auth headers, then click Add",
];

export const COPILOT_STEPS = [
  "Open Chat › Customizations › MCP Servers",
  "Click Add Server and choose HTTP (Streamable HTTP)",
  "Paste the URL and save to Global (~/.copilot/mcp-config.json) or workspace config",
];

const json = (value: unknown) => JSON.stringify(value, null, 2);

/** Every snippet for one site origin: the /mcp URL, and each app's command or config that adds it. */
export function snippets(site: URL | string) {
  const at = (path: string) => new URL(path, site).href;
  const mcp = at("/mcp");
  return {
    site: at("/"),
    llms: at("/llms.txt"),
    mcp,
    catalog: at("/data/catalog.json"),
    claudeCode: `claude mcp add --transport http ${SERVER} ${mcp}`,
    opencode: `opencode mcp add ${SERVER} --url ${mcp}`,
    // OpenCode 2 lists servers under mcp.servers. OpenCode 1's flat map, with enabled, still loads in 2 (opencode.ai/docs/migrate-v1).
    opencodeV2: json({ mcp: { servers: { [SERVER]: { type: "remote", url: mcp } } } }),
    opencodeV1: json({ mcp: { [SERVER]: { type: "remote", url: mcp, enabled: true } } }),
    devin: `devin mcp add -s user ${SERVER} ${mcp}`,
    devinConfig: json({ mcpServers: { [SERVER]: { url: mcp, transport: "http" } } }),
    zedConfig: json({ context_servers: { [SERVER]: { url: mcp } } }),
    copilotConfig: json({ mcpServers: { [SERVER]: { type: "http", url: mcp, tools: ["*"] } } }),
    gemini: `gemini mcp add -t http ${SERVER} ${mcp}`,
    geminiConfig: json({ mcpServers: { [SERVER]: { httpUrl: mcp } } }),
    antigravity: `agy mcp add --type http ${ANTIGRAVITY_SERVER} ${mcp}`,
    antigravityConfig: json({ mcpServers: { [ANTIGRAVITY_SERVER]: { serverUrl: mcp } } }),
  };
}
