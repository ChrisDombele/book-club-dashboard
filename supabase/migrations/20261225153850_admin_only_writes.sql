-- Only admins can add, edit, or delete club data. Any signed-in user can still
-- read it through the existing select policies.
-- Admins have "role": "admin" in app_metadata, which users cannot edit.

-- Books
drop policy "Authenticated users can add books" on public.books;
drop policy "Authenticated users can update books" on public.books;
drop policy "Authenticated users can delete books" on public.books;

create policy "Admins can add books"
on public.books
for insert
to authenticated
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can update books"
on public.books
for update
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can delete books"
on public.books
for delete
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Members
-- The attendance foreign key cascades, so deleting a member also deletes their
-- attendance rows.
grant delete on public.members to authenticated;

drop policy "Authenticated users can add members" on public.members;
drop policy "Authenticated users can update members" on public.members;

create policy "Admins can add members"
on public.members
for insert
to authenticated
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can update members"
on public.members
for update
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can delete members"
on public.members
for delete
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Meetings
drop policy "Authenticated users can add meetings" on public.meetings;
drop policy "Authenticated users can update meetings" on public.meetings;

create policy "Admins can add meetings"
on public.meetings
for insert
to authenticated
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can update meetings"
on public.meetings
for update
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Attendance
drop policy "Authenticated users can add attendance" on public.attendance;
drop policy "Authenticated users can update attendance" on public.attendance;

create policy "Admins can add attendance"
on public.attendance
for insert
to authenticated
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins can update attendance"
on public.attendance
for update
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
