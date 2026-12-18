-- 2026-12-18 庄子さん「定例で送り状出すならここに送り状番号出るといいな／ヤマトか佐川にすぐ問い合わせられるように」
-- 卸の注文に送り状番号を持たせる。[{ "carrier": "sagawa" | "yamato", "no": "123456789012" }, ...]
-- 定例(wholesale-orders.py tracking)が送り状を出したあとに書き込む。発注画面の注文履歴に番号と追跡リンクを出す。
alter table wholesale_orders add column if not exists tracking jsonb not null default '[]'::jsonb;
