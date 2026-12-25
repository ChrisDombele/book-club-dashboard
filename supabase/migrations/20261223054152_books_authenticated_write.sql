-- Signed-in users can add and edit books. Reading stays available.
grant insert, update on public.books to authenticated;

create policy "Authenticated users can add books"
on public.books
for insert
to authenticated
with check (true);

create policy "Authenticated users can update books"
on public.books
for update
to authenticated
using (true)
with check (true);
