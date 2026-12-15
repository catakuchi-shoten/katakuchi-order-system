// 発注が「送信」された直後に、対応する店舗宛のDiscordチャンネルへ通知する。
// 締切リマインダー(check-deadlines)とは別物で、こちらは「発注が入った」ことを知らせる通知。
// 対象は2種類:
//   - 牡蠣の発注(category='oyster'、既定): discord_notification_targetsにcategory='oyster_placed'で
//     登録された店舗だけ(今のところちょい飲みたかはし・美人罠)。
//   - 卸先の発注(category='wholesale'): category='wholesale_placed'の送り先(個別の登録が無ければ'_default')。
// 未登録の店舗・取引先は何もしない。
//
// クライアント(app.js)から発注保存の直後に直接呼ばれる想定。Webhook URL自体は
// クライアントに渡さずサーバー側(このFunction)だけが知っている状態にするため、
// public repoのapp.jsに直書きしない。
//
// 通知内容は毎回DBの現在の値を読み直して組み立てる(クライアントから送られた値を
// そのまま信用しない)ので、呼び出し元が内容を偽装することはできない。

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const STORE_NAMES: Record<string, string> = {
  "choinomi-takahashi": "ちょい飲みたかはし",
  bijinwana: "美人罠",
};

// order_dateを「着希望日」として受け付ける店舗(app.jsのDESIRED_ARRIVAL_STORE_SLUGSと合わせる)。
// それ以外の店舗のorder_dateは発注画面の表記どおり「発注日」として通知する。
const DESIRED_ARRIVAL_STORE_SLUGS = new Set(["choinomi-takahashi"]);
// 牡蠣をkgで発注する店舗(app.jsのKG_ORDER_STORE_SLUGSと同じ)。DBはケース数(kg÷15)なのでkgに戻して通知する。
const KG_ORDER_STORE_SLUGS = new Set(["kaki-rokko-honmachi"]);
const kgOf = (cases: unknown) => Math.round((Number(cases) || 0) * 15 * 10) / 10;

const TIME_SLOT_SUFFIX = (slot: string | null) => (slot ? `(${slot})` : "");

