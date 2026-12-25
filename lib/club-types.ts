export type Member = {
  id: number;
  first_name: string;
  last_name: string;
  join_date: string;
  status: string;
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

export type Attendance = {
  meeting_id: number;
  member_id: number;
  presence: string;
  read_book: boolean;
};

export type MemberStats = Member & {
  meetingsAttended: number;
  meetingsEligible: number;
  /** Null when the member has no eligible meetings yet. */
  readRate: number | null;
};

export function memberName(member: Pick<Member, "first_name" | "last_name">) {
  return `${member.first_name.trim()} ${member.last_name.trim()}`.trim();
}

export function memberInitials(member: Pick<Member, "first_name" | "last_name">) {
  return `${member.first_name.trim().charAt(0)}${member.last_name.trim().charAt(0)}`.toUpperCase();
}

export function formatClubDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function meetingBook(meeting: Meeting): Book | null {
  if (!meeting.books) return null;
  return Array.isArray(meeting.books) ? meeting.books[0] ?? null : meeting.books;
}

/**
 * Attendance rows that count toward stats. Leaves out excused members and
 * meetings held before the member joined.
 */
export function eligibleAttendance(
  members: Member[],
  meetings: Meeting[],
  attendance: Attendance[],
): Attendance[] {
  const joinDates = new Map(members.map((member) => [member.id, member.join_date]));
  const meetingDates = new Map(
    meetings.map((meeting) => [meeting.id, meeting.meeting_date]),
  );

  return attendance.filter((row) => {
    const joinDate = joinDates.get(row.member_id);
    const meetingDate = meetingDates.get(row.meeting_id);
    if (!joinDate || !meetingDate || row.presence === "Excused") return false;
    // Both are YYYY-MM-DD, so string order is date order.
    return meetingDate >= joinDate;
  });
}

export function presentRate(rows: Attendance[]): number | null {
  if (rows.length === 0) return null;
  const present = rows.filter((row) => row.presence === "Present").length;
  return Math.round((present / rows.length) * 100);
}

export function readBookRate(rows: Attendance[]): number | null {
  if (rows.length === 0) return null;
  const read = rows.filter((row) => row.read_book).length;
  return Math.round((read / rows.length) * 100);
}

export function formatRate(rate: number | null) {
  return rate === null ? "N/A" : `${rate}%`;
}

export function withMemberStats(
  members: Member[],
  meetings: Meeting[],
  attendance: Attendance[],
): MemberStats[] {
  const eligible = eligibleAttendance(members, meetings, attendance);

  return members.map((member) => {
    const rows = eligible.filter((row) => row.member_id === member.id);

    return {
      ...member,
      meetingsAttended: rows.filter((row) => row.presence === "Present").length,
      meetingsEligible: rows.length,
      readRate: readBookRate(rows),
    };
  });
}
