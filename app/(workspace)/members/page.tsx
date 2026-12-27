import { AdminOnly } from '@/components/admin-only';
import { ClubError } from '@/components/club-error';
import { MemberDialog } from '@/components/members/member-dialog';
import { MembersRoster } from '@/components/members/members-roster';
import { WorkspaceHeader } from '@/components/workspace/header';
import { getClubData, isAdmin } from '@/lib/club';
import {
  isActive,
  meetingRecords,
  memberStatus,
  summarize,
} from '@/lib/club-types';
import { BookOpen, Users } from 'lucide-react';
import { Suspense } from 'react';

async function MembersContent() {
  const [{ error, today, members, meetings, attendance }, canEdit] =
    await Promise.all([getClubData(), isAdmin()]);

  if (error) {
    return <ClubError message={error} />;
  }

  const roster = members.map((member) => ({
    ...member,
    status: memberStatus(member, today),
    stats: summarize(meetingRecords([member], meetings, attendance, today)),
  }));
  const activeMembers = members.filter((member) =>
    isActive(member, today),
  ).length;
  const meetingsHeld = meetings.filter(
    (meeting) => meeting.meeting_date <= today,
  ).length;

  return (
    <div className="flex flex-col gap-6">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-violet-700 via-purple-600 to-fuchsia-500 p-6 text-white shadow-sm">
        <p className="text-xs font-semibold tracking-[0.18em] text-white/70">
          CLUB AT A GLANCE
        </p>
        <div className="mt-3 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-3xl font-semibold">Readers Together Strong</h2>
            <p className="mt-2 text-sm text-white/80">
              A little more connection, one chapter at a time.
            </p>
            <div className="mt-4 flex gap-4 text-sm text-white/85">
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4" />
                {activeMembers} active members
              </span>
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                {meetingsHeld} meetings
              </span>
            </div>
          </div>
        </div>
      </section>
      <MembersRoster members={roster} canEdit={canEdit} />
    </div>
  );
}

export default function MembersPage() {
  return (
    <>
      <WorkspaceHeader section="Members" />
      <main className="flex flex-1 flex-col gap-6 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Members</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              See who is in the club and how everyone is taking part.
            </p>
          </div>
          <AdminOnly>
            <MemberDialog />
          </AdminOnly>
        </div>
        <Suspense
          fallback={
            <p className="text-sm text-muted-foreground">Loading members...</p>
          }
        >
          <MembersContent />
        </Suspense>
      </main>
    </>
  );
}
