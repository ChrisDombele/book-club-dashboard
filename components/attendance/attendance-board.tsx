"use client";

import { updateAttendance } from "@/lib/club-actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatClubDate,
  meetingBook,
  memberInitials,
  memberName,
  type Attendance,
  type Meeting,
  type Member,
} from "@/lib/club-types";
import { BookOpen } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const presenceOptions = ["Present", "Absent", "Excused"];

export function AttendanceBoard({
  members,
  meetings,
  attendance,
  selectedMeetingId,
  canEdit,
}: {
  members: Member[];
  meetings: Meeting[];
  attendance: Attendance[];
  selectedMeetingId: number | null;
  canEdit: boolean;
}) {
  const router = useRouter();
  const selected =
    meetings.find((meeting) => meeting.id === selectedMeetingId) ?? meetings[0];
  const book = selected ? meetingBook(selected) : null;

  async function save(
    memberId: number,
    presence: string,
    readBook: boolean,
  ) {
    if (!selected) return;
    const formData = new FormData();
    formData.set("meeting_id", String(selected.id));
    formData.set("member_id", String(memberId));
    formData.set("presence", presence);
    formData.set("read_book", String(readBook));
    await updateAttendance(formData);
    router.refresh();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
      <section className="rounded-2xl border bg-card p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold">Club meetings</h2>
        <div className="flex flex-col gap-2">
          {meetings.map((meeting) => {
            const meetingTitle = meetingBook(meeting)?.title ?? "Untitled book";
            const active = selected?.id === meeting.id;
            return (
              <Link
                key={meeting.id}
                href={`/attendance?meeting=${meeting.id}`}
                className={`flex items-start gap-3 rounded-xl border px-3 py-3 text-left ${
                  active
                    ? "border-primary/30 bg-accent"
                    : "border-transparent hover:bg-muted"
                }`}
              >
                <BookOpen className="mt-0.5 h-4 w-4 text-primary" />
                <span>
                  <span className="block text-sm font-medium">{meetingTitle}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatClubDate(meeting.meeting_date)}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        {selected ? (
          <>
            <div className="mb-4">
              <h2 className="text-xl font-semibold">
                {book?.title ?? "Meeting"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {book?.author} · {formatClubDate(selected.meeting_date)}
              </p>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Presence</TableHead>
                  <TableHead>Read the book</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => {
                  const row = attendance.find(
                    (item) =>
                      item.meeting_id === selected.id &&
                      item.member_id === member.id,
                  );
                  const presence = row?.presence ?? "Absent";
                  const readBook = row?.read_book ?? false;

                  return (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback className="bg-accent text-accent-foreground">
                              {memberInitials(member)}
                            </AvatarFallback>
                          </Avatar>
                          {memberName(member)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {canEdit ? (
                          <Select
                            value={presence}
                            onValueChange={(value) =>
                              save(member.id, value, readBook)
                            }
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {presenceOptions.map((option) => (
                                <SelectItem key={option} value={option}>
                                  {option}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          presence
                        )}
                      </TableCell>
                      <TableCell>
                        {canEdit ? (
                          <Checkbox
                            checked={readBook}
                            onCheckedChange={(checked) =>
                              save(member.id, presence, checked === true)
                            }
                          />
                        ) : readBook ? (
                          "Yes"
                        ) : (
                          "No"
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            {canEdit
              ? "Create a meeting to start recording attendance."
              : "No meetings yet."}
          </p>
        )}
      </section>
    </div>
  );
}
