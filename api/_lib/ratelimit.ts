import { sql } from "./db.js";

/** Client IP. On Vercel these headers are set by the platform and can't be spoofed by the visitor. */
export const clientIp = (req: Request) =>
  req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
  req.headers.get("x-real-ip") ||
  req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
  "local";

/**
 * Fixed-window rate limit stored in Postgres, so it holds across all function instances.
 * Returns false when this IP has used up `limit` requests for `bucket` in the current window.
 */
export async function allow(req: Request, bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
  const key = `${bucket}:${clientIp(req)}`;
  const rows = await sql`
    INSERT INTO rate_limits (key, window_start, count) VALUES (${key}, now(), 1)
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${windowSeconds}) THEN 1 ELSE rate_limits.count + 1 END,
      window_start = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${windowSeconds}) THEN now() ELSE rate_limits.window_start END
    RETURNING count`;
  // Occasionally prune old rows so the table stays small.
  if (Math.random() < 0.02) await sql`DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'`;
  return (rows[0].count as number) <= limit;
}
