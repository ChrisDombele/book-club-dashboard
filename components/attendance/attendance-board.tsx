"use client";

import { updateAttendance } from "@/lib/club-actions";
import { Button } from "@/components/ui/button";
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
  isMemberOn,
  meetingBook,
  memberName,
  presenceOptions,
  type Attendance,
  type Meeting,
  type Member,
} from "@/lib/club-types";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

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
  const orderedMeetings = [...meetings].sort((a, b) =>
    b.meeting_date.localeCompare(a.meeting_date),
  );
  const selected =
    orderedMeetings.find((meeting) => meeting.id === selectedMeetingId) ??
    orderedMeetings[0];
  const book = selected ? meetingBook(selected) : null;
  const [showEveryone, setShowEveryone] = useState(false);

  const rows = selected
    ? members.map((member) => {
        const row = attendance.find(
          (item) =>
            item.meeting_id === selected.id && item.member_id === member.id,
        );
        return {
          member,
          presence: row?.presence ?? "Not recorded",
          readBook: row?.read_book ?? false,
          wasMember: isMemberOn(member, selected.meeting_date),
        };
      })
    : [];
  const shown = rows.filter(
    (row) => showEveryone || row.wasMember || row.presence === "Present",
  );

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
    <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <section className="order-2 lg:order-1">
        <h2 className="mb-3 font-serif text-xl">Meetings</h2>
        {meetings.length === 0 ? (
          <p className="text-sm text-muted-foreground">No meetings yet.</p>
        ) : (
          <div className="flex gap-4 overflow-x-auto lg:flex-col lg:gap-0">
            {orderedMeetings.map((meeting) => {
              const meetingTitle = meetingBook(meeting)?.title ?? "Untitled book";
              const active = selected?.id === meeting.id;
              return (
                <Link
                  key={meeting.id}
                  href={`/attendance?meeting=${meeting.id}`}
                  className={`min-w-[9.5rem] shrink-0 border-t border-border py-3 lg:min-w-0 ${
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className={`block text-sm ${active ? "font-bold" : ""}`}>
                    {meetingTitle}
                  </span>
                  <span className="text-xs">{formatClubDate(meeting.meeting_date)}</span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="order-1 lg:order-2">
        {selected ? (
          <>
            <div className="mb-5">
              <h2 className="font-serif text-2xl leading-snug">
                {book?.title ?? "Meeting"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {[book?.author, formatClubDate(selected.meeting_date)]
                  .filter(Boolean)
                  .join(", ")}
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
                {shown.map(({ member, presence, readBook, wasMember }) => {
                  return (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div>
                          {memberName(member)}
                          {wasMember ? null : (
                            <span className="block text-xs text-muted-foreground">
                              {presence === "Present"
                                ? "Guest"
                                : "Not a member then"}
                            </span>
                          )}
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
                            <SelectTrigger className="w-36">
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
            {canEdit && rows.some((row) => !row.wasMember) ? (
              <Button
                variant="ghost"
                size="sm"
                className="mt-3"
                onClick={() => setShowEveryone(!showEveryone)}
              >
                {showEveryone ? "Show members only" : "Add a guest"}
              </Button>
            ) : null}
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
