"use client";

import { DeleteMemberDialog } from "@/components/members/delete-member-dialog";
import { MemberDialog } from "@/components/members/member-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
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
  formatRate,
  memberInitials,
  memberName,
  type MemberStats,
} from "@/lib/club-types";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";

export function MembersRoster({
  members,
  canEdit,
}: {
  members: MemberStats[];
  canEdit: boolean;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return members;
    return members.filter((member) =>
      memberName(member).toLowerCase().includes(needle),
    );
  }, [members, query]);

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Club roster</h2>
          <p className="text-sm text-muted-foreground">
            Member details, attendance, and reading progress.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search members..."
            className="pl-9"
          />
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Join date</TableHead>
            <TableHead>Meetings attended</TableHead>
            <TableHead>Read the book</TableHead>
            {canEdit ? (
              <TableHead className="text-right">Actions</TableHead>
            ) : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((member) => (
            <TableRow key={member.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-accent text-accent-foreground">
                      {memberInitials(member)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{memberName(member)}</span>
                </div>
              </TableCell>
              <TableCell>{formatClubDate(member.join_date)}</TableCell>
              <TableCell>
                {member.meetingsAttended} of {member.meetingsEligible}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Progress value={member.readRate ?? 0} className="w-24" />
                  <span className="w-10 text-sm text-muted-foreground">
                    {formatRate(member.readRate)}
                  </span>
                </div>
              </TableCell>
              {canEdit ? (
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <MemberDialog member={member} />
                    <DeleteMemberDialog member={member} />
                  </div>
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
