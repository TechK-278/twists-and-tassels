// Single Vercel Function serving every /api/* route (see the rewrite in vercel.json).
import { randomBytes } from "node:crypto";
import { ZodError } from "zod";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { sql, getSettings, shippingFor } from "./_lib/db.js";
import { checkPassword, clearCookie, isAdmin, sessionCookie, weakPassword } from "./_lib/auth.js";
import { allow } from "./_lib/ratelimit.js";
import {
  orderPatchSchema,
  orderSchema,
  upiPaymentSchema,
  productWriteSchema,
  settingsSchema,
  submissionPatchSchema,
  submissionSchemas,
  workshopWriteSchema,
  type SubmissionType,
} from "./_lib/schemas.js";

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });

const body = async (req: Request) => {
  try {
    return await req.json();
  } catch {
    throw new HttpError(400, "Invalid JSON body");
  }
};

const requireAdmin = (req: Request) => {
  if (!isAdmin(req)) throw new HttpError(401, "Please sign in again");
};

const limit = async (req: Request, bucket: string, max: number, windowSeconds: number) => {
  if (!(await allow(req, bucket, max, windowSeconds))) throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.");
};

const reference = (prefix: string) => `${prefix}-${randomBytes(4).toString("hex").toUpperCase()}`;

type Handler = (req: Request, params: string[]) => Promise<Response>;

