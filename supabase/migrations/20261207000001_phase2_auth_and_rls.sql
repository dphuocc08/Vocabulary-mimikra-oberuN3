-- =============================================================================
-- Giai đoạn 2: Cấu trúc bảng tiến độ học viên, phân quyền Admin phía máy chủ
-- và chính sách Row Level Security (RLS) theo auth.uid()
-- =============================================================================

begin;

-- 1. Sequence tăng đơn điệu phục vụ đồng bộ delta (Giai đoạn 3)
create sequence if not exists public.sync_revision_seq
    as bigint
    start with 1
    increment by 1
    no minvalue
    no maxvalue
    cache 1;

grant usage, select on sequence public.sync_revision_seq to authenticated;

-- Hàm trigger tự động cập nhật updated_at và revision mỗi khi bản ghi thay đổi
create or replace function public.bump_row_revision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at := timezone('utc', now());
    new.revision := nextval('public.sync_revision_seq');
    return new;
end;
$$;

-- =============================================================================
-- 2. Bảng vai trò quản trị (CHỈ cấp từ phía máy chủ / service_role / SQL Editor)
-- =============================================================================
create table if not exists public.user_roles (
    user_id uuid primary key references auth.users(id) on delete cascade,
    role text not null check (role in ('admin')),
    granted_at timestamptz not null default timezone('utc', now()),
    granted_by text not null default 'server'
);

alter table public.user_roles enable row level security;
alter table public.user_roles force row level security;

revoke all on table public.user_roles from public, anon, authenticated;
grant select on table public.user_roles to authenticated;

drop policy if exists user_roles_select_own on public.user_roles;
create policy user_roles_select_own
    on public.user_roles
    for select
    to authenticated
    using ((select auth.uid()) = user_id);

-- Không tạo policy INSERT / UPDATE / DELETE cho authenticated hoặc anon:
-- Mọi thao tác tự nâng quyền từ trình duyệt đều bị chặn ở cả tầng GRANT và RLS.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.user_roles
        where user_id = (select auth.uid())
          and role = 'admin'
    );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- =============================================================================
-- 3. Hồ sơ học viên & tùy chọn cá nhân (không chứa cột quyền quản trị)
-- =============================================================================
create table if not exists public.user_profiles (
    user_id uuid primary key references auth.users(id) on delete cascade,
    display_name text not null default '' check (char_length(display_name) <= 80),
    nickname text check (nickname is null or char_length(btrim(nickname)) between 2 and 32),
    leaderboard_opt_in boolean not null default false,
    leaderboard_opted_in_at timestamptz,
    daily_goal smallint not null default 20 check (daily_goal in (10, 20, 30, 50)),
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    revision bigint not null default nextval('public.sync_revision_seq')
);

alter table public.user_profiles enable row level security;
alter table public.user_profiles force row level security;

revoke all on table public.user_profiles from public, anon;
grant select, insert, update, delete on table public.user_profiles to authenticated;

drop trigger if exists trg_user_profiles_revision on public.user_profiles;
create trigger trg_user_profiles_revision
    before update on public.user_profiles
    for each row
    execute function public.bump_row_revision();

drop policy if exists user_profiles_select_own on public.user_profiles;
create policy user_profiles_select_own
    on public.user_profiles
    for select
    to authenticated
    using ((select auth.uid()) = user_id);

drop policy if exists user_profiles_insert_own on public.user_profiles;
create policy user_profiles_insert_own
    on public.user_profiles
    for insert
    to authenticated
    with check ((select auth.uid()) = user_id);

drop policy if exists user_profiles_update_own on public.user_profiles;
create policy user_profiles_update_own
    on public.user_profiles
    for update
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

drop policy if exists user_profiles_delete_own on public.user_profiles;
create policy user_profiles_delete_own
    on public.user_profiles
    for delete
    to authenticated
    using ((select auth.uid()) = user_id);

