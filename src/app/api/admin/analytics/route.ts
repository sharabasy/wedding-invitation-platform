import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthenticated } from "@/lib/adminAuth";

const eventTypes = [
  "invitation_opened",
  "share_clicked",
  "map_clicked",
  "calendar_saved",
  "message_sent",
] as const;

type EventType = (typeof eventTypes)[number];

function emptyCounts() {
  return {
    invitation_opened: 0,
    share_clicked: 0,
    map_clicked: 0,
    calendar_saved: 0,
    message_sent: 0,
  };
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("invitation_analytics")
    .select("event_type, created_at");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

  const { count: onlineNow } = await supabaseAdmin
    .from("online_visitors")
    .select("*", { count: "exact", head: true })
    .gte("last_seen", fiveMinutesAgo);

  const total = emptyCounts();
  const today = emptyCounts();
  const week = emptyCounts();

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(todayStart);
  weekStart.setDate(todayStart.getDate() - 7);

  data.forEach((event) => {
    if (!eventTypes.includes(event.event_type as EventType)) return;

    const type = event.event_type as EventType;
    const createdAt = new Date(event.created_at);

    total[type] += 1;

    if (createdAt >= todayStart) today[type] += 1;
    if (createdAt >= weekStart) week[type] += 1;
  });

  return NextResponse.json({
    analytics: {
      total,
      today,
      week,
      onlineNow: onlineNow || 0,
    },
  });
}
