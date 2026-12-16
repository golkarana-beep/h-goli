create table admins (user_id uuid primary key references auth.users on delete cascade);
alter table admins enable row level security;

create function is_admin() returns boolean language sql security definer set search_path = public
as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;

create table videos (
  id bigint generated always as identity primary key,
  title text not null, description text not null, url text not null,
  thumbnail text, category text not null, created_at timestamptz not null default now());

create table prompts (
  id bigint generated always as identity primary key,
  title text not null, body text not null, category text not null,
  created_at timestamptz not null default now());

create table comments (
  id bigint generated always as identity primary key,
  video_id bigint not null references videos on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 50),
  body text not null check (char_length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now());

alter table videos enable row level security;
alter table prompts enable row level security;
alter table comments enable row level security;

create policy "read" on videos for select using (true);
create policy "admin" on videos for all using (is_admin()) with check (is_admin());
-- برای خصوصی شدن پرامپت‌ها خط بعد را اجرا نکنید
create policy "read" on prompts for select using (true);
create policy "admin" on prompts for all using (is_admin()) with check (is_admin());
create policy "read" on comments for select using (true);
create policy "add" on comments for insert with check (true);
create policy "admin delete" on comments for delete using (is_admin());

grant select on videos, prompts, comments to anon, authenticated;
grant insert on comments to anon, authenticated;
grant insert, update, delete on videos, prompts to authenticated;
grant delete on comments to authenticated;
