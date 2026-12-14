-- 2026-12-14 卸先・本町店の「商品の発注」を、1回の発注ごとに1件にする(Amazonの注文履歴のように)。
-- 同じ取引先・同じ配送日に何回でも発注でき、注文履歴から1件ずつ修正・キャンセルする。
-- 発送は同じ日の分をまとめて送る(集計画面・納品書・牡蠣在庫oyster_ordersは、アプリ側で取引先×配送日に合計する)。
--
-- 反映の順番(古い画面が動いている間に壊さないため):
--   ① 下の「①」だけ実行(created_at を足す。古い画面にも影響なし)
--   ② 新しい app.js / storage.js / index.html を公開し、Edge Function notify-order-placed を更新
--   ③ 下の「③」を実行(同じ日に2件目を入れられるよう、取引先×配送日の一意制約を外す)
--   ※ ③のあとは、古い画面(キャッシュ)の「上書き保存(upsert)」はエラーになる=再読み込みで新しい画面になる。

-- ① 注文した日時。既存の注文は最後に更新した日時を入れておく。
alter table wholesale_orders add column if not exists created_at timestamptz;
update wholesale_orders set created_at = updated_at where created_at is null;
alter table wholesale_orders alter column created_at set default now();
alter table wholesale_orders alter column created_at set not null;
create index if not exists wholesale_orders_store_created_idx on wholesale_orders (store_slug, created_at desc);
create index if not exists wholesale_orders_store_date_idx on wholesale_orders (store_slug, order_date);

-- ③ 取引先×配送日の一意制約を外す(制約名は create table の unique から自動で付いた名前)。
alter table wholesale_orders drop constraint if exists wholesale_orders_store_slug_order_date_key;
