"use client";

import { saveMember } from "@/lib/club-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Member } from "@/lib/club-types";
import { useState } from "react";

export function MemberDialog({ member }: { member?: Member }) {
  const [open, setOpen] = useState(false);
  const editing = Boolean(member);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {editing ? (
          <Button variant="ghost" size="sm">
            Edit
          </Button>
        ) : (
          <Button>Add member</Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? "Edit member" : "Add member"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Manage details for your club roster."
              : "Add someone new to the club roster."}
          </DialogDescription>
        </DialogHeader>
        <form
          action={async (formData) => {
            await saveMember(formData);
            setOpen(false);
          }}
          className="grid gap-4"
        >
          {member ? <input type="hidden" name="id" value={member.id} /> : null}
          <div className="grid gap-2">
            <Label htmlFor={`first_name_${member?.id ?? "new"}`}>First name</Label>
            <Input
              id={`first_name_${member?.id ?? "new"}`}
              name="first_name"
              defaultValue={member?.first_name.trim()}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`last_name_${member?.id ?? "new"}`}>Last name</Label>
            <Input
              id={`last_name_${member?.id ?? "new"}`}
              name="last_name"
              defaultValue={member?.last_name.trim()}
              required
            />
          </div>
          {member ? (
            <p className="text-sm text-muted-foreground">
              To change their join or inactive date, open their page from the roster.
            </p>
          ) : (
            <div className="grid gap-2">
              <Label htmlFor="join_date_new">Join date</Label>
              <Input id="join_date_new" name="join_date" type="date" required />
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? "Save changes" : "Add member"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
