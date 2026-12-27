import { ClubError } from "@/components/club-error";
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
import Link from "next/link";
import { Suspense } from "react";

function RateBar({ value }: { value: number | null }) {
  return (
    <div className="mt-2 h-1 w-full bg-muted">
      <div
        className="h-1 bg-primary"
        style={{ width: `${value ?? 0}%` }}
      />
    </div>
  );
}

async function AnalyticsContent() {
  const { error, today, members, meetings, attendance } = await getClubData();

  if (error) {
    return <ClubError message={error} />;
  }

  const records = meetingRecords(members, meetings, attendance, today);
  const club = summarize(records);
  const activeMembers = members.filter((member) => isActive(member, today)).length;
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
    }))
    .reverse();

  return (
    <div className="flex flex-col gap-12">
      <p className="max-w-[70ch] text-sm text-muted-foreground">
        {[
          `${formatRate(club.attendanceRate)} average attendance`,
          `${formatRate(club.readRate)} read the book`,
          `${meetingStats.length} ${meetingStats.length === 1 ? "meeting" : "meetings"} held`,
          `${activeMembers} active ${activeMembers === 1 ? "member" : "members"}`,
        ].join(", ")}
      </p>

      <div className="grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="font-serif text-2xl">Attendance by meeting</h2>
          <p className="mt-1 max-w-[60ch] text-sm text-muted-foreground">
            Share of members who came. Leaves out anyone excused and anyone who
            was not a member on that date.
          </p>
          <div className="mt-6 flex flex-col">
            {meetingStats.length === 0 ? (
              <p className="text-sm text-muted-foreground">No meetings yet.</p>
            ) : (
              meetingStats.map(({ meeting, stats }) => (
                <div
                  key={meeting.id}
                  className="grid grid-cols-[1fr_auto] gap-4 border-t border-border py-4"
                >
                  <div>
                    <p className="font-serif text-lg leading-snug">
                      {meetingBook(meeting)?.title ?? "Meeting"}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {[
                        formatClubDate(meeting.meeting_date),
                        stats.chances
                          ? `${stats.attended} of ${stats.chances} members`
                          : "not recorded yet",
                        stats.guests
                          ? `plus ${stats.guests} ${stats.guests === 1 ? "guest" : "guests"}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <RateBar value={stats.attendanceRate} />
                  </div>
                  <span className="self-center text-sm tabular text-muted-foreground">
                    {formatRate(stats.attendanceRate)}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section>
          <h2 className="font-serif text-2xl">Read the book, by member</h2>
          <p className="mt-1 max-w-[60ch] text-sm text-muted-foreground">
            Share of meetings while a member where each person read the book.
            Leaves out excused meetings.
          </p>
          <div className="mt-6 flex flex-col">
            {memberStats.length === 0 ? (
              <p className="text-sm text-muted-foreground">No members yet.</p>
            ) : (
              memberStats.map(({ member, stats }) => (
                <div
                  key={member.id}
                  className="grid grid-cols-[1fr_auto] gap-4 border-t border-border py-4"
                >
                  <div>
                    <Link
                      href={`/members/${member.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {memberName(member)}
                    </Link>
                    <RateBar value={stats.readRate} />
                  </div>
                  <span className="self-center text-sm tabular text-muted-foreground">
                    {formatRate(stats.readRate)}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-8 md:px-10 md:py-10">
      <div>
        <h1 className="font-serif text-4xl leading-tight">Analytics</h1>
        <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
          See how your club is showing up and reading together.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading analytics...</p>}>
        <AnalyticsContent />
      </Suspense>
    </main>
  );
}
