"use client";

import { BookDialog } from "@/components/books/book-dialog";
import { DeleteBookDialog } from "@/components/books/delete-book-dialog";
import { Input } from "@/components/ui/input";
import type { Book } from "@/lib/club-types";
import { useMemo, useState } from "react";

export function BooksTable({
  books,
  canEdit,
}: {
  books: Book[];
  canEdit: boolean;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return books;
    return books.filter(
      (book) =>
        book.title.toLowerCase().includes(needle) ||
        book.author.toLowerCase().includes(needle),
    );
  }, [books, query]);

  return (
    <section>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl">Club books</h2>
          <p className="mt-1 max-w-[60ch] text-sm text-muted-foreground">
            {canEdit
              ? "Add a new title, edit one already on the list, or delete a book added by mistake."
              : "Every title on the club reading list."}
          </p>
        </div>
        <div className="w-full sm:w-64">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search books"
            aria-label="Search books"
          />
        </div>
      </div>
      {filtered.length === 0 ? (
        <p className="border-t border-border py-6 text-sm text-muted-foreground">
          {books.length === 0
            ? "No books on the list yet."
            : "No books match that search."}
        </p>
      ) : (
        <ul>
          {filtered.map((book) => (
            <li
              key={book.id}
              className="flex flex-col gap-2 border-t border-border py-4 sm:flex-row sm:items-baseline sm:justify-between"
            >
              <div>
                <p className="font-serif text-xl leading-snug">{book.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{book.author}</p>
              </div>
              {canEdit ? (
                <div className="flex gap-1">
                  <BookDialog book={book} />
                  <DeleteBookDialog book={book} />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
