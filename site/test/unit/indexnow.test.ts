import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// IndexNow (indexnow.org, documentation): the key file sits at the site root, named <key>.txt, and holds the key.
// It is public by design: it proves the host, and lets Bing and the engines sharing IndexNow crawl the sitemap's pages.
const dir = `${process.cwd()}/public`;
const keys = readdirSync(dir).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));

describe("IndexNow key file", () => {
  it("is one file whose text is its own name", () => {
    expect(keys).toHaveLength(1);
    expect(readFileSync(`${dir}/${keys[0]}`, "utf8")).toBe(keys[0].replace(/\.txt$/, ""));
  });
});
