"use client";

import { DeleteMemberDialog } from "@/components/members/delete-member-dialog";
import { MemberDialog } from "@/components/members/member-dialog";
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
  memberName,
  type Member,
  type Summary,
} from "@/lib/club-types";
import Link from "next/link";
import { useMemo, useState } from "react";

type RosterMember = Member & { status: string; stats: Summary };

export function MembersRoster({
  members,
  canEdit,
}: {
  members: RosterMember[];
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
    <section>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl">Club roster</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Select a name to see their meetings and stats.
          </p>
        </div>
        <div className="w-full sm:w-64">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search members"
            aria-label="Search members"
          />
        </div>
      </div>
      {filtered.length === 0 ? (
        <p className="border-t border-border py-6 text-sm text-muted-foreground">
          {members.length === 0
            ? "No members on the roster yet."
            : "No members match that search."}
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>First joined</TableHead>
              <TableHead>Status</TableHead>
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
                  <Link
                    href={`/members/${member.id}`}
                    className="font-bold underline-offset-4 hover:underline"
                  >
                    {memberName(member)}
                  </Link>
                </TableCell>
                <TableCell>
                  {member.membership_periods[0]
                    ? formatClubDate(member.membership_periods[0].start_date)
                    : "Not set"}
                </TableCell>
                <TableCell>{member.status}</TableCell>
                <TableCell>
                  {member.stats.chances
                    ? `${member.stats.attended} of ${member.stats.chances}`
                    : "No meetings yet"}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Progress value={member.stats.readRate ?? 0} className="w-24" />
                    <span className="w-10 text-sm tabular text-muted-foreground">
                      {formatRate(member.stats.readRate)}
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
      )}
    </section>
  );
}
