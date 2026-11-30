-- RSL(楽天スーパーロジスティクス)の倉庫へ送った荷物の記録。
-- 1回の発送(佐川の問い合わせ番号1つ)を1行にし、送った商品は items に [{jan, bags}] でまとめて持つ。
-- 商品名・1袋の玉の数は app.js の RSL_PRODUCTS(JANコードで引く)にある。
create table if not exists rsl_shipments (
  id uuid primary key default gen_random_uuid(),
  shipped_on date not null,
  items jsonb not null default '[]'::jsonb,
  tracking_no text not null default '',
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists rsl_shipments_shipped_on_idx on rsl_shipments (shipped_on desc);

alter table rsl_shipments enable row level security;

-- ほかの表と同じく、ログイン機能を持たず「URLを知っている人だけ」の運用なので anon キーから読み書きできるようにする。
create policy "rsl_shipments anon select" on rsl_shipments for select using (true);
create policy "rsl_shipments anon insert" on rsl_shipments for insert with check (true);
create policy "rsl_shipments anon update" on rsl_shipments for update using (true);
create policy "rsl_shipments anon delete" on rsl_shipments for delete using (true);
