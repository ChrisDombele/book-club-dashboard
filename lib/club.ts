import { createClient } from "@/lib/supabase/server";
import type { Attendance, Book, Meeting, Member } from "@/lib/club-types";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

// Reads app_metadata, which users cannot edit. Never use user_metadata here.
async function hasAdminRole(supabase: ServerClient) {
  const { data, error } = await supabase.auth.getClaims();
  return !error && data?.claims?.app_metadata?.role === "admin";
}

/** Whether to show editing controls. The database policies enforce access. */
export async function isAdmin() {
  return hasAdminRole(await createClient());
}

export async function requireAdmin() {
  const supabase = await createClient();
  if (!(await hasAdminRole(supabase))) {
    throw new Error("Only admins can make changes.");
  }
  return supabase;
}

export async function getClubData() {
  const supabase = await createClient();

  const [membersResult, booksResult, meetingsResult, attendanceResult] =
    await Promise.all([
      supabase
        .from("members")
        .select("id, first_name, last_name, join_date, status")
        .order("join_date")
        .order("last_name"),
      supabase.from("books").select("id, title, author").order("title"),
      supabase
        .from("meetings")
        .select("id, meeting_date, book_id, books(id, title, author)")
        .order("meeting_date"),
      supabase
        .from("attendance")
        .select("meeting_id, member_id, presence, read_book"),
    ]);

  const error =
    membersResult.error ||
    booksResult.error ||
    meetingsResult.error ||
    attendanceResult.error;

  return {
    error: error?.message ?? null,
    members: (membersResult.data ?? []) as Member[],
    books: (booksResult.data ?? []) as Book[],
    meetings: (meetingsResult.data ?? []) as Meeting[],
    attendance: (attendanceResult.data ?? []) as Attendance[],
  };
}
