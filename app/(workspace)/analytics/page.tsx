import { ClubError } from "@/components/club-error";
import { WorkspaceHeader } from "@/components/workspace/header";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getClubData } from "@/lib/club";
import {
  eligibleAttendance,
  formatClubDate,
  formatRate,
  meetingBook,
  memberName,
  presentRate,
  readBookRate,
  withMemberStats,
} from "@/lib/club-types";
import { BookOpen, CalendarCheck, Percent, Users } from "lucide-react";
import { Suspense } from "react";

async function AnalyticsContent() {
  const { error, members, meetings, attendance } = await getClubData();

  if (error) {
    return <ClubError message={error} />;
  }

  const eligible = eligibleAttendance(members, meetings, attendance);
  const activeMembers = members.filter((member) => member.status === "active").length;
  // Members with no eligible meetings go last.
  const memberStats = withMemberStats(members, meetings, attendance).sort(
    (a, b) => (b.readRate ?? -1) - (a.readRate ?? -1),
  );

  const meetingRates = meetings.map((meeting) => ({
    meeting,
    rate: presentRate(eligible.filter((row) => row.meeting_id === meeting.id)),
  }));

  const stats = [
    {
      label: "Average attendance",
      value: formatRate(presentRate(eligible)),
      icon: Percent,
    },
    {
      label: "Read the book",
      value: formatRate(readBookRate(eligible)),
      icon: BookOpen,
    },
    { label: "Meetings held", value: String(meetings.length), icon: CalendarCheck },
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
              Share of members who were present. Leaves out excused members and
              anyone who had not joined yet.
            </p>
            <div className="flex flex-col gap-4">
              {meetingRates.map(({ meeting, rate }) => (
                <div key={meeting.id} className="grid grid-cols-[1fr_auto] gap-3">
                  <div>
                    <p className="text-sm font-medium">
                      {meetingBook(meeting)?.title ?? "Meeting"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatClubDate(meeting.meeting_date)}
                    </p>
                    <Progress value={rate ?? 0} className="mt-2" />
                  </div>
                  <span className="self-center text-sm text-muted-foreground">
                    {formatRate(rate)}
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
              Share of meetings since joining where each member read the book.
              Leaves out excused meetings.
            </p>
            <div className="flex flex-col gap-4">
              {memberStats.map((member) => (
                <div key={member.id} className="grid grid-cols-[1fr_auto] gap-3">
                  <div>
                    <p className="text-sm font-medium">{memberName(member)}</p>
                    <Progress value={member.readRate ?? 0} className="mt-2" />
                  </div>
                  <span className="self-center text-sm text-muted-foreground">
                    {formatRate(member.readRate)}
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
