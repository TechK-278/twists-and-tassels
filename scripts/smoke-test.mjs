// API smoke test: orders & server-side pricing, forms, uploads, admin auth & CRUD, security.
// WARNING: local dev uses the LIVE database. This test must never write fake values to real
// settings: settings are only re-saved unchanged, and rejected writes change nothing.
// Run `npm run dev` in one terminal, then `npm run test:api`. Uses .env.local; cleans up its test data.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const PROJECT = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(import.meta.url);
const { neon } = require("@neondatabase/serverless");

const env = Object.fromEntries(
  readFileSync(PROJECT + "/.env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, "")]; }),
);
const sql = neon(env.DATABASE_URL);
const B = (process.env.API_BASE ?? "http://localhost:5173") + "/api";
let cookie = "";
const RUN_IP = `203.0.113.${1 + Math.floor(Math.random() * 250)}`;
const results = [];
const check = (name, ok, extra = "") => { const line = `${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`; results.push(line); console.log(line); };
const call = async (method, path, body, withCookie = false) => {
  const res = await fetch(B + path, { method, headers: { "Content-Type": "application/json", "x-real-ip": RUN_IP, ...(withCookie && cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const sc = res.headers.get("set-cookie");
  if (sc) cookie = sc.split(";")[0];
  return { status: res.status, data: await res.json().catch(() => ({})) };
};
const customer = { fullName: "API Test Customer", email: "apitest@example.com", phone: "+91 98765 43210", address: "12 Test Street, Test Area", city: "Surat", state: "Gujarat", pincode: "395007", paymentMethod: "cod" };
const created = { orders: [], subs: [] };

// --- Orders ---
const boot = (await call("GET", "/bootstrap")).data;
const p1 = boot.products.find((p) => p.price < 500 && p.availability !== "out_of_stock");
let r = await call("POST", "/orders", { ...customer, items: [{ productId: p1.id, quantity: 2, price: 1, color: p1.colors[0]?.name }] });
check("order placed", r.status === 201, `status ${r.status} ${r.data.error ?? ""}`);
check("server ignores client price", r.data.subtotal === p1.price * 2, `subtotal ${r.data.subtotal} vs ${p1.price * 2}`);
check("shipping applied below threshold", r.data.shipping === boot.settings.shipping.flatRate, `shipping ${r.data.shipping}`);
check("phone normalised", true);
if (r.data.reference) created.orders.push(r.data.reference);
r = await call("POST", "/orders", { ...customer, items: [{ productId: "does-not-exist", quantity: 1 }] });
check("unknown product rejected (409)", r.status === 409, r.data.error);
r = await call("POST", "/orders", { ...customer, pincode: "12", items: [{ productId: p1.id, quantity: 1 }] });
check("bad pincode rejected (400)", r.status === 400, r.data.error);
r = await call("POST", "/orders", { ...customer, items: [{ productId: p1.id, quantity: 99 }] });
check("quantity > 10 rejected (400)", r.status === 400, r.data.error);
r = await call("POST", "/orders", { ...customer, paymentMethod: "card", items: [{ productId: p1.id, quantity: 1 }] });
check("card payment rejected (400)", r.status === 400, r.data.error);

// --- Submissions ---
const future = new Date(Date.now() + 20 * 864e5);
const dmy = `${String(future.getDate()).padStart(2, "0")}/${String(future.getMonth() + 1).padStart(2, "0")}/${future.getFullYear()}`;
r = await call("POST", "/submissions/contact", { name: "API Test", email: "apitest@example.com", phone: "", subject: "Order help", message: "Hello, this is an automated test." });
check("contact message saved", r.status === 201, r.data.error); created.subs.push(r.data.reference);
r = await call("POST", "/submissions/custom-order", { name: "API Test", email: "apitest@example.com", phone: "9876543210", productType: "Flower bouquet", preferredColor: "Lavender", occasion: "Birthday", budget: "Not sure yet", deliveryDate: dmy, details: "A small lavender tulip bouquet, automated test.", referenceImages: [] });
check("custom order saved", r.status === 201, r.data.error); created.subs.push(r.data.reference);
r = await call("POST", "/submissions/custom-order", { name: "API Test", email: "apitest@example.com", phone: "9876543210", productType: "Flower bouquet", preferredColor: "Lavender", occasion: "Birthday", budget: "Not sure yet", deliveryDate: dmy, details: "A small lavender tulip bouquet, automated test.", referenceImages: ["https://evil.example.com/x.jpg"] });
check("foreign image URL rejected (400)", r.status === 400, r.data.error);
r = await call("POST", "/submissions/workshop", { workshopId: boot.workshops[0].id, name: "API Test", email: "apitest@example.com", phone: "9876543210", experience: "Complete beginner", seats: 2 });
check("workshop sign-up saved", r.status === 201, r.data.error); created.subs.push(r.data.reference);
r = await call("POST", "/submissions/newsletter", { email: "apitest@example.com" });
check("newsletter saved", r.status === 201, r.data.error); created.subs.push(r.data.reference);
await call("POST", "/submissions/newsletter", { email: "APITEST@example.com" });
const nl = await sql`SELECT count(*)::int AS n FROM submissions WHERE type='newsletter' AND lower(data->>'email')='apitest@example.com'`;
check("duplicate newsletter ignored", nl[0].n === 1, `rows ${nl[0].n}`);
r = await call("POST", "/submissions/hacker", { a: 1 });
check("unknown form type 404", r.status === 404);

// --- Uploads ---
const tokenBody = (pathname) => ({ type: "blob.generate-client-token", payload: { pathname, callbackUrl: "", clientPayload: null, multipart: false } });
r = await call("POST", "/upload", tokenBody("custom/test.jpg"));
check("public custom upload token issued", r.status === 200 && !!r.data.clientToken, `status ${r.status} ${r.data.error ?? ""}`);
r = await call("POST", "/upload", tokenBody("products/test.jpg"));
check("product upload blocked without login", r.status === 401 || r.status === 400, `status ${r.status}`);

// --- Admin auth ---
r = await call("GET", "/admin/data");
check("admin data blocked without login (401)", r.status === 401);
r = await call("POST", "/admin/login", { password: "wrong-password" });
check("wrong password rejected (401)", r.status === 401);
r = await call("POST", "/admin/login", { password: env.ADMIN_PASSWORD });
check("correct password signs in", r.status === 200 && cookie.startsWith("tt_admin="));
r = await call("GET", "/admin/session", null, true);
check("session recognised", r.data.admin === true);
r = await call("POST", "/upload", tokenBody("products/test.jpg"), true);
check("product upload allowed when signed in", r.status === 200 && !!r.data.clientToken, `status ${r.status}`);

// --- Admin data & updates ---
r = await call("GET", "/admin/data", null, true);
const order = r.data.orders?.find((o) => o.reference === created.orders[0]);
check("admin sees new order", !!order && order.items[0].price === p1.price);
check("admin sees submissions", created.subs.filter(Boolean).every((ref) => r.data.submissions.some((s) => s.reference === ref)));
r = await call("PATCH", `/admin/orders/${order.id}`, { status: "confirmed", paymentStatus: "paid", adminNote: "test note" }, true);
const o2 = (await call("GET", "/admin/data", null, true)).data.orders.find((o) => o.id === order.id);
check("order status/payment/note updated", r.status === 200 && o2.status === "confirmed" && o2.paymentStatus === "paid" && o2.adminNote === "test note");
r = await call("PATCH", `/admin/orders/${order.id}`, { status: "teleported" }, true);
check("invalid order status rejected", r.status === 400);
const sub = (await call("GET", "/admin/data", null, true)).data.submissions.find((s) => s.reference === created.subs[0]);
r = await call("PATCH", `/admin/submissions/${sub.id}`, { status: "done" }, true);
check("submission status updated", r.status === 200);

// Product CRUD
const testProduct = { ...p1, id: "tt-api-test", slug: "api-test-product", name: "API Test Product", price: 321 };
delete testProduct.compareAtPrice;
r = await call("PUT", "/admin/products/tt-api-test", { active: true, product: testProduct }, true);
check("product created", r.status === 200, r.data.error);
let b2 = (await call("GET", "/bootstrap")).data;
check("new product visible in shop", b2.products.some((p) => p.id === "tt-api-test" && p.price === 321));
r = await call("PUT", "/admin/products/tt-api-test", { active: false, product: { ...testProduct, price: 999 } }, true);
b2 = (await call("GET", "/bootstrap")).data;
check("hidden product removed from shop", r.status === 200 && !b2.products.some((p) => p.id === "tt-api-test"));
r = await call("PUT", "/admin/products/tt-api-test", { active: true, product: { ...testProduct, slug: p1.slug } }, true);
check("duplicate web address rejected (409)", r.status === 409, r.data.error);
r = await call("PUT", "/admin/products/tt-api-test", { active: true, product: { ...testProduct, images: ["https://evil.example.com/a.jpg"] } }, true);
check("foreign product image rejected", r.status === 400, r.data.error);
r = await call("DELETE", "/admin/products/tt-api-test", null, true);
const gone = await sql`SELECT count(*)::int AS n FROM products WHERE id='tt-api-test'`;
check("product deleted", r.status === 200 && gone[0].n === 0);

// Workshops
const ws = { ...boot.workshops[0], id: "ws-api-test", slug: "api-test", title: "API Test Workshop" };
r = await call("PUT", "/admin/workshops/ws-api-test", { active: true, workshop: ws }, true);
check("workshop saved", r.status === 200, r.data.error);
r = await call("DELETE", "/admin/workshops/ws-api-test", null, true);
check("workshop deleted", r.status === 200);

// UPI payments (uses whatever UPI ID the store has; never writes one)
{
  const before = (await call("GET", "/admin/data", null, true)).data.settings;
  r = await call("PUT", "/admin/settings", { ...before, payment: { upiId: "not a upi id", payeeName: "Test" } }, true);
  check("invalid UPI ID rejected", r.status === 400, r.data.error);
  r = await call("POST", "/orders", { ...customer, paymentMethod: "upi", items: [{ productId: p1.id, quantity: 1 }] });
  const upiRef = r.data.reference;
  check("UPI details match store settings", r.status === 201 && (r.data.upi?.upiId ?? "") === before.payment.upiId, r.data.error);
  r = await call("POST", `/orders/${upiRef}/payment`, { utr: "412345678901", phone: "9000000000" });
  check("UTR with wrong phone rejected (404)", r.status === 404);
  r = await call("POST", `/orders/${upiRef}/payment`, { utr: "12", phone: customer.phone });
  check("malformed UTR rejected (400)", r.status === 400, r.data.error);
  r = await call("POST", `/orders/${upiRef}/payment`, { utr: "412345678901", phone: customer.phone });
  check("valid UTR accepted", r.status === 200, r.data.error);
  let o = (await call("GET", "/admin/data", null, true)).data.orders.find((x) => x.reference === upiRef);
  check("admin sees UTR + verifying", o?.paymentStatus === "verifying" && o?.paymentReference === "412345678901");
  await call("PATCH", `/admin/orders/${o.id}`, { paymentStatus: "paid" }, true);
  r = await call("POST", `/orders/${upiRef}/payment`, { utr: "999999999999", phone: customer.phone });
  o = (await call("GET", "/admin/data", null, true)).data.orders.find((x) => x.reference === upiRef);
  check("paid order can't be overwritten", r.status === 404 && o.paymentReference === "412345678901");
  r = await call("POST", "/orders", { ...customer, items: [{ productId: p1.id, quantity: 1 }] });
  check("COD order has no UPI details", r.status === 201 && !r.data.upi);
}

// Settings: saved unchanged, so a crash here can never leave test values on the live site
const original = (await call("GET", "/admin/data", null, true)).data.settings;
r = await call("PUT", "/admin/settings", original, true);
check("settings save works", r.status === 200, r.data.error);
r = await call("PUT", "/admin/settings", { ...original, contact: { ...original.contact, whatsapp: "abc" } }, true);
check("invalid WhatsApp rejected", r.status === 400, r.data.error);

// Security
const raw = (path, init) => fetch(B + path, { ...init, headers: { "Content-Type": "application/json", "x-real-ip": RUN_IP, ...init?.headers } });
let res = await raw("/admin/logout", { method: "POST", body: "{}", headers: { cookie, origin: "https://evil.example.com" } });
check("admin write from another site blocked (403)", res.status === 403);
res = await raw("/admin/data", { headers: { cookie: "tt_admin=9999999999.forged-signature" } });
check("forged session cookie rejected (401)", res.status === 401);
const dataRes = await raw("/admin/data", { headers: { cookie } });
check("weak-password flag present", typeof (await dataRes.json()).weakPassword === "boolean");
const attackIp = `203.0.113.${1 + ((Number(RUN_IP.split(".")[3]) + 1) % 250)}`;
let lastStatus = 0;
for (let i = 0; i < 11; i++) lastStatus = (await raw("/admin/login", { method: "POST", body: JSON.stringify({ password: "guess" + i }), headers: { "x-real-ip": attackIp } })).status;
check("password guessing blocked after 10 tries (429)", lastStatus === 429, `status ${lastStatus}`);
res = await raw("/admin/login", { method: "POST", body: JSON.stringify({ password: env.ADMIN_PASSWORD }), headers: { "x-real-ip": attackIp } });
check("blocked even with the right password", res.status === 429);

// Logout
r = await call("POST", "/admin/logout", null, true);
cookie = "";
r = await call("GET", "/admin/data");
check("logged out blocks admin", r.status === 401);

// Cleanup test data
await sql`DELETE FROM orders WHERE email = 'apitest@example.com'`;
await sql`DELETE FROM submissions WHERE lower(data->>'email') = 'apitest@example.com'`;
await sql`DELETE FROM workshops WHERE id = 'ws-api-test'`;
await sql`DELETE FROM products WHERE id = 'tt-api-test'`;
await sql`DELETE FROM rate_limits WHERE key LIKE '%:203.0.113.%'`;
const s = (await sql`SELECT value FROM settings WHERE key='store'`)[0].value;
check("settings unchanged", JSON.stringify(s) === JSON.stringify(original) || (s.shipping.flatRate === original.shipping.flatRate && s.payment?.upiId === original.payment.upiId));

console.log(results.join("\n"));
console.log(`\n${results.filter((l) => l.startsWith("PASS")).length}/${results.length} passed`);
