import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseCsRegions, spacePeakActivity } from "../../src/lib/data/cs-regions";
import { DIST_DIR, distExists } from "../dom/pages";

const raw = JSON.parse(readFileSync(new URL("../../../data/cs-regions.json", import.meta.url), "utf8"));

describe("data/cs-regions.json", () => {
  const regions = parseCsRegions(raw);

  it("contains all 6 Colorado Startups regions with rank and 4-way counts", () => {
    expect(regions).toHaveLength(6);
    for (const r of regions) {
      expect(r.activity.totalRegions).toBe(6);
      expect(r.activity.rank).toBeGreaterThanOrEqual(1);
      expect(r.activity.rank).toBeLessThanOrEqual(6);
      expect(r.activity.score).toBe(
        r.counts.startups + r.counts.investors + r.counts.events + r.counts.resources,
      );
    }
  });

  it("returns Space Peak's live rank, score and 4-way counts", () => {
    const sp = spacePeakActivity(regions);
    expect(sp.id).toBe("space-peak");
    expect(sp.activity.rank).toBeGreaterThanOrEqual(1);
    expect(sp.activity.totalRegions).toBe(6);
    expect(sp.counts).toEqual({
      startups: expect.any(Number),
      investors: expect.any(Number),
      events: expect.any(Number),
      resources: expect.any(Number),
    });
  });

  it("throws when space-peak is missing", () => {
    expect(() => spacePeakActivity(regions.filter((r) => r.id !== "space-peak"))).toThrow(/space-peak/);
  });

  it.runIf(distExists())("renders the regional KPI strip and /data/cs-regions.json in the build", () => {
    const sp = spacePeakActivity(regions);
    const home = readFileSync(path.join(DIST_DIR, "index.html"), "utf8");
    expect(home).toContain(`#${sp.activity.rank} of ${sp.activity.totalRegions}`);
    expect(home).toContain(`data-region-score="${sp.activity.score}"`);
    expect(home).toContain("https://coloradostartups.org/regions/");
    expect(home).not.toMatch(/—|\s–\s/);
    expect(readFileSync(path.join(DIST_DIR, "data/cs-regions.json"), "utf8")).toContain("space-peak");
  });
});
