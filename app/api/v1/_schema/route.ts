import { resources } from "@/lib/store";
import { toSQL } from "@/lib/store/sql";

// GET /api/v1/_schema → PostgreSQL DDL for every resource. ?format=json returns the registry.
export function GET(req: Request) {
  if (new URL(req.url).searchParams.get("format") === "json") {
    return Response.json(resources.map(({ seed: _seed, ...r }) => r));
  }
  return new Response(toSQL(resources), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
