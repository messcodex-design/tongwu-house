-- 同屋 · 访问统计建表脚本
-- 用法：Supabase 控制台 → 左侧 SQL Editor → New query → 粘贴全部内容 → 点 Run

create table if not exists public.tongwu_visits (
  id bigint generated always as identity primary key,
  visitor_id text not null,
  country text,
  city text,
  region text,
  referrer text,
  source text,
  page text,
  ua text,
  created_at timestamptz not null default now()
);

create index if not exists tongwu_visits_created_idx
  on public.tongwu_visits (created_at desc);

alter table public.tongwu_visits enable row level security;

-- 埋点：任何人打开页面都可以写入一条访问记录
drop policy if exists "tongwu_visits_insert" on public.tongwu_visits;
create policy "tongwu_visits_insert" on public.tongwu_visits
  for insert to anon with check (true);

-- 看板：读取访问记录（anon public key 本就公开，访问数据非敏感）
drop policy if exists "tongwu_visits_read" on public.tongwu_visits;
create policy "tongwu_visits_read" on public.tongwu_visits
  for select to anon using (true);

-- 清理：允许删除记录（方便清空测试数据/重置统计）
drop policy if exists "tongwu_visits_delete" on public.tongwu_visits;
create policy "tongwu_visits_delete" on public.tongwu_visits
  for delete to anon using (true);
