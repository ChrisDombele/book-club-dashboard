-- Signed-in club managers can read and update workspace tables.
grant select, insert, update on public.members to authenticated;
grant select, insert, update on public.meetings to authenticated;
grant select, insert, update on public.attendance to authenticated;
grant select on public.books to authenticated;

create policy "Authenticated users can read members"
on public.members
for select
to authenticated
using (true);

create policy "Authenticated users can add members"
on public.members
for insert
to authenticated
with check (true);

create policy "Authenticated users can update members"
on public.members
for update
to authenticated
using (true)
with check (true);

create policy "Authenticated users can read meetings"
on public.meetings
for select
to authenticated
using (true);

create policy "Authenticated users can add meetings"
on public.meetings
for insert
to authenticated
with check (true);

create policy "Authenticated users can update meetings"
on public.meetings
for update
to authenticated
using (true)
with check (true);

create policy "Authenticated users can read attendance"
on public.attendance
for select
to authenticated
using (true);

create policy "Authenticated users can add attendance"
on public.attendance
for insert
to authenticated
with check (true);

create policy "Authenticated users can update attendance"
on public.attendance
for update
to authenticated
using (true)
with check (true);
