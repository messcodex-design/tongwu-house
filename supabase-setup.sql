-- 同屋 · 多人共享小屋建表脚本
-- 用法：Supabase 控制台 → 左侧 SQL Editor → New query → 粘贴执行

create table if not exists public.tongwu_houses (
  code text primary key,
  state jsonb not null,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tongwu_members (
  code text not null references public.tongwu_houses(code) on delete cascade,
  member_id text not null,
  nickname text not null,
  color text,
  joined_at timestamptz not null default now(),
  primary key (code, member_id)
);

-- 无账号模式：凭邀请码读写，所以给 anon 开放这两张表。
-- 邀请码就是进入凭证，别把 6 位码公开给不希望加入的人。
alter table public.tongwu_houses enable row level security;
alter table public.tongwu_members enable row level security;

drop policy if exists "tongwu_houses_all" on public.tongwu_houses;
create policy "tongwu_houses_all" on public.tongwu_houses
  for all to anon using (true) with check (true);

drop policy if exists "tongwu_members_all" on public.tongwu_members;
create policy "tongwu_members_all" on public.tongwu_members
  for all to anon using (true) with check (true);