const routes: [string, RegExp, Handler][] = [
  /* ------------------------------- public ------------------------------- */
  [
    "GET",
    /^\/api\/bootstrap$/,
    async () => {
      const [products, workshops, settings] = await Promise.all([
        sql`SELECT data FROM products WHERE active ORDER BY sort, id`,
        sql`SELECT data FROM workshops WHERE active ORDER BY sort, id`,
        getSettings(),
      ]);
      // Cached at the edge for a minute, so admin edits show up within ~60s.
      return json({ products: products.map((r) => r.data), workshops: workshops.map((r) => r.data), settings }, 200, {
        "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
      });
    },
  ],
  [
    "POST",
    /^\/api\/orders$/,
    async (req) => {
      await limit(req, "orders", 15, 3600);
      const input = orderSchema.parse(await body(req));
      const ids = [...new Set(input.items.map((i) => i.productId))];
      const rows = await sql`SELECT id, data FROM products WHERE active AND id = ANY(${ids})`;
      const byId = new Map(rows.map((r) => [r.id as string, r.data as { name: string; slug: string; price: number; images: string[]; availability: string }]));

      // Prices always come from the database, never from the browser.
      const items = input.items.map((i) => {
        const p = byId.get(i.productId);
        if (!p) throw new HttpError(409, "Some items in your bag are no longer available. Please review your bag.");
        if (p.availability === "out_of_stock") throw new HttpError(409, `${p.name} is currently unavailable.`);
        return { productId: i.productId, slug: p.slug, name: p.name, image: p.images[0] ?? "", price: p.price, quantity: i.quantity, color: i.color, customization: i.customization };
      });
      const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const settings = await getSettings();
      const shipping = shippingFor(subtotal, settings.shipping);
      const ref = reference("TT");
      await sql`
        INSERT INTO orders (reference, full_name, email, phone, address, city, state, pincode, notes, items, subtotal, shipping, total, payment_method)
        VALUES (${ref}, ${input.fullName}, ${input.email}, ${input.phone}, ${input.address}, ${input.city}, ${input.state}, ${input.pincode},
                ${input.notes || null}, ${JSON.stringify(items)}::jsonb, ${subtotal}, ${shipping}, ${subtotal + shipping}, ${input.paymentMethod})`;
      const upi = input.paymentMethod === "upi" && settings.payment.upiId ? settings.payment : undefined;
      return json({ reference: ref, items, subtotal, shipping, total: subtotal + shipping, upi }, 201);
    },
  ],
  [
    "POST",
    /^\/api\/orders\/(TT-[0-9A-F]{8})\/payment$/,
    async (req, [ref]) => {
      await limit(req, "utr", 10, 3600);
      const { utr, phone } = upiPaymentSchema.parse(await body(req));
      const rows = await sql`
        UPDATE orders SET payment_reference = ${utr}, payment_status = 'verifying', updated_at = now()
        WHERE reference = ${ref} AND phone = ${phone} AND payment_method = 'upi' AND payment_status IN ('unpaid', 'verifying')
        RETURNING id`;
      if (!rows.length) throw new HttpError(404, "We couldn't find an unpaid UPI order with that number and phone.");
      return json({ ok: true });
    },
  ],
  [
    "POST",
    /^\/api\/submissions\/(custom-order|workshop|contact|newsletter)$/,
    async (req, [type]) => {
      await limit(req, "forms", 20, 3600); // shortcut: no CAPTCHA; per-IP limit only. Add Turnstile if bots rotate IPs.
      const data = submissionSchemas[type as SubmissionType].parse(await body(req));
      const ref = reference(type === "newsletter" ? "NL" : type === "workshop" ? "WS" : type === "contact" ? "MSG" : "CO");
      await sql`INSERT INTO submissions (reference, type, data) VALUES (${ref}, ${type}, ${JSON.stringify(data)}::jsonb)
                ON CONFLICT DO NOTHING`; // repeat newsletter sign-ups are silently ignored
      return json({ reference: ref, createdAt: new Date().toISOString() }, 201);
    },
  ],
  [
    "POST",
    /^\/api\/upload$/,
    async (req) => {
      const result = await handleUpload({
        request: req,
        body: (await body(req)) as HandleUploadBody,
        onBeforeGenerateToken: async (pathname) => {
          const adminOnly = pathname.startsWith("products/") || pathname.startsWith("workshops/");
          if (adminOnly) requireAdmin(req);
          else if (!pathname.startsWith("custom/")) throw new HttpError(400, "Invalid upload path");
          else await limit(req, "uploads", 20, 3600);
          return { allowedContentTypes: ["image/jpeg", "image/png", "image/webp"], maximumSizeInBytes: 5 * 1024 * 1024, addRandomSuffix: true };
        },
      });
      return json(result);
    },
  ],

  /* -------------------------------- admin ------------------------------- */
  [
    "POST",
    /^\/api\/admin\/login$/,
    async (req) => {
      await limit(req, "login", 10, 900);
      const { password } = (await body(req)) as { password?: unknown };
      if (!checkPassword(password)) {
        await new Promise((r) => setTimeout(r, 600)); // slows down password guessing
        throw new HttpError(401, "Incorrect password");
      }
      return json({ ok: true }, 200, { "Set-Cookie": sessionCookie() });
    },
  ],
  ["POST", /^\/api\/admin\/logout$/, async () => json({ ok: true }, 200, { "Set-Cookie": clearCookie() })],
  ["GET", /^\/api\/admin\/session$/, async (req) => json({ admin: isAdmin(req) })],
  [
    "GET",
    /^\/api\/admin\/data$/,
    async (req) => {
      requireAdmin(req);
      // shortcut: loads the latest 500 orders / 1000 submissions in one call; paginate if the store outgrows that.
      const [orders, submissions, products, workshops, settings] = await Promise.all([
        sql`SELECT id, reference, full_name AS "fullName", email, phone, address, city, state, pincode, notes, items, subtotal, shipping, total,
                   payment_method AS "paymentMethod", payment_status AS "paymentStatus", payment_reference AS "paymentReference", status, admin_note AS "adminNote", created_at AS "createdAt"
            FROM orders ORDER BY created_at DESC LIMIT 500`,
        sql`SELECT id, reference, type, data, status, created_at AS "createdAt" FROM submissions ORDER BY created_at DESC LIMIT 1000`,
        sql`SELECT active, data FROM products ORDER BY sort, id`,
        sql`SELECT active, data FROM workshops ORDER BY sort, id`,
        getSettings(),
      ]);
      return json({
        weakPassword: weakPassword(),
        orders,
        submissions,
        products: products.map((r) => ({ active: r.active, product: r.data })),
        workshops: workshops.map((r) => ({ active: r.active, workshop: r.data })),
        settings,
      });
    },
  ],
  [
    "PATCH",
    /^\/api\/admin\/orders\/(\d+)$/,
    async (req, [id]) => {
      requireAdmin(req);
      const p = orderPatchSchema.parse(await body(req));
      const rows = await sql`
        UPDATE orders SET status = COALESCE(${p.status ?? null}, status),
                          payment_status = COALESCE(${p.paymentStatus ?? null}, payment_status),
                          admin_note = COALESCE(${p.adminNote ?? null}, admin_note),
                          updated_at = now()
        WHERE id = ${Number(id)} RETURNING id`;
      if (!rows.length) throw new HttpError(404, "Order not found");
      return json({ ok: true });
    },
  ],
  [
    "PATCH",
    /^\/api\/admin\/submissions\/(\d+)$/,
    async (req, [id]) => {
      requireAdmin(req);
      const { status } = submissionPatchSchema.parse(await body(req));
      const rows = await sql`UPDATE submissions SET status = ${status} WHERE id = ${Number(id)} RETURNING id`;
      if (!rows.length) throw new HttpError(404, "Not found");
      return json({ ok: true });
    },
  ],
  [
    "PUT",
    /^\/api\/admin\/products\/([a-z0-9-]+)$/,
    async (req, [id]) => {
      requireAdmin(req);
      const { active, product } = productWriteSchema.parse(await body(req));
      if (product.id !== id) throw new HttpError(400, "Product ID mismatch");
      const clash = await sql`SELECT id FROM products WHERE slug = ${product.slug} AND id <> ${id}`;
      if (clash.length) throw new HttpError(409, "Another product already uses this URL name");
      await sql`
        INSERT INTO products (id, slug, active, sort, data)
        VALUES (${id}, ${product.slug}, ${active}, (SELECT COALESCE(MAX(sort), 0) + 1 FROM products), ${JSON.stringify(product)}::jsonb)
        ON CONFLICT (id) DO UPDATE SET slug = EXCLUDED.slug, active = EXCLUDED.active, data = EXCLUDED.data, updated_at = now()`;
      return json({ ok: true });
    },
  ],
  [
    "DELETE",
    /^\/api\/admin\/products\/([a-z0-9-]+)$/,
    async (req, [id]) => {
      requireAdmin(req);
      await sql`DELETE FROM products WHERE id = ${id}`; // past orders keep their own copy of name/price
      return json({ ok: true });
    },
  ],
  [
    "PUT",
    /^\/api\/admin\/workshops\/([a-z0-9-]+)$/,
    async (req, [id]) => {
      requireAdmin(req);
      const { active, workshop } = workshopWriteSchema.parse(await body(req));
      if (workshop.id !== id) throw new HttpError(400, "Workshop ID mismatch");
      await sql`
        INSERT INTO workshops (id, active, sort, data)
        VALUES (${id}, ${active}, (SELECT COALESCE(MAX(sort), 0) + 1 FROM workshops), ${JSON.stringify(workshop)}::jsonb)
        ON CONFLICT (id) DO UPDATE SET active = EXCLUDED.active, data = EXCLUDED.data, updated_at = now()`;
      return json({ ok: true });
    },
  ],
  [
    "DELETE",
    /^\/api\/admin\/workshops\/([a-z0-9-]+)$/,
    async (req, [id]) => {
      requireAdmin(req);
      await sql`DELETE FROM workshops WHERE id = ${id}`;
      return json({ ok: true });
    },
  ],
  [
    "PUT",
    /^\/api\/admin\/settings$/,
    async (req) => {
      requireAdmin(req);
      const settings = settingsSchema.parse(await body(req));
      await sql`INSERT INTO settings (key, value) VALUES ('store', ${JSON.stringify(settings)}::jsonb)
                ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
      return json({ ok: true });
    },
  ],
];

async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const { pathname } = url;
  try {
    // Admin changes must come from this site's own pages (defence in depth on top of SameSite cookies).
    const origin = req.headers.get("origin");
    if (pathname.startsWith("/api/admin/") && req.method !== "GET" && origin && new URL(origin).host !== url.host)
      throw new HttpError(403, "Request blocked");
    let pathMatched = false;
    for (const [method, pattern, fn] of routes) {
      const m = pattern.exec(pathname);
      if (!m) continue;
      pathMatched = true;
      if (method === req.method) return await fn(req, m.slice(1));
    }
    return json({ error: pathMatched ? "Method not allowed" : "Not found" }, pathMatched ? 405 : 404);
  } catch (e) {
    if (e instanceof ZodError) {
      const issue = e.issues[0];
      return json({ error: issue ? `${issue.path.join(".") ? issue.path.join(".") + ": " : ""}${issue.message}` : "Invalid input" }, 400);
    }
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error(e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
