"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/club";

function refreshClub() {
  revalidatePath("/members");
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
  const join_date = String(formData.get("join_date") ?? "").trim();

  if (!first_name || !last_name || !join_date) {
    throw new Error("First name, last name, and join date are required.");
  }

  if (id) {
    const { error } = await supabase
      .from("members")
      .update({ first_name, last_name, join_date })
      .eq("id", Number(id));
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("members").insert({
      first_name,
      last_name,
      join_date,
      status: "active",
    });
    if (error) throw new Error(error.message);
  }

  refreshClub();
}

export async function deleteMember(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));

  if (!id) {
    return { error: "A member is required." };
  }

  // The attendance foreign key cascades, so their attendance rows go too.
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
  const presence = String(formData.get("presence") ?? "Absent");
  const read_book = String(formData.get("read_book") ?? "") === "true";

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

  const { data: meeting, error } = await supabase
    .from("meetings")
    .insert({ book_id, meeting_date })
    .select("id")
    .single();

  if (error || !meeting) {
    throw new Error(error?.message ?? "Could not create the meeting.");
  }

  const { data: members, error: membersError } = await supabase
    .from("members")
    .select("id");

  if (membersError) throw new Error(membersError.message);

  if (members && members.length > 0) {
    const { error: attendanceError } = await supabase.from("attendance").insert(
      members.map((member) => ({
        meeting_id: meeting.id,
        member_id: member.id,
        presence: "Absent",
        read_book: false,
      })),
    );
    if (attendanceError) throw new Error(attendanceError.message);
  }

  refreshClub();
}
