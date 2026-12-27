-- Track each time someone joins and leaves, so meetings held while they were
-- away never count against them. One row per stay.
-- members.join_date and members.status stay for now, because the deployed site
-- still reads them. A later migration removes them.

create table public.membership_periods (
  id bigint generated always as identity primary key,
  member_id bigint not null
    references public.members (id) on update cascade on delete cascade,
  start_date date not null,
  -- Null means they are still a member.
  end_date date,
  constraint membership_periods_dates_in_order
    check (end_date is null or end_date >= start_date),
  -- One member's stays cannot overlap, which also allows only one open stay.
  -- The member id is written as a range so this needs no extension.
  constraint membership_periods_no_overlap exclude using gist (
    int8range(member_id, member_id, '[]') with &&,
    daterange(start_date, end_date, '[]') with &&
  )
);

create index membership_periods_member_id_idx
on public.membership_periods (member_id);

-- Any signed-in user can read. Only admins can write, the same as the other
-- club tables.
alter table public.membership_periods enable row level security;

revoke all on public.membership_periods from anon, authenticated;
grant select, insert, update, delete on public.membership_periods to authenticated;

create policy "Authenticated users can read membership periods"
on public.membership_periods
for select
to authenticated
using (true);

create policy "Admins can add membership periods"
on public.membership_periods
for insert
to authenticated
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can update membership periods"
on public.membership_periods
for update
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can delete membership periods"
on public.membership_periods
for delete
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Copy every member in as one stay. Inactive members get an approximate leave
-- date: the day after the last meeting they attended, or their join date if
-- they never attended one.
insert into public.membership_periods (member_id, start_date, end_date)
select
  members.id,
  members.join_date,
  case
    when members.status <> 'active' then coalesce(
      max(meetings.meeting_date) filter (
        where attendance.presence = 'Present'
          and meetings.meeting_date >= members.join_date
      ) + 1,
      members.join_date
    )
  end
from public.members
left join public.attendance on attendance.member_id = members.id
left join public.meetings on meetings.id = attendance.meeting_id
group by members.id;

-- Adds a member and their first stay together, so neither is saved without the
-- other. Runs as the caller, so the admin-only policies still apply.
create function public.add_member(
  p_first_name text,
  p_last_name text,
  p_start_date date
)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  new_id bigint;
begin
  insert into public.members (first_name, last_name, join_date, status)
  values (p_first_name, p_last_name, p_start_date, 'active')
  returning id into new_id;

  insert into public.membership_periods (member_id, start_date)
  values (new_id, p_start_date);

  return new_id;
end;
$$;

revoke execute on function public.add_member(text, text, date) from public, anon;
grant execute on function public.add_member(text, text, date) to authenticated;
