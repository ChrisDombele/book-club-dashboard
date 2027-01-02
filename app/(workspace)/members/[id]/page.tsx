import { ClubError } from "@/components/club-error";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import {
  EditStayDialog,
  MarkAsInactiveDialog,
  MarkAsActiveDialog,
} from "@/components/members/stay-dialogs";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getClubData, isAdmin } from "@/lib/club";
import { deletePeriod } from "@/lib/club-actions";
import {
  formatClubDate,
  formatRate,
  isActive,
  meetingBook,
  meetingRecords,
  memberName,
  memberStatus,
  missedInARow,
  periodCovers,
  summarize,
} from "@/lib/club-types";
import Link from "next/link";
import { Suspense } from "react";

async function MemberContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [{ error, today, members, meetings, attendance }, canEdit] =
    await Promise.all([getClubData(), isAdmin()]);

  if (error) {
    return <ClubError message={error} />;
  }

  const member = members.find((item) => String(item.id) === id);
  if (!member) {
    return (
      <p className="text-sm text-muted-foreground">This member was not found.</p>
    );
  }

  const records = meetingRecords([member], meetings, attendance, today).sort(
    (a, b) => b.meeting.meeting_date.localeCompare(a.meeting.meeting_date),
  );
  const stats = summarize(records);
  const active = isActive(member, today);
  const missed = missedInARow(member, records, today);
  const periods = member.membership_periods;
  const hasOpenPeriod = periods.some((period) => !period.end_date);

  const cards = [
    {
      label: "Attended while active",
      value: formatRate(stats.attendanceRate),
      detail: stats.chances
        ? `${stats.attended} of ${stats.chances} meetings`
        : "No meetings yet",
    },
    {
      label: "Read the book",
      value: formatRate(stats.readRate),
      detail: stats.chances
        ? `${stats.read} of ${stats.chances} books`
        : "No meetings yet",
    },
    {
      label: "Of all meetings since first joining",
      value: formatRate(stats.sinceJoiningRate),
      detail: stats.sinceJoining
        ? `${stats.attended} of ${stats.sinceJoining}, including excused and inactive`
        : "No meetings yet",
    },
  ];

  const counts = [
    { label: "Attended", value: stats.attended },
    { label: "Total missed", value: stats.missed },
    { label: "Absent", value: stats.absent },
    { label: "Excused", value: stats.excused },
    { label: "Missed while inactive", value: stats.away },
    ...(stats.notRecorded
      ? [{ label: "Not recorded", value: stats.notRecorded }]
      : []),
    ...(stats.guests ? [{ label: "Came as a guest", value: stats.guests }] : []),
  ];

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-serif text-4xl leading-tight">{memberName(member)}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Badge variant={active ? "default" : "secondary"}>
              {memberStatus(member, today)}
            </Badge>
            {periods[0] ? (
              <span>First joined {formatClubDate(periods[0].start_date)}</span>
            ) : null}
          </div>
        </div>
        {canEdit && hasOpenPeriod ? (
          <MarkAsInactiveDialog memberId={member.id} today={today} />
        ) : null}
        {canEdit && !hasOpenPeriod && !active ? (
          <MarkAsActiveDialog memberId={member.id} today={today} />
        ) : null}
      </div>

      {missed.length >= 2 ? (
        <p className="border-t border-[hsl(var(--rule))] pt-4 text-sm">
          Missed the last {missed.length} meetings
          {missed.every((record) => record.readBook)
            ? ", but read every book."
            : "."}
          {canEdit && hasOpenPeriod
            ? " Consider marking them as inactive."
            : null}
        </p>
      ) : null}

      <dl className="grid gap-8 md:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label}>
            <dt className="text-sm text-muted-foreground">{card.label}</dt>
            <dd className="mt-1 font-serif text-3xl tabular">{card.value}</dd>
            <p className="mt-1 text-sm text-muted-foreground">{card.detail}</p>
          </div>
        ))}
      </dl>

      <dl className="grid grid-cols-2 gap-6 border-t border-border pt-6 md:flex md:flex-wrap md:gap-10">
        {counts.map((item) => (
          <div key={item.label} className="flex flex-col-reverse">
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="font-serif text-2xl tabular">{item.value}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="font-serif text-2xl">Membership</h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          Each time they were active in the club.
        </p>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Active from</TableHead>
              <TableHead>Inactive date</TableHead>
              <TableHead>Attended</TableHead>
              {canEdit ? (
                <TableHead className="text-right">Actions</TableHead>
              ) : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {periods.map((period) => {
              const stay = summarize(
                records.filter((record) =>
                  periodCovers(period, record.meeting.meeting_date),
                ),
              );
              return (
                <TableRow key={period.id}>
                  <TableCell>{formatClubDate(period.start_date)}</TableCell>
                  <TableCell>
                    {period.end_date ? formatClubDate(period.end_date) : "Still active"}
                  </TableCell>
                  <TableCell>
                    {stay.chances
                      ? `${stay.attended} of ${stay.chances}`
                      : "No meetings"}
                  </TableCell>
                  {canEdit ? (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <EditStayDialog period={period} />
                        {periods.length > 1 ? (
                          <ConfirmDeleteDialog
                            id={period.id}
                            action={deletePeriod}
                            confirmLabel="Delete dates"
                            description="This removes these membership dates, which changes their stats. Attendance records are kept."
                          />
                        ) : null}
                      </div>
                    </TableCell>
                  ) : null}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </section>

      <section>
        <h2 className="mb-4 font-serif text-2xl">Meetings</h2>
        {records.length === 0 ? (
          <p className="text-sm text-muted-foreground">No meetings yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Book</TableHead>
                <TableHead>Attendance</TableHead>
                <TableHead>Read the book</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((record) => (
                <TableRow
                  key={record.meeting.id}
                  className={
                    record.outcome === "Attended" || record.outcome === "Absent"
                      ? undefined
                      : "text-muted-foreground"
                  }
                >
                  <TableCell>{formatClubDate(record.meeting.meeting_date)}</TableCell>
                  <TableCell className="font-serif">
                    {meetingBook(record.meeting)?.title ?? "Meeting"}
                  </TableCell>
                  <TableCell>{record.outcome}</TableCell>
                  <TableCell>{record.readBook ? "Yes" : "No"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </>
  );
}

export default function MemberPage({ params }: PageProps<"/members/[id]">) {
  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-8 md:px-10 md:py-10">
      <Link
        href="/members"
        className="self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        All members
      </Link>
      <Suspense
        fallback={<p className="text-sm text-muted-foreground">Loading member...</p>}
      >
        <MemberContent params={params} />
      </Suspense>
    </main>
  );
}
