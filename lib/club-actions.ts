"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/club";
import { presenceOptions } from "@/lib/club-types";

function refreshClub() {
  revalidatePath("/members");
  revalidatePath("/members/[id]", "page");
  revalidatePath("/books");
  revalidatePath("/attendance");
  revalidatePath("/analytics");
}

export async function saveBook(formData: FormData) {
  const supabase = await requireAdmin();
  const id = formData.get("id");
  const title = String(formData.get("title") ?? "").trim();
  const author = String(formData.get("author") ?? "").trim();

  if (!title || !author) {
    throw new Error("Title and author are required.");
  }

  if (id) {
    const { error } = await supabase
      .from("books")
      .update({ title, author })
      .eq("id", Number(id));
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("books").insert({ title, author });
    if (error) throw new Error(error.message);
  }

  refreshClub();
}

export async function deleteBook(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));

  if (!id) {
    return { error: "A book is required." };
  }

  const { data: meetings, error: meetingsError } = await supabase
    .from("meetings")
    .select("id")
    .eq("book_id", id)
    .limit(1);

  if (meetingsError) {
    return { error: meetingsError.message };
  }

  if (meetings && meetings.length > 0) {
    return {
      error: "This book is used in a meeting, so it cannot be deleted.",
    };
  }

  const { error } = await supabase.from("books").delete().eq("id", id);
  if (error) {
    return { error: error.message };
  }

  refreshClub();
  return { error: null };
}

export async function saveMember(formData: FormData) {
  const supabase = await requireAdmin();
  const id = formData.get("id");
  const first_name = String(formData.get("first_name") ?? "").trim();
  const last_name = String(formData.get("last_name") ?? "").trim();

  if (!first_name || !last_name) {
    throw new Error("First name and last name are required.");
  }

  if (id) {
    const { error } = await supabase
      .from("members")
      .update({ first_name, last_name })
      .eq("id", Number(id));
    if (error) throw new Error(error.message);
  } else {
    const join_date = String(formData.get("join_date") ?? "").trim();
    if (!join_date) throw new Error("A join date is required.");

    const { error } = await supabase.rpc("add_member", {
      p_first_name: first_name,
      p_last_name: last_name,
      p_start_date: join_date,
    });
    if (error) throw new Error(error.message);
  }

  refreshClub();
}

function periodError(error: { code: string; message: string }) {
  if (error.code === "23P01") {
    return "Those dates overlap another time they were active.";
  }
  if (error.code === "23514") {
    return "The inactive date can't be before the start date.";
  }
  return error.message;
}

export async function markAsInactive(formData: FormData) {
  const supabase = await requireAdmin();
  const member_id = Number(formData.get("member_id"));
  const end_date = String(formData.get("end_date") ?? "").trim();

  if (!member_id || !end_date) {
    return { error: "An inactive date is required." };
  }

  const { data, error } = await supabase
    .from("membership_periods")
    .update({ end_date })
    .eq("member_id", member_id)
    .is("end_date", null)
    .select("id");

  if (error) return { error: periodError(error) };
  if (data.length === 0) {
    return { error: "This member is already inactive." };
  }

  refreshClub();
  return { error: null };
}

export async function markAsActive(formData: FormData) {
  const supabase = await requireAdmin();
  const member_id = Number(formData.get("member_id"));
  const start_date = String(formData.get("start_date") ?? "").trim();

  if (!member_id || !start_date) {
    return { error: "A start date is required." };
  }

  const { error } = await supabase
    .from("membership_periods")
    .insert({ member_id, start_date });

  if (error) return { error: periodError(error) };

  refreshClub();
  return { error: null };
}

export async function savePeriod(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  const start_date = String(formData.get("start_date") ?? "").trim();
  const end_date = String(formData.get("end_date") ?? "").trim() || null;

  if (!id || !start_date) {
    return { error: "A start date is required." };
  }

  const { data, error } = await supabase
    .from("membership_periods")
    .update({ start_date, end_date })
    .eq("id", id)
    .select("id");

  if (error) return { error: periodError(error) };
  if (data.length === 0) {
    return { error: "These dates could not be saved." };
  }

  refreshClub();
  return { error: null };
}

export async function deletePeriod(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));

  if (!id) {
    return { error: "Choose the dates to delete." };
  }

  const { data, error } = await supabase
    .from("membership_periods")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) return { error: error.message };
  // RLS filters out blocked rows without raising an error.
  if (data.length === 0) {
    return { error: "These dates could not be deleted." };
  }

  refreshClub();
  return { error: null };
}

export async function deleteMember(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));

  if (!id) {
    return { error: "A member is required." };
  }

  // The foreign keys cascade, so their attendance and membership dates go too.
  const { data, error } = await supabase
    .from("members")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    return { error: error.message };
  }

  // RLS filters out blocked rows without raising an error.
  if (data.length === 0) {
    return { error: "This member could not be deleted." };
  }

  refreshClub();
  return { error: null };
}

export async function updateAttendance(formData: FormData) {
  const supabase = await requireAdmin();
  const meeting_id = Number(formData.get("meeting_id"));
  const member_id = Number(formData.get("member_id"));
  const presence = String(formData.get("presence") ?? "");
  const read_book = String(formData.get("read_book") ?? "") === "true";

  if (!presenceOptions.includes(presence)) {
    throw new Error("Choose a valid attendance option.");
  }

  const { error } = await supabase.from("attendance").upsert(
    {
      meeting_id,
      member_id,
      presence,
      read_book,
    },
    { onConflict: "meeting_id,member_id" },
  );

  if (error) throw new Error(error.message);
  refreshClub();
}

export async function createMeeting(formData: FormData) {
  const supabase = await requireAdmin();
  const book_id = Number(formData.get("book_id"));
  const meeting_date = String(formData.get("meeting_date") ?? "").trim();

  if (!book_id || !meeting_date) {
    throw new Error("Book and meeting date are required.");
  }

  // No attendance rows yet. A missing row shows as "Not recorded".
  const { error } = await supabase
    .from("meetings")
    .insert({ book_id, meeting_date });
  if (error) throw new Error(error.message);

  refreshClub();
}
