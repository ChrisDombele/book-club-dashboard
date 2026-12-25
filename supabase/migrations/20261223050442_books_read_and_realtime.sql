-- Let signed-in users read books. Do not grant write access.
grant select on public.books to authenticated;

create policy "Authenticated users can read books"
on public.books
for select
to authenticated
using (true);

-- Send live insert/update/delete events for books.
alter publication supabase_realtime add table public.books;
