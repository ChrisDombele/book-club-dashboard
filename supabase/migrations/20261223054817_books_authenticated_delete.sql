-- Signed-in users can delete books that were added by mistake.
grant delete on public.books to authenticated;

create policy "Authenticated users can delete books"
on public.books
for delete
to authenticated
using (true);
