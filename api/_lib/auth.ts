import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "tt_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is missing or too short");
  return s;
};
// The password's hash is part of the signature, so changing ADMIN_PASSWORD signs everyone out.
const passwordHash = () => createHash("sha256").update(process.env.ADMIN_PASSWORD ?? "").digest("hex");
const sign = (exp: number) => createHmac("sha256", secret()).update(`admin.${exp}.${passwordHash()}`).digest("base64url");
const sameBytes = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

/** Constant-time password check against ADMIN_PASSWORD. */
export function checkPassword(input: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof input !== "string") return false;
  const h = (v: string) => createHash("sha256").update(v).digest();
  return sameBytes(h(input), h(expected));
}

/** True when ADMIN_PASSWORD is too short to resist guessing; the admin panel shows a warning. */
export const weakPassword = () => (process.env.ADMIN_PASSWORD ?? "").length < 12;

export function sessionCookie(): string {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  // Path=/api: the cookie is only ever sent to the API, never readable by page scripts.
  return `${COOKIE}=${exp}.${sign(exp)}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`;
}

export const clearCookie = () => `${COOKIE}=; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

export function isAdmin(req: Request): boolean {
  const raw = req.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!raw) return false;
  const [expStr, sig] = raw.split(".");
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now() / 1000 || !sig) return false;
  return sameBytes(Buffer.from(sig), Buffer.from(sign(exp)));
}