-- Tự động khởi tạo hồ sơ khi người dùng đăng nhập Google lần đầu
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    raw_name text;
begin
    raw_name := coalesce(
        new.raw_user_meta_data ->> 'full_name',
        new.raw_user_meta_data ->> 'name',
        split_part(coalesce(new.email, ''), '@', 1),
        ''
    );
    insert into public.user_profiles (user_id, display_name)
    values (new.id, left(btrim(raw_name), 80))
    on conflict (user_id) do nothing;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row
    execute function public.handle_new_auth_user();

-- =============================================================================
-- 4. Trạng thái từ vựng theo học viên (đã lưu, từ sai, đã thuộc, lịch ôn SRS)
-- =============================================================================
create table if not exists public.user_vocab_states (
    user_id uuid not null references auth.users(id) on delete cascade,
    vocab_id integer not null check (vocab_id > 0),
    is_saved boolean not null default false,
    is_wrong boolean not null default false,
    is_mastered boolean not null default false,
    review_stage smallint check (review_stage is null or (review_stage >= -1 and review_stage <= 4)),
    review_due_ms bigint check (review_due_ms is null or review_due_ms >= 0),
    updated_at timestamptz not null default timezone('utc', now()),
    revision bigint not null default nextval('public.sync_revision_seq'),
    primary key (user_id, vocab_id)
);

create index if not exists idx_user_vocab_states_user_rev
    on public.user_vocab_states (user_id, revision);

alter table public.user_vocab_states enable row level security;
alter table public.user_vocab_states force row level security;

revoke all on table public.user_vocab_states from public, anon;
grant select, insert, update, delete on table public.user_vocab_states to authenticated;

drop trigger if exists trg_user_vocab_states_revision on public.user_vocab_states;
create trigger trg_user_vocab_states_revision
    before update on public.user_vocab_states
    for each row
    execute function public.bump_row_revision();

drop policy if exists user_vocab_states_select_own on public.user_vocab_states;
create policy user_vocab_states_select_own
    on public.user_vocab_states
    for select
    to authenticated
    using ((select auth.uid()) = user_id);

drop policy if exists user_vocab_states_insert_own on public.user_vocab_states;
create policy user_vocab_states_insert_own
    on public.user_vocab_states
    for insert
    to authenticated
    with check ((select auth.uid()) = user_id);

drop policy if exists user_vocab_states_update_own on public.user_vocab_states;
create policy user_vocab_states_update_own
    on public.user_vocab_states
    for update
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

drop policy if exists user_vocab_states_delete_own on public.user_vocab_states;
create policy user_vocab_states_delete_own
    on public.user_vocab_states
    for delete
    to authenticated
    using ((select auth.uid()) = user_id);

-- =============================================================================
-- 5. Chặng bài học đã hoàn tất theo học viên
-- =============================================================================
create table if not exists public.user_completed_batches (
    user_id uuid not null references auth.users(id) on delete cascade,
    batch_key text not null check (char_length(btrim(batch_key)) between 1 and 160),
    best_pct smallint not null check (best_pct between 0 and 100),
    total integer not null default 0 check (total >= 0),
    last_played_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    revision bigint not null default nextval('public.sync_revision_seq'),
    primary key (user_id, batch_key)
);

create index if not exists idx_user_completed_batches_user_rev
    on public.user_completed_batches (user_id, revision);

alter table public.user_completed_batches enable row level security;
alter table public.user_completed_batches force row level security;

revoke all on table public.user_completed_batches from public, anon;
grant select, insert, update, delete on table public.user_completed_batches to authenticated;

drop trigger if exists trg_user_completed_batches_revision on public.user_completed_batches;
create trigger trg_user_completed_batches_revision
    before update on public.user_completed_batches
    for each row
    execute function public.bump_row_revision();

drop policy if exists user_completed_batches_select_own on public.user_completed_batches;
create policy user_completed_batches_select_own
    on public.user_completed_batches
    for select
    to authenticated
    using ((select auth.uid()) = user_id);

drop policy if exists user_completed_batches_insert_own on public.user_completed_batches;
create policy user_completed_batches_insert_own
    on public.user_completed_batches
    for insert
    to authenticated
    with check ((select auth.uid()) = user_id);

