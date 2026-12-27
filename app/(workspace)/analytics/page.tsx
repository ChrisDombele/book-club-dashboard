import { ClubError } from "@/components/club-error";
import { WorkspaceHeader } from "@/components/workspace/header";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getClubData } from "@/lib/club";
import {
  formatClubDate,
  formatRate,
  isActive,
  meetingBook,
  meetingRecords,
  memberName,
  summarize,
} from "@/lib/club-types";
import { BookOpen, CalendarCheck, Percent, Users } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

async function AnalyticsContent() {
  const { error, today, members, meetings, attendance } = await getClubData();

  if (error) {
    return <ClubError message={error} />;
  }

  const records = meetingRecords(members, meetings, attendance, today);
  const club = summarize(records);
  const activeMembers = members.filter((member) => isActive(member, today)).length;
  // Members with no meetings to count go last.
  const memberStats = members
    .map((member) => ({
      member,
      stats: summarize(records.filter((record) => record.member === member)),
    }))
    .sort((a, b) => (b.stats.readRate ?? -1) - (a.stats.readRate ?? -1));

  const meetingStats = meetings
    .filter((meeting) => meeting.meeting_date <= today)
    .map((meeting) => ({
      meeting,
      stats: summarize(records.filter((record) => record.meeting === meeting)),
    }));

  const stats = [
    {
      label: "Average attendance",
      value: formatRate(club.attendanceRate),
      icon: Percent,
    },
    {
      label: "Read the book",
      value: formatRate(club.readRate),
      icon: BookOpen,
    },
    {
      label: "Meetings held",
      value: String(meetingStats.length),
      icon: CalendarCheck,
    },
    { label: "Active members", value: String(activeMembers), icon: Users },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="rounded-2xl shadow-sm">
              <CardContent className="flex items-start gap-4 p-5">
                <div className="rounded-xl bg-accent p-2 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-3xl font-semibold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="p-5">
            <h2 className="font-semibold">Attendance rate by meeting</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Share of members who came. Leaves out anyone excused and anyone who
              was not a member on that date.
            </p>
            <div className="flex flex-col gap-4">
              {meetingStats.map(({ meeting, stats }) => (
                <div key={meeting.id} className="grid grid-cols-[1fr_auto] gap-3">
                  <div>
                    <p className="text-sm font-medium">
                      {meetingBook(meeting)?.title ?? "Meeting"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatClubDate(meeting.meeting_date)} ·{" "}
                      {stats.chances
                        ? `${stats.attended} of ${stats.chances} members`
                        : "Not recorded yet"}
                      {stats.guests
                        ? ` · +${stats.guests} ${stats.guests === 1 ? "guest" : "guests"}`
                        : ""}
                    </p>
                    <Progress value={stats.attendanceRate ?? 0} className="mt-2" />
                  </div>
                  <span className="self-center text-sm text-muted-foreground">
                    {formatRate(stats.attendanceRate)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="p-5">
            <h2 className="font-semibold">Read-the-book rate by member</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Share of meetings while a member where each person read the book.
              Leaves out excused meetings.
            </p>
            <div className="flex flex-col gap-4">
              {memberStats.map(({ member, stats }) => (
                <div key={member.id} className="grid grid-cols-[1fr_auto] gap-3">
                  <div>
                    <Link
                      href={`/members/${member.id}`}
                      className="text-sm font-medium underline-offset-4 hover:underline"
                    >
                      {memberName(member)}
                    </Link>
                    <Progress value={stats.readRate ?? 0} className="mt-2" />
                  </div>
                  <span className="self-center text-sm text-muted-foreground">
                    {formatRate(stats.readRate)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <>
      <WorkspaceHeader section="Analytics" />
      <main className="flex flex-1 flex-col gap-6 p-6">
        <div>
          <h1 className="text-3xl font-semibold">Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            See how your club is showing up and reading together.
          </p>
        </div>
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading analytics...</p>}>
          <AnalyticsContent />
        </Suspense>
      </main>
    </>
  );
}
