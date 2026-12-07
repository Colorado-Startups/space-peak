// /.well-known/security.txt (RFC 9116). Built at deploy time, so every merge moves Expires forward:
// 364 days after the build day keeps it under the year RFC 9116 section 2.5.5 recommends.
import type { APIRoute } from "astro";
import { SITE } from "../../lib/data/build";

const REPO = "https://github.com/Colorado-Startups/space-peak";
const DAY = 86_400_000;

/** The security.txt text for a build on `built`: Expires is midnight UTC, 364 days after that day. */
export function securityTxt(built: Date): string {
  const expires = new Date((Math.floor(built.getTime() / DAY) + 364) * DAY).toISOString();
  return [
    "# RFC 9116",
    `Contact: ${REPO}/security/advisories/new`,
    `Expires: ${expires}`,
    "Preferred-Languages: en",
    `Canonical: ${SITE}/.well-known/security.txt`,
    `Policy: ${REPO}/security/policy`,
    "",
  ].join("\n");
}

/** GET /.well-known/security.txt, as plain text. */
export const GET: APIRoute = () =>
  new Response(securityTxt(new Date()), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