drop policy if exists user_completed_batches_update_own on public.user_completed_batches;
create policy user_completed_batches_update_own
    on public.user_completed_batches
    for update
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

drop policy if exists user_completed_batches_delete_own on public.user_completed_batches;
create policy user_completed_batches_delete_own
    on public.user_completed_batches
    for delete
    to authenticated
    using ((select auth.uid()) = user_id);

-- =============================================================================
-- 6. Ngày học và lượt học theo ngày địa phương (phục vụ tính streak)
-- =============================================================================
create table if not exists public.user_study_days (
    user_id uuid not null references auth.users(id) on delete cascade,
    local_day integer not null check (local_day >= 0 and local_day <= 100000),
    local_date date not null,
    tz_offset_minutes smallint not null default 0 check (tz_offset_minutes between -840 and 840),
    study_count integer not null default 1 check (study_count > 0),
    updated_at timestamptz not null default timezone('utc', now()),
    revision bigint not null default nextval('public.sync_revision_seq'),
    primary key (user_id, local_day),
    unique (user_id, local_date)
);

create index if not exists idx_user_study_days_user_rev
    on public.user_study_days (user_id, revision);

alter table public.user_study_days enable row level security;
alter table public.user_study_days force row level security;

revoke all on table public.user_study_days from public, anon;
grant select, insert, update, delete on table public.user_study_days to authenticated;

drop trigger if exists trg_user_study_days_revision on public.user_study_days;
create trigger trg_user_study_days_revision
    before update on public.user_study_days
    for each row
    execute function public.bump_row_revision();

drop policy if exists user_study_days_select_own on public.user_study_days;
create policy user_study_days_select_own
    on public.user_study_days
    for select
    to authenticated
    using ((select auth.uid()) = user_id);

drop policy if exists user_study_days_insert_own on public.user_study_days;
create policy user_study_days_insert_own
    on public.user_study_days
    for insert
    to authenticated
    with check ((select auth.uid()) = user_id);

drop policy if exists user_study_days_update_own on public.user_study_days;
create policy user_study_days_update_own
    on public.user_study_days
    for update
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

drop policy if exists user_study_days_delete_own on public.user_study_days;
create policy user_study_days_delete_own
    on public.user_study_days
    for delete
    to authenticated
    using ((select auth.uid()) = user_id);

-- =============================================================================
-- 7. Nhật ký mã sự kiện đồng bộ đã áp dụng (chống ghi trùng khi gửi lại)
-- =============================================================================
create table if not exists public.sync_applied_events (
    user_id uuid not null references auth.users(id) on delete cascade,
    event_id uuid not null,
    event_type text not null check (char_length(event_type) between 1 and 64),
    local_day integer not null default 0,
    local_date date not null default current_date,
    tz_offset_minutes smallint not null default 0,
    applied_at timestamptz not null default timezone('utc', now()),
    revision bigint not null default nextval('public.sync_revision_seq'),
    primary key (user_id, event_id)
);

alter table public.sync_applied_events enable row level security;
alter table public.sync_applied_events force row level security;

revoke all on table public.sync_applied_events from public, anon;
grant select, insert, update, delete on table public.sync_applied_events to authenticated;

drop policy if exists sync_applied_events_select_own on public.sync_applied_events;
create policy sync_applied_events_select_own
    on public.sync_applied_events
    for select
    to authenticated
    using ((select auth.uid()) = user_id);

drop policy if exists sync_applied_events_insert_own on public.sync_applied_events;
create policy sync_applied_events_insert_own
    on public.sync_applied_events
    for insert
    to authenticated
    with check ((select auth.uid()) = user_id);

drop policy if exists sync_applied_events_update_own on public.sync_applied_events;
create policy sync_applied_events_update_own
    on public.sync_applied_events
    for update
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

drop policy if exists sync_applied_events_delete_own on public.sync_applied_events;
create policy sync_applied_events_delete_own
    on public.sync_applied_events
    for delete
    to authenticated
    using ((select auth.uid()) = user_id);

commit;
