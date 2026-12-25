import { AttendanceBoard } from "@/components/attendance/attendance-board";
import { NewMeetingDialog } from "@/components/attendance/new-meeting-dialog";
import { ClubError } from "@/components/club-error";
import { WorkspaceHeader } from "@/components/workspace/header";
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Attendance by meeting</h1>
          <p className="mt-1 text-sm text-muted-foreground">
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
    <>
      <WorkspaceHeader section="Attendance" />
      <main className="flex flex-1 flex-col gap-6 p-6">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading attendance...</p>}>
          <AttendanceContent searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
