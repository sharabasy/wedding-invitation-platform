import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const DEFAULTS = {
  groom_name_en: "Groom",
  bride_name_en: "Bride",
  groom_name_ar: "العريس",
  bride_name_ar: "العروسة",
  intro_title: "You are invited",
  intro_subtitle: "Tap to open the invitation",
  venue_name: "Party Location",
};

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { error } = await supabaseAdmin
    .from("invitation_settings")
    .update(DEFAULTS)
    .eq("id", "main");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}