import { ClubError } from "@/components/club-error";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import {
  EditStayDialog,
  MarkAsLeftDialog,
  RejoinDialog,
} from "@/components/members/stay-dialogs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { WorkspaceHeader } from "@/components/workspace/header";
import { getClubData, isAdmin } from "@/lib/club";
import { deletePeriod } from "@/lib/club-actions";
import {
  formatClubDate,
  formatRate,
  isActive,
  meetingBook,
  meetingRecords,
  memberInitials,
  memberName,
  memberStatus,
  periodCovers,
  summarize,
  type MeetingRecord,
} from "@/lib/club-types";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

/** How many of the most recent countable meetings they missed in a row. */
function missedInARow(newestFirst: MeetingRecord[]) {
  const counted = newestFirst.filter(
    (record) => record.outcome === "Attended" || record.outcome === "Absent",
  );
  const lastAttended = counted.findIndex((record) => record.outcome === "Attended");
  return counted.slice(0, lastAttended === -1 ? undefined : lastAttended);
}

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
  const missed = active ? missedInARow(records) : [];
  const periods = member.membership_periods;
  const hasOpenPeriod = periods.some((period) => !period.end_date);

  const cards = [
    {
      label: "Attended while a member",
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
        ? `${stats.attended} of ${stats.sinceJoining}, including excused and away`
        : "No meetings yet",
    },
  ];

  const counts = [
    { label: "Attended", value: stats.attended },
    { label: "Total missed", value: stats.missed },
    { label: "Absent", value: stats.absent },
    { label: "Excused", value: stats.excused },
    { label: "Missed while away", value: stats.away },
    // These two are not part of the usual picture, so only show them if used.
    ...(stats.notRecorded
      ? [{ label: "Not recorded", value: stats.notRecorded }]
      : []),
    ...(stats.guests ? [{ label: "Came as a guest", value: stats.guests }] : []),
  ];

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-accent text-accent-foreground">
              {memberInitials(member)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-semibold">{memberName(member)}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Badge variant={active ? "default" : "secondary"}>
                {memberStatus(member, today)}
              </Badge>
              {periods[0] ? (
                <span>First joined {formatClubDate(periods[0].start_date)}</span>
              ) : null}
            </div>
          </div>
        </div>
        {canEdit && hasOpenPeriod ? (
          <MarkAsLeftDialog memberId={member.id} today={today} />
        ) : null}
        {canEdit && !hasOpenPeriod && !active ? (
          <RejoinDialog memberId={member.id} today={today} />
        ) : null}
      </div>

      {missed.length >= 2 ? (
        <p className="rounded-xl border bg-accent px-4 py-3 text-sm text-accent-foreground">
          Missed the last {missed.length} meetings
          {missed.every((record) => record.readBook)
            ? ", but read every book."
            : "."}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.label} className="rounded-2xl shadow-sm">
            <CardContent className="p-5">
              <p className="text-3xl font-semibold">{card.value}</p>
              <p className="text-sm font-medium">{card.label}</p>
              <p className="text-sm text-muted-foreground">{card.detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-2xl shadow-sm">
        <CardContent className="p-5">
          <dl className="grid grid-cols-2 gap-4 md:flex md:flex-wrap md:gap-10">
            {counts.map((item) => (
              <div key={item.label} className="flex flex-col-reverse">
                <dt className="text-sm text-muted-foreground">{item.label}</dt>
                <dd className="text-xl font-semibold">{item.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Membership</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Each time they were in the club.
        </p>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Joined</TableHead>
              <TableHead>Left</TableHead>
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
                    {period.end_date ? formatClubDate(period.end_date) : "Still a member"}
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

      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Meetings</h2>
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
                  <TableCell>{meetingBook(record.meeting)?.title ?? "Meeting"}</TableCell>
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
    <>
      <WorkspaceHeader section="Members" />
      <main className="flex flex-1 flex-col gap-6 p-6">
        <Link
          href="/members"
          className="inline-flex items-center gap-2 self-start text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          All members
        </Link>
        <Suspense
          fallback={<p className="text-sm text-muted-foreground">Loading member...</p>}
        >
          <MemberContent params={params} />
        </Suspense>
      </main>
    </>
  );
}
