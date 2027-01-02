"use client";

import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { deleteMember } from "@/lib/club-actions";
import { memberName, type Member } from "@/lib/club-types";

export function DeleteMemberDialog({ member }: { member: Member }) {
  return (
    <ConfirmDeleteDialog
      id={member.id}
      action={deleteMember}
      confirmLabel="Delete member"
      description={
        <>
          This will permanently delete{" "}
          <span className="font-medium text-foreground">
            {memberName(member)}
          </span>{" "}
          and all of their attendance records, which also changes past meeting
          stats. If they stopped coming, use &quot;Mark as inactive&quot; on their
          page instead. This cannot be undone.
        </>
      }
    />
  );
}
