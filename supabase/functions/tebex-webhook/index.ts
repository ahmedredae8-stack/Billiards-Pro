// tebex-webhook — يستقبل إشعارات Tebex ويسجّل المشتريات في جدول purchases.
// مهم: Verify JWT لازم يكون مقفول (OFF) للدالة دي، لأن Tebex مش بيبعت توكن Supabase.
// السر TEBEX_WEBHOOK_SECRET بيتحط في Supabase ← Edge Functions ← Secrets (مش في الكود).
import { createClient } from "npm:@supabase/supabase-js@2";

const SECRET = Deno.env.get("TEBEX_WEBHOOK_SECRET") ?? "";
const SKU_RE = /^(g[1-5]|b_(start|leg|flags|trail|frm|king|day)|vip|pass_\d{6}|w_\d{1,7}|m_\d{6})$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function signature(raw: string) {
  // توقيع Tebex: HMAC-SHA256( sha256(body) , secret )
  const bodyHash = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw)));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(bodyHash)));
}
function safeEq(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const raw = await req.text();
  if (!SECRET) return new Response("secret not set", { status: 500 });
  const sig = (req.headers.get("X-Signature") || "").toLowerCase();
  if (!sig || !safeEq(sig, await signature(raw))) return new Response("bad signature", { status: 403 });

  const ev = JSON.parse(raw);
  if (ev.type === "validation.webhook") return Response.json({ id: ev.id });

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const s = ev.subject || {};
  const txn = String(s.transaction_id || "");

  if (ev.type === "payment.completed" && txn) {
    const rows: Record<string, unknown>[] = [];
    for (const p of s.products || []) {
      const c = p.custom || s.custom || {};
      const uid = String(c.uid || ""), sku = String(c.sku || "");
      if (!UUID_RE.test(uid) || !SKU_RE.test(sku)) { console.warn("skip product", p.name, c); continue; }
      const qty = Math.max(1, Math.min(10, Number(p.quantity) || 1));
      for (let i = 0; i < qty; i++) {
        rows.push({ user_id: uid, sku, txn_id: i ? `${txn}#${i}` : txn,
          amount: p.paid_price?.amount ?? s.price_paid?.amount ?? null, currency: s.currency?.iso_4217 ?? null });
      }
    }
    if (rows.length) {
      const { error } = await admin.from("purchases").upsert(rows, { onConflict: "txn_id,sku", ignoreDuplicates: true });
      if (error) { console.error(error); return new Response("db error", { status: 500 }); }
    }
  } else if (txn && (ev.type === "payment.refunded" || ev.type === "payment.dispute.opened" || ev.type === "payment.dispute.lost")) {
    const status = ev.type === "payment.refunded" ? "refunded" : "disputed";
    await admin.from("purchases").update({ status }).like("txn_id", `${txn}%`);
  }
  return new Response("ok");
});
