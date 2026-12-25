import { AdminOnly } from "@/components/admin-only";
import { BookDialog } from "@/components/books/book-dialog";
import { BooksTable } from "@/components/books/books-table";
import { ClubError } from "@/components/club-error";
import { WorkspaceHeader } from "@/components/workspace/header";
import { getClubData, isAdmin } from "@/lib/club";
import { Suspense } from "react";

async function BooksContent() {
  const [{ error, books }, canEdit] = await Promise.all([
    getClubData(),
    isAdmin(),
  ]);

  if (error) {
    return <ClubError message={error} />;
  }

  return <BooksTable books={books} canEdit={canEdit} />;
}

export default function BooksPage() {
  return (
    <>
      <WorkspaceHeader section="Books" />
      <main className="flex flex-1 flex-col gap-6 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Books</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse the club reading list.
            </p>
          </div>
          <AdminOnly>
            <BookDialog />
          </AdminOnly>
        </div>
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading books...</p>}>
          <BooksContent />
        </Suspense>
      </main>
    </>
  );
}
