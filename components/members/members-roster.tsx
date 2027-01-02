'use client';

import { DeleteMemberDialog } from '@/components/members/delete-member-dialog';
import { MemberDialog } from '@/components/members/member-dialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  formatClubDate,
  formatRate,
  memberName,
  type Member,
  type Summary,
} from '@/lib/club-types';
import { ListFilter } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

type RosterMember = Member & {
  status: string;
  inactiveDate: string | null;
  missedInARow: number;
  stats: Summary;
};

export function MembersRoster({
  members,
  canEdit,
}: {
  members: RosterMember[];
  canEdit: boolean;
}) {
  const [query, setQuery] = useState('');

  const [sort, setSort] = useState('none');
  const [status, setStatus] = useState('all');

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const joined = (m: RosterMember) =>
      m.membership_periods[0]?.start_date ?? '9999';
    // Members with no date sort last.
    const byDate = (a?: string | null, b?: string | null) =>
      (a ?? '9999').localeCompare(b ?? '9999');
    return members
      .filter((m) => memberName(m).toLowerCase().includes(needle))
      .filter((m) =>
        status === 'active'
          ? m.status === 'Active'
          : status === 'inactive'
            ? m.inactiveDate
            : true,
      )
      .sort((a, b) =>
        sort === 'name'
          ? memberName(a).localeCompare(memberName(b))
          : sort === 'join'
            ? byDate(joined(a), joined(b))
            : sort === 'inactive'
              ? byDate(a.inactiveDate, b.inactiveDate)
              : 0,
      );
  }, [members, query, sort, status]);

  return (
    <section>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl">Club roster</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Select a name to see their meetings and stats.
          </p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search members"
            aria-label="Search members"
            className="sm:w-64"
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <ListFilter aria-hidden />
                Filter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                <DropdownMenuRadioItem value="none">
                  Default order
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="name">
                  Name, A to Z
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="join">
                  Join date, earliest first
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="inactive">
                  Inactive date, earliest first
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Status</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={status} onValueChange={setStatus}>
                <DropdownMenuRadioItem value="all">All</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="active">
                  Active
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="inactive">
                  Inactive
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {filtered.length === 0 ? (
        <p className="border-t border-border py-6 text-sm text-muted-foreground">
          {members.length === 0
            ? 'No members on the roster yet.'
            : 'No members match that search.'}
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Join date</TableHead>
              <TableHead>Inactive date</TableHead>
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
                    : 'Not set'}
                </TableCell>
                <TableCell>
                  {member.inactiveDate
                    ? formatClubDate(member.inactiveDate)
                    : '—'}
                </TableCell>
                <TableCell>
                  {member.inactiveDate ? 'Inactive' : member.status}
                  {canEdit && member.missedInARow >= 2 ? (
                    <span className="block text-xs text-muted-foreground">
                      Missed the last {member.missedInARow} meetings
                    </span>
                  ) : null}
                </TableCell>
                <TableCell>
                  {member.stats.chances
                    ? `${member.stats.attended} of ${member.stats.chances}`
                    : 'No meetings yet'}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Progress
                      value={member.stats.readRate ?? 0}
                      className="w-24"
                    />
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
