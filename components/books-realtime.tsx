"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

type Book = {
  id: number;
  title: string;
  author: string;
};

export function BooksRealtime({ initialBooks }: { initialBooks: Book[] }) {
  const [books, setBooks] = useState(initialBooks);
  const [status, setStatus] = useState("Connecting to live updates...");

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("books-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "books" },
        async () => {
          const { data, error } = await supabase
            .from("books")
            .select("id, title, author")
            .order("id")
            .limit(8);

          if (!error && data) {
            setBooks(data);
          }
        },
      )
      .subscribe((subscribeStatus) => {
        if (subscribeStatus === "SUBSCRIBED") {
          setStatus("Listening for live book changes.");
        } else if (subscribeStatus === "CHANNEL_ERROR") {
          setStatus("Live updates could not connect.");
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  if (books.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm">No books were returned.</p>
        <p className="text-sm text-muted-foreground">{status}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {books.map((book) => (
          <li key={book.id} className="rounded-md border p-3">
            <p className="font-medium">{book.title}</p>
            <p className="text-sm text-muted-foreground">{book.author}</p>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">{status}</p>
    </div>
  );
}
