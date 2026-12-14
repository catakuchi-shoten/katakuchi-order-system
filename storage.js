// ここに Supabase の Project URL と anon key を貼り付けてください。
// (Supabase ダッシュボード > Project Settings > API で確認できます。anon key は
// 公開されても問題ない設計です。アクセス制御はURLを知っている人だけに限定する運用で行っています。)
const SUPABASE_URL = 'https://girjyniirktwuvwyomgr.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_QbuOkW4pRzuWcOqB0Nm4_g_jr5I2U01';

let sb = null;
try {
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} catch (e) {
  console.error('Supabase client init failed', e);
}

function assertClient() {
  if (!sb) throw new Error('Supabase未設定です。storage.js の SUPABASE_URL / SUPABASE_ANON_KEY を設定してください。');
}

// ---- ピザ受注 ----

async function fetchPizzaOrder(storeSlug, date) {
  assertClient();
  const { data, error } = await sb
    .from('pizza_orders')
    .select('*')
    .eq('store_slug', storeSlug)
    .eq('order_date', date)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function savePizzaOrder({ storeSlug, storeName, date, content }) {
  assertClient();
  const { error } = await sb.from('pizza_orders').upsert(
    {
      store_slug: storeSlug,
      store_name: storeName,
      order_date: date,
      content,
      confirmed_at: null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'store_slug,order_date' }
  );
  if (error) throw error;
}

async function confirmPizzaOrder(storeSlug, date) {
  assertClient();
  const { data, error } = await sb
    .from('pizza_orders')
    .update({ confirmed_at: new Date().toISOString() })
    .eq('store_slug', storeSlug)
    .eq('order_date', date)
    .select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('更新できませんでした(権限設定が反映されていない可能性があります)');
}

async function unconfirmPizzaOrder(storeSlug, date) {
  assertClient();
  const { data, error } = await sb
    .from('pizza_orders')
    .update({ confirmed_at: null })
    .eq('store_slug', storeSlug)
    .eq('order_date', date)
    .select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('更新できませんでした(権限設定が反映されていない可能性があります)');
}

async function deletePizzaOrder(storeSlug, date) {
  assertClient();
  const { data, error } = await sb.from('pizza_orders').delete().eq('store_slug', storeSlug).eq('order_date', date).select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('削除できませんでした(権限設定が反映されていない可能性があります)');
}

async function fetchPizzaOrdersByStore(storeSlug, limit) {
  assertClient();
  const { data, error } = await sb
    .from('pizza_orders')
    .select('*')
    .eq('store_slug', storeSlug)
    .order('order_date', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

async function fetchPizzaOrdersRange(from, to) {
  assertClient();
  const { data, error } = await sb
    .from('pizza_orders')
    .select('*')
    .gte('order_date', from)
    .lte('order_date', to)
    .order('order_date', { ascending: false });
  if (error) throw error;
  return data || [];
}

// ---- 牡蠣受注 ----

async function fetchOysterOrder(storeSlug, date) {
  assertClient();
  const { data, error } = await sb
    .from('oyster_orders')
    .select('*')
    .eq('store_slug', storeSlug)
    .eq('order_date', date)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function saveOysterOrder({ storeSlug, storeName, date, mixedBoxes, sBoxes, mBoxes, noOrder, desiredTimeSlot, shipTo }) {
  assertClient();
  const { error } = await sb.from('oyster_orders').upsert(
    {
      store_slug: storeSlug,
      store_name: storeName,
      order_date: date,
      mixed_boxes: mixedBoxes,
      s_boxes: sBoxes,
      m_boxes: mBoxes,
      no_order: !!noOrder,
      desired_time_slot: desiredTimeSlot || null,
      ship_to: shipTo || null,
      confirmed_at: null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'store_slug,order_date' }
  );
  if (error) throw error;
}

async function confirmOysterOrder(storeSlug, date) {
  assertClient();
  const { data, error } = await sb
    .from('oyster_orders')
    .update({ confirmed_at: new Date().toISOString() })
    .eq('store_slug', storeSlug)
    .eq('order_date', date)
    .select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('更新できませんでした(権限設定が反映されていない可能性があります)');
}

async function unconfirmOysterOrder(storeSlug, date) {
  assertClient();
  const { data, error } = await sb
    .from('oyster_orders')
    .update({ confirmed_at: null })
    .eq('store_slug', storeSlug)
    .eq('order_date', date)
    .select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('更新できませんでした(権限設定が反映されていない可能性があります)');
}

async function deleteOysterOrder(storeSlug, date) {
  assertClient();
  const { data, error } = await sb.from('oyster_orders').delete().eq('store_slug', storeSlug).eq('order_date', date).select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('削除できませんでした(権限設定が反映されていない可能性があります)');
}

async function fetchOysterOrdersByStore(storeSlug, limit) {
  assertClient();
  const { data, error } = await sb
    .from('oyster_orders')
    .select('*')
    .eq('store_slug', storeSlug)
    .order('order_date', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

async function fetchOysterOrdersRange(from, to) {
  assertClient();
  const { data, error } = await sb
    .from('oyster_orders')
    .select('*')
    .gte('order_date', from)
    .lte('order_date', to)
    .order('order_date', { ascending: false });
  if (error) throw error;
  return data || [];
}

// ---- 卸先受注 ----
// 冷凍牡蠣の数量(mixedBoxes/sBoxes/mBoxes)は牡蠣在庫に連動させるため、同じ店舗・日付で
// oyster_ordersにも書き込む(冷凍牡蠣が0ならoyster_orders側の行は消す)。syncOyster=falseの店舗
// (卸先以外で商品の発注欄を持つ店舗)は、自分の牡蠣の発注欄があるのでoyster_ordersには触らない。

async function fetchWholesaleOrder(storeSlug, date) {
  assertClient();
  const { data, error } = await sb
    .from('wholesale_orders')
    .select('*')
    .eq('store_slug', storeSlug)
    .eq('order_date', date)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function saveWholesaleOrder({ storeSlug, storeName, date, items, content, note, desiredTimeSlot, shipTo, mixedBoxes, sBoxes, mBoxes, syncOyster = true }) {
  assertClient();
  const { error } = await sb.from('wholesale_orders').upsert(
    {
      store_slug: storeSlug,
      store_name: storeName,
      order_date: date,
      items,
      content,
      note: note || '',
      desired_time_slot: desiredTimeSlot || null,
      ship_to: shipTo || null,
      confirmed_at: null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'store_slug,order_date' }
  );
  if (error) throw error;
  if (!syncOyster) return;
  if (mixedBoxes + sBoxes + mBoxes > 0) {
    await saveOysterOrder({ storeSlug, storeName, date, mixedBoxes, sBoxes, mBoxes, noOrder: false, desiredTimeSlot, shipTo });
  } else {
    const { error: delError } = await sb.from('oyster_orders').delete().eq('store_slug', storeSlug).eq('order_date', date);
    if (delError) throw delError;
  }
}

async function setWholesaleConfirmed(storeSlug, date, confirmed) {
  assertClient();
  const { data, error } = await sb
    .from('wholesale_orders')
    .update({ confirmed_at: confirmed ? new Date().toISOString() : null })
    .eq('store_slug', storeSlug)
    .eq('order_date', date)
    .select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('更新できませんでした(権限設定が反映されていない可能性があります)');
}

const confirmWholesaleOrder = (storeSlug, date) => setWholesaleConfirmed(storeSlug, date, true);
const unconfirmWholesaleOrder = (storeSlug, date) => setWholesaleConfirmed(storeSlug, date, false);

async function deleteWholesaleOrder(storeSlug, date, syncOyster = true) {
  assertClient();
  const { data, error } = await sb.from('wholesale_orders').delete().eq('store_slug', storeSlug).eq('order_date', date).select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('削除できませんでした(権限設定が反映されていない可能性があります)');
  if (!syncOyster) return;
  const { error: delError } = await sb.from('oyster_orders').delete().eq('store_slug', storeSlug).eq('order_date', date);
  if (delError) throw delError;
}

async function fetchWholesaleOrdersByStore(storeSlug, limit) {
  assertClient();
  const { data, error } = await sb
    .from('wholesale_orders')
    .select('*')
    .eq('store_slug', storeSlug)
    .order('order_date', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

async function fetchWholesaleOrdersRange(from, to) {
  assertClient();
  const { data, error } = await sb
    .from('wholesale_orders')
    .select('*')
    .gte('order_date', from)
    .lte('order_date', to)
    .order('order_date', { ascending: false });
  if (error) throw error;
  return data || [];
}

// ---- 卸先受注: 1回の発注ごとに1件(2026-12-14〜) ----
// 同じ取引先・同じ配送日に何回でも発注できる(Amazonの注文履歴のように1件ずつ残し、履歴から修正・キャンセルする)。
// 発送は同じ日の分をまとめて送るので、集計画面・納品書・牡蠣在庫(oyster_orders)は「取引先×配送日」で合計する
// (合計はapp.jsのmergeWholesaleRows・wsSyncOysterForDay)。上の store_slug+order_date で読む・確認済みにする関数は
// 「その日の全部の注文」が対象になる。

function wholesaleOrderFields({ storeSlug, storeName, date, items, content, note, desiredTimeSlot, shipTo }) {
  return {
    store_slug: storeSlug,
    store_name: storeName,
    order_date: date,
    items,
    content,
    note: note || '',
    desired_time_slot: desiredTimeSlot || null,
    ship_to: shipTo || null,
    confirmed_at: null,
    updated_at: new Date().toISOString(),
  };
}

async function insertWholesaleOrder(values) {
  assertClient();
  const { data, error } = await sb
    .from('wholesale_orders')
    .insert({ ...wholesaleOrderFields(values), created_at: new Date().toISOString() })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// 修正すると「確認済み」は外れる(カタクチ商店が見直す合図)。
async function updateWholesaleOrderById(id, values) {
  assertClient();
  const { data, error } = await sb.from('wholesale_orders').update(wholesaleOrderFields(values)).eq('id', id).select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('修正できませんでした(注文が見つかりません)');
  return data[0];
}

async function fetchWholesaleOrderById(id) {
  assertClient();
  const { data, error } = await sb.from('wholesale_orders').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

async function deleteWholesaleOrderById(id) {
  assertClient();
  const { data, error } = await sb.from('wholesale_orders').delete().eq('id', id).select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('キャンセルできませんでした(注文が見つかりません)');
  return data[0];
}

async function fetchWholesaleOrdersOfDay(storeSlug, date) {
  assertClient();
  const { data, error } = await sb
    .from('wholesale_orders')
    .select('*')
    .eq('store_slug', storeSlug)
    .eq('order_date', date)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

// 注文履歴(注文した日時の新しい順)。
async function fetchWholesaleHistoryByStore(storeSlug, limit) {
  assertClient();
  const { data, error } = await sb
    .from('wholesale_orders')
    .select('*')
    .eq('store_slug', storeSlug)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

// 卸先の注文1件についてDiscordへ通知する。action: 'placed'(新しい注文)|'updated'(修正)|'cancelled'(キャンセル)。
// キャンセルは、Edge Functionが中身を読めるよう、削除する前に呼んで待つ。
async function notifyWholesaleOrder({ storeSlug, date, orderId, action }) {
  try {
    await fetch(`${SUPABASE_URL}/functions/v1/notify-order-placed`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ storeSlug, date, category: 'wholesale', orderId, action }),
    });
  } catch (e) {
    console.error('notifyWholesaleOrder failed', e);
  }
}

// ---- 卸先(取引先) ----

async function fetchWholesaleCustomers() {
  assertClient();
  const { data, error } = await sb.from('wholesale_customers').select('*').order('sort_order').order('created_at');
  if (error) throw error;
  return data || [];
}

async function insertWholesaleCustomer(row) {
  assertClient();
  const { error } = await sb.from('wholesale_customers').insert(row);
  if (error) throw error;
}

async function updateWholesaleCustomer(slug, fields) {
  assertClient();
  const { data, error } = await sb
    .from('wholesale_customers')
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq('slug', slug)
    .select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('更新できませんでした(権限設定が反映されていない可能性があります)');
}

// ---- 卸の商品マスタ ----

async function fetchWholesaleProducts() {
  assertClient();
  const { data, error } = await sb.from('wholesale_products').select('*').order('sort_order').order('code');
  if (error) throw error;
  return data || [];
}

async function insertWholesaleProduct(row) {
  assertClient();
  const { error } = await sb.from('wholesale_products').insert({ ...row, updated_at: new Date().toISOString() });
  if (error) throw error;
}

async function updateWholesaleProduct(code, fields) {
  assertClient();
  const { data, error } = await sb
    .from('wholesale_products')
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq('code', code)
    .select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('更新できませんでした(権限設定が反映されていない可能性があります)');
}

async function deleteWholesaleProduct(code) {
  assertClient();
  const { data, error } = await sb.from('wholesale_products').delete().eq('code', code).select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('削除できませんでした(権限設定が反映されていない可能性があります)');
}

// ---- 牡蠣在庫(入庫) ----

// 入庫の一覧。手で記録した入庫(kaki_stock_in)に、カタクチ(工場)の牡蠣発注を
// 「配達日に仕入れ先カタクチへ入庫した」ものとして自動で足して返す(工場の冷凍庫で凍らせるため)。
// 自動の行は auto_from_order: true で、画面からは削除できない(直すときは工場の発注を直す)。
async function fetchStockInAll() {
  assertClient();
  const [manualRes, factoryRes] = await Promise.all([
    sb.from('kaki_stock_in').select('*').order('in_date', { ascending: false }),
    sb.from('oyster_orders').select('*').eq('store_slug', FACTORY_STORE_SLUG),
  ]);
  if (manualRes.error) throw manualRes.error;
  if (factoryRes.error) throw factoryRes.error;
  const autoRows = (factoryRes.data || [])
    .filter((r) => !r.no_order)
    .filter((r) => (Number(r.mixed_boxes) || 0) + (Number(r.s_boxes) || 0) + (Number(r.m_boxes) || 0) > 0)
    .map((r) => ({
      id: `auto-${r.id}`,
      in_date: r.order_date,
      mixed_boxes: Number(r.mixed_boxes) || 0,
      s_boxes: Number(r.s_boxes) || 0,
      m_boxes: Number(r.m_boxes) || 0,
      note: FACTORY_STOCK_SUPPLIER,
      registered_by: '工場の発注から自動',
      auto_from_order: true,
    }));
  return [...(manualRes.data || []), ...autoRows].sort((a, b) => (a.in_date < b.in_date ? 1 : a.in_date > b.in_date ? -1 : 0));
}

// 牡蠣在庫管理で使う発注一覧。カタクチ(工場)の発注は冷凍庫からの出庫ではなく入庫として
// 数える(fetchStockInAll)ので、ここでは除く。受注集計(牡蠣受注店など)はfetchOysterOrdersRangeをそのまま使う。
async function fetchStockOysterOrdersRange(from, to) {
  const rows = await fetchOysterOrdersRange(from, to);
  return rows.filter((r) => r.store_slug !== FACTORY_STORE_SLUG);
}

async function saveStockIn({ inDate, mixedBoxes, sBoxes, mBoxes, note, registeredBy }) {
  assertClient();
  const { error } = await sb.from('kaki_stock_in').insert({
    in_date: inDate,
    mixed_boxes: mixedBoxes,
    s_boxes: sBoxes,
    m_boxes: mBoxes,
    note: note || '',
    registered_by: registeredBy || null,
  });
  if (error) throw error;
}

async function deleteStockIn(id) {
  assertClient();
  const { data, error } = await sb.from('kaki_stock_in').delete().eq('id', id).select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('削除できませんでした(権限設定が反映されていない可能性があります)');
}

// ---- RSL(楽天の倉庫)への出荷記録 ----

async function fetchRslShipments() {
  assertClient();
  const { data, error } = await sb
    .from('rsl_shipments')
    .select('*')
    .order('shipped_on', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

async function saveRslShipment({ id, shippedOn, items, trackingNo, note }) {
  assertClient();
  const row = { shipped_on: shippedOn, items, tracking_no: trackingNo || '', note: note || '' };
  if (id) {
    const { data, error } = await sb
      .from('rsl_shipments')
      .update({ ...row, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select();
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('更新できませんでした(すでに削除されている可能性があります)');
    return;
  }
  const { error } = await sb.from('rsl_shipments').insert(row);
  if (error) throw error;
}

async function deleteRslShipment(id) {
  assertClient();
  const { data, error } = await sb.from('rsl_shipments').delete().eq('id', id).select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('削除できませんでした(権限設定が反映されていない可能性があります)');
}

// ---- 牡蠣の冷凍・生の振り分け(受注ごと・サイズごと) ----

async function fetchOysterAllocationsRange(from, to) {
  assertClient();
  const { data, error } = await sb
    .from('oyster_allocations')
    .select('*')
    .gte('order_date', from)
    .lte('order_date', to);
  if (error) throw error;
  return data || [];
}

// 冷凍の振り分けがすべて0なら行を消す(=すべて生)。
async function saveOysterAllocation({ storeSlug, orderDate, takutoS, takutoM, katakuchiS, katakuchiM }) {
  assertClient();
  const vals = [takutoS, takutoM, katakuchiS, katakuchiM].map((v) => Number(v) || 0);
  if (vals.every((v) => v === 0)) {
    const { error } = await sb.from('oyster_allocations').delete().eq('store_slug', storeSlug).eq('order_date', orderDate);
    if (error) throw error;
    return;
  }
  const { error } = await sb.from('oyster_allocations').upsert(
    {
      store_slug: storeSlug,
      order_date: orderDate,
      takuto_s: vals[0],
      takuto_m: vals[1],
      katakuchi_s: vals[2],
      katakuchi_m: vals[3],
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'store_slug,order_date' }
  );
  if (error) throw error;
}

// ---- 牡蠣在庫(自社使用による出庫) ----

async function fetchStockOutInternalAll() {
  assertClient();
  const { data, error } = await sb.from('kaki_stock_out_internal').select('*').order('out_date', { ascending: false });
  if (error) throw error;
  return data || [];
}

async function saveStockOutInternal({ outDate, mixedBoxes, sBoxes, mBoxes, supplier, purpose, note, registeredBy }) {
  assertClient();
  const { error } = await sb.from('kaki_stock_out_internal').insert({
    out_date: outDate,
    mixed_boxes: mixedBoxes,
    s_boxes: sBoxes,
    m_boxes: mBoxes,
    supplier: supplier || '',
    purpose: purpose || 'self',
    note: note || '',
    registered_by: registeredBy || null,
  });
  if (error) throw error;
}

async function updateStockOutInternal(id, { outDate, mixedBoxes, sBoxes, mBoxes, supplier, purpose, note, registeredBy }) {
  assertClient();
  const { data, error } = await sb
    .from('kaki_stock_out_internal')
    .update({
      out_date: outDate,
      mixed_boxes: mixedBoxes,
      s_boxes: sBoxes,
      m_boxes: mBoxes,
      supplier: supplier || '',
      purpose: purpose || 'self',
      note: note || '',
      registered_by: registeredBy || null,
    })
    .eq('id', id)
    .select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('更新できませんでした(権限設定が反映されていない可能性があります)');
}

async function deleteStockOutInternal(id) {
  assertClient();
  const { data, error } = await sb.from('kaki_stock_out_internal').delete().eq('id', id).select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('削除できませんでした(権限設定が反映されていない可能性があります)');
}

// ---- 牡蠣在庫の変更履歴(監査ログ) ----
// kaki_stock_in / kaki_stock_out_internal / oyster_orders への変更をDBトリガーが自動記録したもの。
// 指定した日付範囲(changed_atの日付)で絞り込んで取得する。

// ---- 発注確定時のDiscord通知(ちょい飲みたかはしの牡蠣発注と、卸先の発注) ----
// Edge Function側で通知先未登録なら何もしないので、対象外の店舗から呼んでも安全。
// 発注自体は成功させたいので、通知の失敗は握りつぶす(呼び出し元でawaitしなくてもよい)。
// isUpdate: 同じ日の発注がすでにあって、それを上書きした(=変更)ときにtrue。通知に「【変更】」を付けるためだけに使う。
async function notifyOrderPlaced({ storeSlug, date, category = 'oyster', isUpdate = false }) {
  try {
    await fetch(`${SUPABASE_URL}/functions/v1/notify-order-placed`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ storeSlug, date, category, isUpdate: !!isUpdate }),
    });
  } catch (e) {
    console.error('notifyOrderPlaced failed', e);
  }
}

async function fetchStockAuditLog({ from, to }) {
  assertClient();
  const { data, error } = await sb
    .from('kaki_stock_audit_log')
    .select('*')
    .gte('changed_at', `${from}T00:00:00+09:00`)
    .lt('changed_at', `${to}T23:59:59.999+09:00`)
    .order('changed_at', { ascending: false });
  if (error) throw error;
  return data || [];
}
