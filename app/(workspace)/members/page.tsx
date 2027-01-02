import { AdminOnly } from '@/components/admin-only';
import { ClubError } from '@/components/club-error';
import { MemberDialog } from '@/components/members/member-dialog';
import { MembersRoster } from '@/components/members/members-roster';
import { getClubData, isAdmin } from '@/lib/club';
import {
  inactiveDate,
  isActive,
  meetingRecords,
  memberStatus,
  missedInARow,
  summarize,
} from '@/lib/club-types';
import { Suspense } from 'react';

async function MembersContent() {
  const [{ error, today, members, meetings, attendance }, canEdit] =
    await Promise.all([getClubData(), isAdmin()]);

  if (error) {
    return <ClubError message={error} />;
  }

  const roster = members.map((member) => {
    const records = meetingRecords([member], meetings, attendance, today);
    return {
      ...member,
      status: memberStatus(member, today),
      inactiveDate: inactiveDate(member, today),
      missedInARow: missedInARow(member, records, today).length,
      stats: summarize(records),
    };
  });
  const activeMembers = members.filter((member) =>
    isActive(member, today),
  ).length;
  const meetingsHeld = meetings.filter(
    (meeting) => meeting.meeting_date <= today,
  ).length;

  const inactiveMembers = members.filter(
    (member) => !isActive(member, today),
  ).length;

  return (
    <div className="flex flex-col gap-8">
      <p className="text-sm text-muted-foreground">
        {[
          `${activeMembers} active ${activeMembers === 1 ? 'member' : 'members'}`,
          `${inactiveMembers} inactive ${inactiveMembers === 1 ? 'member' : 'members'}`,
          `${meetingsHeld} ${meetingsHeld === 1 ? 'meeting' : 'meetings'} held`,
        ].join(', ')}
      </p>
      <MembersRoster members={roster} canEdit={canEdit} />
    </div>
  );
}

export default function MembersPage() {
  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-8 md:px-10 md:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-4xl leading-tight">Members</h1>
          <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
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
  );
}
