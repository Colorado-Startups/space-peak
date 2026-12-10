// GET /data/resources.json: the synced startup compute and cloud credits catalog.
import type { APIRoute } from "astro";
import resourcesRaw from "../../../../data/resources.json?raw";

export const GET: APIRoute = () =>
  new Response(resourcesRaw, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
