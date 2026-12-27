"use client";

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
import { markAsLeft, rejoinClub, savePeriod } from "@/lib/club-actions";
import type { MembershipPeriod } from "@/lib/club-types";
import { Pencil } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

type DateField = {
  name: string;
  label: string;
  defaultValue?: string;
  required?: boolean;
};

function DatesDialog({
  trigger,
  title,
  description,
  submitLabel,
  hidden,
  fields,
  action,
}: {
  trigger: ReactNode;
  title: string;
  description: string;
  submitLabel: string;
  hidden: { name: string; value: number };
  fields: DateField[];
  action: (formData: FormData) => Promise<{ error: string | null }>;
}) {
  const formId = useId();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        setError(null);
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {/* onSubmit keeps the typed dates if saving fails. A form action resets them. */}
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            setPending(true);
            setError(null);
            try {
              const result = await action(formData);
              if (result.error) setError(result.error);
              else setOpen(false);
            } catch {
              setError("Something went wrong. Please try again.");
            } finally {
              setPending(false);
            }
          }}
          className="grid gap-4"
        >
          <input type="hidden" name={hidden.name} value={hidden.value} />
          {fields.map((field) => (
            <div key={field.name} className="grid gap-2">
              <Label htmlFor={`${formId}-${field.name}`}>{field.label}</Label>
              <Input
                id={`${formId}-${field.name}`}
                name={field.name}
                type="date"
                defaultValue={field.defaultValue}
                required={field.required}
              />
            </div>
          ))}
          {error ? (
            <p className="text-sm text-destructive dark:text-red-400" role="alert">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function MarkAsLeftDialog({
  memberId,
  today,
}: {
  memberId: number;
  today: string;
}) {
  return (
    <DatesDialog
      trigger={<Button variant="outline">Mark as left</Button>}
      title="Mark as left"
      description="Meetings after this date won't count against them. Their history stays."
      submitLabel="Mark as left"
      hidden={{ name: "member_id", value: memberId }}
      fields={[
        { name: "end_date", label: "Leave date", defaultValue: today, required: true },
      ]}
      action={markAsLeft}
    />
  );
}

export function RejoinDialog({
  memberId,
  today,
}: {
  memberId: number;
  today: string;
}) {
  return (
    <DatesDialog
      trigger={<Button>Rejoin</Button>}
      title="Rejoin the club"
      description="Meetings held since they left will show as missed while away."
      submitLabel="Rejoin"
      hidden={{ name: "member_id", value: memberId }}
      fields={[
        { name: "start_date", label: "Rejoin date", defaultValue: today, required: true },
      ]}
      action={rejoinClub}
    />
  );
}

export function EditStayDialog({ period }: { period: MembershipPeriod }) {
  return (
    <DatesDialog
      trigger={
        <Button variant="ghost" size="sm" className="text-primary">
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Button>
      }
      title="Edit dates"
      description="Leave the second date blank if they are still a member."
      submitLabel="Save changes"
      hidden={{ name: "id", value: period.id }}
      fields={[
        {
          name: "start_date",
          label: "Join date",
          defaultValue: period.start_date,
          required: true,
        },
        {
          name: "end_date",
          label: "Leave date",
          defaultValue: period.end_date ?? "",
        },
      ]}
      action={savePeriod}
    />
  );
}
