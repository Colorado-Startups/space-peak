// Dynamic Colorado Startups regional activity snapshot from data/cs-regions.json.
import { z } from "zod";
import csRegionsRaw from "../../../../data/cs-regions.json";

const CountsSchema = z.object({
  startups: z.int().min(0),
  investors: z.int().min(0),
  events: z.int().min(0),
  resources: z.int().min(0),
});

const ActivitySchema = z.object({
  score: z.int().min(0),
  rank: z.int().min(1),
  totalRegions: z.int().min(1),
  formula: z.string().min(1),
  asOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const CsRegionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  summary: z.string().min(1),
  url: z.string().min(1),
  cities: z.array(z.string()),
  nearby: z.array(z.string()),
  siteUrl: z.url().optional(),
  repoUrl: z.url().optional(),
  boardUrl: z.url().optional(),
  mcpUrl: z.url().optional(),
  counts: CountsSchema,
  activity: ActivitySchema,
});

export type CsRegion = z.infer<typeof CsRegionSchema>;

const CsRegionsPayloadSchema = z.union([
  z.array(CsRegionSchema).min(1),
  z.object({ regions: z.array(CsRegionSchema).min(1) }).transform((d) => d.regions),
]);

/** Parse a cs-regions.json payload into a validated region list. */
export function parseCsRegions(input: unknown): CsRegion[] {
  return CsRegionsPayloadSchema.parse(input);
}

/** Space Peak's current activity snapshot from data/cs-regions.json. */
export function spacePeakActivity(regions: CsRegion[] = parseCsRegions(csRegionsRaw)): CsRegion {
  const sp = regions.find((r) => r.id === "space-peak");
  if (!sp) throw new Error("data/cs-regions.json has no space-peak entry");
  return sp;
}