// ブラウザ(app.js)から直接fetchで呼ぶため、CORSプリフライト(OPTIONS)に応答する必要がある。
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405, headers: CORS_HEADERS });
  }

  let body: { storeSlug?: string; date?: string; category?: string; isUpdate?: boolean; orderId?: string; action?: string };
  try {
    body = await req.json();
  } catch {
    return new Response("bad request", { status: 400, headers: CORS_HEADERS });
  }
  const storeSlug = body.storeSlug;
  const date = body.date;
  if (!storeSlug || !date) {
    return new Response("bad request", { status: 400, headers: CORS_HEADERS });
  }

  const isWholesale = body.category === "wholesale";
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  // 卸先は、個別の登録が無ければ既定の送り先(store_slug='_default')に送る
  // (管理画面から新しく登録された卸先にも、登録作業なしで通知が届くように)。
  const { data: targets, error: targetError } = await supabase
    .from("discord_notification_targets")
    .select("store_slug, webhook_url, mention_role_id")
    .in("store_slug", isWholesale ? [storeSlug, "_default"] : [storeSlug])
    .eq("category", isWholesale ? "wholesale_placed" : "oyster_placed");
  const target = (targets ?? []).find((t) => t.store_slug === storeSlug) ?? (targets ?? [])[0] ?? null;
  if (targetError) {
    console.error(targetError);
    return new Response("error", { status: 500, headers: CORS_HEADERS });
  }
  if (!target) {
    // この店舗向けの通知先が未登録なら何もしない
    return new Response(JSON.stringify({ skipped: true }), {
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  if (isWholesale) {
    const action = body.action === "updated" || body.action === "cancelled" ? body.action : body.isUpdate === true ? "updated" : "placed";
    return await notifyWholesale(supabase, target, storeSlug, date, action, body.orderId ?? null);
  }

  const { data: order, error: orderError } = await supabase
    .from("oyster_orders")
    .select("mixed_boxes, s_boxes, m_boxes, no_order, desired_time_slot, ship_to")
    .eq("store_slug", storeSlug)
    .eq("order_date", date)
    .maybeSingle();
  if (orderError) {
    console.error(orderError);
    return new Response("error", { status: 500, headers: CORS_HEADERS });
  }
  if (!order || order.no_order) {
    // 発注なし、またはすでに削除された後なら通知しない
    return new Response(JSON.stringify({ skipped: true }), {
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  const storeName = STORE_NAMES[storeSlug] ?? storeSlug;
  const dateLabel = date.slice(5).replace("-", "/");
  const mention = target.mention_role_id ? `<@&${target.mention_role_id}> ` : "";
  const shipToLine = order.ship_to ? `\n送付先: ${order.ship_to}` : "";
  const text =
    `${mention}**${storeName}**から発注が入りました(${
      DESIRED_ARRIVAL_STORE_SLUGS.has(storeSlug) ? "着希望日" : "発注日"
    } ${dateLabel}${TIME_SLOT_SUFFIX(order.desired_time_slot)})${shipToLine}\n` +
    (KG_ORDER_STORE_SLUGS.has(storeSlug)
      ? `S:${kgOf(order.s_boxes)}kg / M:${kgOf(order.m_boxes)}kg`
      : `混合:${order.mixed_boxes} / S:${order.s_boxes} / M:${order.m_boxes}`);

  const res = await fetch(target.webhook_url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: text }),
  });
  if (!res.ok) {
    console.error("Discord push failed", res.status, await res.text());
    return new Response("error", { status: 502, headers: CORS_HEADERS });
  }

  return new Response(JSON.stringify({ notified: true }), {
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
});

// 卸先の発注通知。内容はwholesale_ordersに保存済みの整形文字列(content)をそのまま使う。
async function notifyWholesale(
  supabase: ReturnType<typeof createClient>,
  target: { webhook_url: string; mention_role_id: string | null },
  storeSlug: string,
  date: string,
  // placed=新しい注文 / updated=修正 / cancelled=キャンセル(クライアントが削除する前に呼ぶ)。
  // クライアントからの申告だが、見出しを変えるだけで内容はDBの値を読み直すので、偽装されても困ることはない。
  action: "placed" | "updated" | "cancelled" = "placed",
  // 2026-12-14〜 1回の発注ごとに1件。orderIdがあればその注文、無ければ(古い画面から)その日の最新の注文。
  orderId: string | null = null,
) {
  let query = supabase
    .from("wholesale_orders")
    .select("store_name, content")
    .eq("store_slug", storeSlug)
    .eq("order_date", date);
  query = orderId ? query.eq("id", orderId) : query.order("updated_at", { ascending: false }).limit(1);
  const { data: rows, error } = await query;
  const order = (rows ?? [])[0] ?? null;
  if (error) {
    console.error(error);
    return new Response("error", { status: 500, headers: CORS_HEADERS });
  }
  if (!order || !order.content) {
    // すでに削除された後なら通知しない
    return new Response(JSON.stringify({ skipped: true }), {
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  // 卸先(wholesale_customers)なら「○○ 様(卸先)」、卸先以外で商品の発注欄を持つ店舗(本町店など)は店舗名のまま。
  const { data: customer } = await supabase
    .from("wholesale_customers")
    .select("slug")
    .eq("slug", storeSlug)
    .maybeSingle();
  const who = customer ? `**${order.store_name} 様**(卸先)` : `**${order.store_name}**`;
  const dateLabel = date.slice(5).replace("-", "/");
  const mention = target.mention_role_id ? `<@&${target.mention_role_id}> ` : "";
  // 同じ配送日のほかの注文の件数(まとめて送るので、件数を添える)。
  const { count } = await supabase
    .from("wholesale_orders")
    .select("id", { count: "exact", head: true })
    .eq("store_slug", storeSlug)
    .eq("order_date", date);
  // キャンセルも削除の前に呼ばれるので、どの場合もこの注文自身が1件に入っている。
  const others = Math.max(0, (count ?? 0) - 1);
  const dayNote =
    action === "cancelled"
      ? others > 0
        ? `\n(この日のほかの注文${others}件はそのままです)`
        : `\n(この日の注文はなくなりました)`
      : others > 0
      ? `\n(この日はほかにも注文が${others}件あります。まとめて発送してください)`
      : "";
  const head =
    action === "updated"
      ? `【修正】${who}の注文が修正されました(配送希望日 ${dateLabel}・修正後の内容)`
      : action === "cancelled"
      ? `【キャンセル】${who}の注文がキャンセルされました(配送希望日 ${dateLabel}・キャンセルした内容)`
      : `${who}から商品の発注が入りました(配送希望日 ${dateLabel})`;
  const text = `${mention}${head}\n${order.content}${dayNote}`;

  const res = await fetch(target.webhook_url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: text }),
  });
  if (!res.ok) {
    console.error("Discord push failed", res.status, await res.text());
    return new Response("error", { status: 502, headers: CORS_HEADERS });
  }
  return new Response(JSON.stringify({ notified: true }), {
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}
