// GET /data/cs-regions.json: the synced Colorado Startups regional activity snapshot.
import type { APIRoute } from "astro";
import csRegionsRaw from "../../../../data/cs-regions.json?raw";

export const GET: APIRoute = () =>
  new Response(csRegionsRaw, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
