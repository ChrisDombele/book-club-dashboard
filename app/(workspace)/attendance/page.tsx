import { AttendanceBoard } from "@/components/attendance/attendance-board";
import { NewMeetingDialog } from "@/components/attendance/new-meeting-dialog";
import { ClubError } from "@/components/club-error";
import { getClubData, isAdmin } from "@/lib/club";
import { Suspense } from "react";

async function AttendanceContent({
  searchParams,
}: {
  searchParams: Promise<{ meeting?: string }>;
}) {
  const params = await searchParams;
  const meetingId = params.meeting ? Number(params.meeting) : null;
  const [{ error, members, books, meetings, attendance }, canEdit] =
    await Promise.all([getClubData(), isAdmin()]);

  if (error) {
    return <ClubError message={error} />;
  }

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-4xl leading-tight">Attendance</h1>
          <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
            {canEdit
              ? "Record who joined the discussion and who finished the book."
              : "See who joined the discussion and who finished the book."}
          </p>
        </div>
        {canEdit ? <NewMeetingDialog books={books} /> : null}
      </div>
      <AttendanceBoard
        members={members}
        meetings={meetings}
        attendance={attendance}
        selectedMeetingId={meetingId}
        canEdit={canEdit}
      />
    </>
  );
}

export default function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ meeting?: string }>;
}) {
  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-8 md:px-10 md:py-10">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading attendance...</p>}>
        <AttendanceContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
