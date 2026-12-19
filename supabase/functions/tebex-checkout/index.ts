// tebex-checkout — يعمل سلة دفع في Tebex للاعب المسجّل ويرجّع رابط الدفع.
// Verify JWT: خليه شغّال (ON). مفيش أي مفتاح سري هنا: الـ Public Token مسموح يكون علني.
import { createClient } from "npm:@supabase/supabase-js@2";

const TEBEX_PUBLIC_TOKEN = "15ku6-27a6c491f887340499da74ad809e3d4c4173a91f";
const API = "https://headless.tebex.io/api";

// كود المنتج في اللعبة ← اسم الباكدج في Tebex بالظبط
const PACKAGE_NAMES: Record<string, string> = {
  g1: "80 Gems",
  g2: "500 Gems",
  g3: "1,150 Gems",
  g4: "2,600 Gems",
  g5: "7,500 Gems",
  b_start: "Starter Pack",
  b_leg: "Legends Pack",
  b_flags: "Arab Flags Collection",
  b_trail: "Complete Trails Pack",
  b_frm: "Animated Frames Collection",
  b_king: "Royal Mega Pack",
  b_day: "Deal of the Day",
  vip: "VIP Card - 30 Days",
  pass: "Season Pass",
  w: "Weekly Offer",
  m: "Monthly Pack",
};
const SKU_RE = /^(g[1-5]|b_(start|leg|flags|trail|frm|king|day)|vip|pass_\d{6}|w_\d{1,7}|m_\d{6})$/;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

let cache: { at: number; ids: Record<string, number> } | null = null;
async function packageIds(): Promise<Record<string, number>> {
  if (cache && Date.now() - cache.at < 5 * 60_000) return cache.ids;
  const r = await fetch(`${API}/accounts/${TEBEX_PUBLIC_TOKEN}/packages`);
  if (!r.ok) throw new Error("tebex packages " + r.status);
  const list = (await r.json()).data as { id: number; name: string }[];
  const ids: Record<string, number> = {};
  for (const [base, name] of Object.entries(PACKAGE_NAMES)) {
    const p = list.find((x) => x.name.trim().toLowerCase() === name.toLowerCase());
    if (p) ids[base] = p.id;
  }
  cache = { at: Date.now(), ids };
  return ids;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return json({ error: "login required" }, 401);

    const { sku, back } = await req.json().catch(() => ({}));
    if (typeof sku !== "string" || !SKU_RE.test(sku)) return json({ error: "bad sku" }, 400);
    const base = /^(pass|w|m)_/.test(sku) ? sku.split("_")[0] : sku;
    const pkg = (await packageIds())[base];
    if (!pkg) return json({ error: "package not found in Tebex: " + PACKAGE_NAMES[base] }, 404);

    const { data: prof } = await supabase.from("profiles").select("pid").eq("id", user.id).maybeSingle();
    const username = prof?.pid || "bp" + user.id.replace(/-/g, "").slice(0, 10);

    let backUrl = "https://billiards-pro.tebex.store";
    try { const u = new URL(String(back)); if (u.protocol === "https:") backUrl = u.origin + u.pathname; } catch (_) { /* default */ }
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || undefined;

    const b = await fetch(`${API}/accounts/${TEBEX_PUBLIC_TOKEN}/baskets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        email: user.email,
        complete_url: backUrl + "?paid=1",
        cancel_url: backUrl,
        complete_auto_redirect: true,
        ip_address: ip,
        custom: { uid: user.id, sku },
      }),
    });
    const bj = await b.json();
    if (!b.ok) return json({ error: "basket", detail: bj }, 502);
    const ident = bj.data.ident;

    const a = await fetch(`${API}/baskets/${ident}/packages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: String(pkg), quantity: 1, custom: { uid: user.id, sku } }),
    });
    const aj = await a.json();
    if (!a.ok) return json({ error: "add package", detail: aj }, 502);

    const url = aj.data?.links?.checkout || bj.data?.links?.checkout;
    return json({ url });
  } catch (e) {
    console.error(e);
    return json({ error: String(e) }, 500);
  }
});
