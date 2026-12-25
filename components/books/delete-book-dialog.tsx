"use client";

import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { deleteBook } from "@/lib/club-actions";
import type { Book } from "@/lib/club-types";

export function DeleteBookDialog({ book }: { book: Book }) {
  return (
    <ConfirmDeleteDialog
      id={book.id}
      action={deleteBook}
      confirmLabel="Delete book"
      description={
        <>
          This will permanently delete{" "}
          <span className="font-medium text-foreground">{book.title}</span> by{" "}
          {book.author}. This cannot be undone.
        </>
      }
    />
  );
}
