"use client";

import { saveBook } from "@/lib/club-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Book } from "@/lib/club-types";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";

export function BookDialog({ book }: { book?: Book }) {
  const [open, setOpen] = useState(false);
  const editing = Boolean(book);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {editing ? (
          <Button variant="ghost" size="sm" className="text-primary">
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
        ) : (
          <Button className="rounded-full px-4">
            <Plus className="h-4 w-4" />
            Add book
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? "Edit book" : "Add book"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Update the title or author for this club book."
              : "Add a book the club can schedule for a meeting."}
          </DialogDescription>
        </DialogHeader>
        <form
          action={async (formData) => {
            await saveBook(formData);
            setOpen(false);
          }}
          className="grid gap-4"
        >
          {book ? <input type="hidden" name="id" value={book.id} /> : null}
          <div className="grid gap-2">
            <Label htmlFor={`title_${book?.id ?? "new"}`}>Title</Label>
            <Input
              id={`title_${book?.id ?? "new"}`}
              name="title"
              defaultValue={book?.title}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`author_${book?.id ?? "new"}`}>Author</Label>
            <Input
              id={`author_${book?.id ?? "new"}`}
              name="author"
              defaultValue={book?.author}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? "Save changes" : "Add book"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
