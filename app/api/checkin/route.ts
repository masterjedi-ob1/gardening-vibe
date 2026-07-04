import { createGuestDataClient } from "@/lib/supabase/data";
import { getTodaysPrompt } from "@/lib/ai/prompts";
import { computeStreak } from "@/lib/streak";
import { NextRequest } from "next/server";

export async function GET() {
  const prompt = getTodaysPrompt();

  // Current streak for the guest gardener — 0 unless the latest check-in was
  // today or yesterday. Failures degrade to streak 0 so the prompt still loads.
  let streak = 0;
  let checkedInToday = false;
  try {
    const supabase = createGuestDataClient();
    const { data: last } = await supabase
      .from("checkins")
      .select("streak_day, created_at")
      .is("gardener_id", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (last?.created_at) {
      const today = new Date().toISOString().split("T")[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
      const lastDate = last.created_at.split("T")[0];
      checkedInToday = lastDate === today;
      if (lastDate === today || lastDate === yesterday) {
        streak = last.streak_day ?? 1;
      }
    }
  } catch (error) {
    console.error("Checkin streak lookup failed:", error);
  }

  return Response.json({ prompt, streak, checkedInToday });
}

export async function POST(request: NextRequest) {
  try {
    const { response, gardener_id, prompt, tradition } = await request.json();

    if (typeof response !== "string" || !response.trim()) {
      return Response.json({ error: "Add a reflection before saving." }, { status: 400 });
    }

    // Guest-mode writes use the shared server client — service-role when
    // configured, otherwise anon + guest RLS policies. See lib/supabase/data.ts.
    const supabase = createGuestDataClient();

    // Find the most recent check-in for this gardener. `.eq(col, null)` does NOT
    // match NULL rows in PostgREST — guest check-ins (gardener_id NULL) need
    // `.is()`, otherwise the previous entry is never found and the streak resets.
    const baseQuery = supabase
      .from("checkins")
      .select("streak_day, created_at")
      .order("created_at", { ascending: false })
      .limit(1);
    const { data: last } =
      gardener_id == null
        ? await baseQuery.is("gardener_id", null).maybeSingle()
        : await baseQuery.eq("gardener_id", gardener_id).maybeSingle();

    const today = new Date().toISOString().split("T")[0];
    const lastDate = last?.created_at?.split("T")[0];
    const streak = computeStreak(lastDate, last?.streak_day, today);

    const { data, error } = await supabase
      .from("checkins")
      .insert({ gardener_id: gardener_id ?? null, prompt, tradition, response, streak_day: streak })
      .select()
      .single();

    if (error) throw error;
    return Response.json({ checkin: data, streak });
  } catch (error) {
    console.error("Checkin error:", error);
    return Response.json({ error: "Could not save check-in." }, { status: 500 });
  }
}
