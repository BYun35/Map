-- 長者平安回報示範資料結構；目前網站不會寫入真實長者資料。
create extension if not exists pgcrypto;

create table if not exists public.seniors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  token text not null unique,
  avatar_color text not null default '#91a987',
  created_at timestamptz not null default now(),
  area text not null default '示範社區'
);

create table if not exists public.check_ins (
  id uuid primary key default gen_random_uuid(),
  senior_id uuid not null references public.seniors(id) on delete cascade,
  status text not null check (status in ('safe', 'need_help')),
  created_at timestamptz not null default now()
);

create index if not exists check_ins_senior_created_at_idx
  on public.check_ins (senior_id, created_at desc);

alter table public.seniors enable row level security;
alter table public.check_ins enable row level security;

-- 僅供課堂虛構資料的快速試作。這會公開姓名、短代碼和狀態，切勿匯入真實個資。
grant select on public.seniors to anon, authenticated;
grant select, insert on public.check_ins to anon, authenticated;
drop policy if exists "classroom demo can read seniors" on public.seniors;
create policy "classroom demo can read seniors" on public.seniors
  for select to anon, authenticated using (true);
drop policy if exists "classroom demo can read check_ins" on public.check_ins;
create policy "classroom demo can read check_ins" on public.check_ins
  for select to anon, authenticated using (true);
drop policy if exists "classroom demo can add check_ins" on public.check_ins;
create policy "classroom demo can add check_ins" on public.check_ins
  for insert to anon, authenticated with check (true);

-- 啟用資料表變更廣播，供 Supabase Realtime 即時通知使用。
do $$ begin
  alter publication supabase_realtime add table public.check_ins;
exception when duplicate_object then null;
end $$;

-- 下列五筆僅為虛構示範資料；電話號碼均遮蔽。
insert into public.seniors (name, phone, token, avatar_color, area) values
  ('陳阿月', '09xx-xxx-101', 'demo', '#91a987', '臺北市松山區莊敬里'),
  ('林添福', '09xx-xxx-202', 'lin', '#c49a72', '臺北市大安區古莊里'),
  ('黃秀英', '09xx-xxx-303', 'huang', '#ad8f9f', '臺北市文山區景行里'),
  ('張明德', '09xx-xxx-404', 'chang', '#839bad', '臺北市松山區莊敬里'),
  ('王美珠', '09xx-xxx-505', 'wang', '#b99a61', '臺北市大安區古莊里')
on conflict (token) do nothing;
