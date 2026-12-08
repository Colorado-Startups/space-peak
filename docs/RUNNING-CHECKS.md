# Running the checks yourself

Cloud first, the Mac last and small (Paul, 2026-11-02). Push your branch, and `.github/workflows/ci.yml` runs the blocks your change needs.

```mermaid
flowchart LR
  P["Push your branch"] --> S{"A file in paths: changed?"}
  S -- yes --> SB["The short: block"]
  P --> T{"A file in standard-paths: changed?"}
  T -- yes --> TB["The standard: block"]
```

| Block in `ci.yml` | Runs when | Runs |
| --- | --- | --- |
| `short:` | A file it reads changes (its `paths:` list) | The self-tests, the contract test, the Quality collector test and the local run check. The claims and voice checkers, over every tracked Markdown file. The map check against the region loop, and the card-picture check |
| `standard:` | A file in its `standard-paths:` list changes: `site/`, `data/`, and each file outside them that the build or a vitest file reads | `astro check`, the build, vitest, the Playwright specs in Chromium and the MCP conformance suite |

## One checker on the Mac

One checker on the Mac is fine while you change it. Run one locally if you want an earlier answer; the commands are the `short:` block in `ci.yml`.

```bash
python3 04_tools/space_peak_lint.py --self-test
```

| Every checker | Is |
| --- | --- |
| Written in | Standard library Python, deterministic, and offline |
| Tested by | Its own self-test, which seeds a known-bad and a known-clean sample |
| Run in CI | Self-test first, before any real check, because a checker that has broken reports files clean. That looks exactly like success |

[CHECKS.md](CHECKS.md) says what blocks and what warns.

## Live-site setup

Facts a session needs before it touches the domain, DNS or the Quality build.

| Topic | Fact |
| --- | --- |
| Domain | A `routes` custom domain in `wrangler.jsonc`. Keep it there: with `workers_dev` on, a deploy replaces routes missing from the config |
| www | A proxied `AAAA 100::` record plus one zone Single Redirect, 308 to the same path. workers.dev stays the `noindex` preview |
| Web Analytics | Cloudflare turned it on when the zone was added. Its beacon broke the CSP, so it is off (#294). Check it on every new zone |
| Checking DNS | `curl --doh-url https://cloudflare-dns.com/dns-query`, since a local resolver can cache old answers |
| MCP test server | `site/package.json` `mcp` keeps `--infer-origin-from-routes=false`. Without it, `wrangler dev` rewrites every Host to spacepeak.co and the DNS-rebinding check fails |
| Quality build | It needs Chrome, so it stays on `ubuntu-latest`. `ubuntu-slim` lost seven lab metrics (#225) |
| Local-only metrics | `simplicity.*`, the Claude tabs, `deploy.*` and the admin readings come from the committed `quality/data/local.json`. Refresh it by a pull request. It reruns `collect.mjs --local` (`--only <tab>` for one tab) at the `pages.yml` pin, then passes `local-check.mjs --scrub` |
| Dependabot lockfiles | A workspace bump can nest a package away from its peer (#292). Redo it from `main` with `npm install` and close the Dependabot pull request |
| Read goal | 476 words a doc, by Bastion's `countWords`. A doc near it trades words; it never adds |
