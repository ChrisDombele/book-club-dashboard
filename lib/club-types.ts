/** One stretch of membership. A null end date means they are still active. */
export type MembershipPeriod = {
  id: number;
  start_date: string;
  end_date: string | null;
};

export type Member = {
  id: number;
  first_name: string;
  last_name: string;
  /** Oldest first. */
  membership_periods: MembershipPeriod[];
};

export type Book = {
  id: number;
  title: string;
  author: string;
};

export type Meeting = {
  id: number;
  meeting_date: string;
  book_id: number;
  books: Book | Book[] | null;
};

export const presenceOptions = ['Not recorded', 'Present', 'Absent', 'Excused'];

export type Attendance = {
  meeting_id: number;
  member_id: number;
  presence: string;
  read_book: boolean;
};

export type MeetingOutcome =
  | 'Attended'
  | 'Absent'
  | 'Excused'
  | 'Not recorded'
  | 'Missed while inactive'
  | 'Guest';

/** What one meeting meant for one member. */
export type MeetingRecord = {
  member: Member;
  meeting: Meeting;
  outcome: MeetingOutcome;
  readBook: boolean;
};

export function memberName(member: Pick<Member, 'first_name' | 'last_name'>) {
  return `${member.first_name.trim()} ${member.last_name.trim()}`.trim();
}

export function memberInitials(
  member: Pick<Member, 'first_name' | 'last_name'>,
) {
  return `${member.first_name.trim().charAt(0)}${member.last_name.trim().charAt(0)}`.toUpperCase();
}

export function formatClubDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function meetingBook(meeting: Meeting): Book | null {
  if (!meeting.books) return null;
  return Array.isArray(meeting.books)
    ? (meeting.books[0] ?? null)
    : meeting.books;
}

// Dates are YYYY-MM-DD, so string order is date order.
export function periodCovers(period: MembershipPeriod, date: string) {
  return (
    date >= period.start_date && (!period.end_date || date <= period.end_date)
  );
}

export function isMemberOn(member: Member, date: string) {
  return member.membership_periods.some((period) => periodCovers(period, date));
}

/** A meeting on someone's last day still counts, but they show as inactive that day. */
function activePeriod(member: Member, today: string) {
  return member.membership_periods.find(
    (period) =>
      period.start_date <= today &&
      (!period.end_date || period.end_date > today),
  );
}

export function isActive(member: Member, today: string) {
  return activePeriod(member, today) !== undefined;
}

/** The date their latest stay ended, or null if they're active or haven't started yet. */
export function inactiveDate(member: Member, today: string) {
  if (isActive(member, today)) return null;
  const end = member.membership_periods.at(-1)?.end_date;
  return end && end <= today ? end : null;
}

export function memberStatus(member: Member, today: string) {
  if (isActive(member, today)) return 'Active';
  const latest = member.membership_periods.at(-1);
  if (!latest) return 'No join date';
  const ended = inactiveDate(member, today);
  return ended
    ? `Inactive ${formatClubDate(ended)}`
    : `Joins ${formatClubDate(latest.start_date)}`;
}

function meetingOutcome(
  member: Member,
  meetingDate: string,
  presence: string | undefined,
): MeetingOutcome | null {
  if (isMemberOn(member, meetingDate)) {
    if (presence === 'Present') return 'Attended';
    if (presence === 'Absent' || presence === 'Excused') return presence;
    return 'Not recorded';
  }
  if (presence === 'Present') return 'Guest';

  // Counts every meeting since they went inactive, whether or not they came back. Meetings
  // before someone first joined are not theirs to miss.
  const joinedBefore = member.membership_periods.some(
    (period) => period.start_date < meetingDate,
  );
  return joinedBefore ? 'Missed while inactive' : null;
}

/**
 * Every past meeting that applies to each member. All attendance stats come
 * from these records, so the counting rules live in one place.
 */
export function meetingRecords(
  members: Member[],
  meetings: Meeting[],
  attendance: Attendance[],
  today: string,
): MeetingRecord[] {
  const rows = new Map(
    attendance.map((row) => [`${row.meeting_id}:${row.member_id}`, row]),
  );
  const held = meetings.filter((meeting) => meeting.meeting_date <= today);

  return members.flatMap((member) =>
    held.flatMap((meeting) => {
      const row = rows.get(`${meeting.id}:${member.id}`);
      const outcome = meetingOutcome(
        member,
        meeting.meeting_date,
        row?.presence,
      );
      return outcome
        ? [{ member, meeting, outcome, readBook: row?.read_book ?? false }]
        : [];
    }),
  );
}

/**
 * The absences since a member last attended. Starts over when they become active
 * again, and skips excused and unrecorded meetings.
 */
export function missedInARow(
  member: Member,
  records: MeetingRecord[],
  today: string,
) {
  const period = activePeriod(member, today);
  if (!period) return [];
  const counted = records
    .filter(
      (record) =>
        record.meeting.meeting_date >= period.start_date &&
        (record.outcome === 'Attended' || record.outcome === 'Absent'),
    )
    .sort((a, b) =>
      b.meeting.meeting_date.localeCompare(a.meeting.meeting_date),
    );
  const lastAttended = counted.findIndex(
    (record) => record.outcome === 'Attended',
  );
  return lastAttended === -1 ? counted : counted.slice(0, lastAttended);
}

function percent(part: number, whole: number) {
  return whole === 0 ? null : Math.round((part / whole) * 100);
}

export function summarize(records: MeetingRecord[]) {
  const count = (outcome: MeetingOutcome) =>
    records.filter((record) => record.outcome === outcome).length;

  const attended = count('Attended');
  const absent = count('Absent');
  const excused = count('Excused');
  const away = count('Missed while inactive');
  // Chances to attend: meetings held during a stay, minus excused ones and ones
  // nobody has filled in yet.
  const chances = attended + absent;
  const read = records.filter(
    (record) =>
      record.readBook &&
      (record.outcome === 'Attended' || record.outcome === 'Absent'),
  ).length;
  const missed = absent + excused + away;
  const sinceJoining = attended + missed;

  return {
    attended,
    absent,
    excused,
    away,
    /** Every meeting they did not come to since first joining, for any reason. */
    missed,
    notRecorded: count('Not recorded'),
    guests: count('Guest'),
    chances,
    read,
    sinceJoining,
    /** Rates are null when there is nothing to measure yet. */
    attendanceRate: percent(attended, chances),
    readRate: percent(read, chances),
    sinceJoiningRate: percent(attended, sinceJoining),
  };
}

export type Summary = ReturnType<typeof summarize>;

export function formatRate(rate: number | null) {
  return rate === null ? 'N/A' : `${rate}%`;
}
