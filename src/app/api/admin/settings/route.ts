import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("invitation_settings")
    .select("*")
    .eq("id", "main")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ settings: data });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  const { data: currentSettings } = await supabaseAdmin
    .from("invitation_settings")
    .select("settings_version")
    .eq("id", "main")
    .single();

  const nextVersion = Number(currentSettings?.settings_version || 1) + 1;

  const { data, error } = await supabaseAdmin
    .from("invitation_settings")
    .update({
      groom_name_en: body.groom_name_en,
      bride_name_en: body.bride_name_en,
      groom_name_ar: body.groom_name_ar,
      bride_name_ar: body.bride_name_ar,
      quran_verse: body.quran_verse,
      intro_title: body.intro_title,
      intro_subtitle: body.intro_subtitle,
      invitation_text: body.invitation_text,
      arabic_invitation_text: body.arabic_invitation_text,
      love_quote_ar: body.love_quote_ar,
      event_date: body.event_date,
      event_time: body.event_time,
      venue_name: body.venue_name,
      maps_link: body.maps_link,
      couple_image_url: body.couple_image_url,
      theme: body.theme || "royal-blue",
      audio_url: body.audio_url,
      audio_start_time: Number(body.audio_start_time || 0),
      settings_version: nextVersion,
      updated_at: new Date().toISOString(),
    })
    .eq("id", "main")
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, settings: data });
}
