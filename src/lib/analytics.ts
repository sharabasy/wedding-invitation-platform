import { supabase } from "@/lib/supabase";

export type AnalyticsEvent =
  | "invitation_opened"
  | "share_clicked"
  | "map_clicked"
  | "calendar_saved"
  | "message_sent";

export async function trackEvent(eventType: AnalyticsEvent) {
  try {
    await supabase.from("invitation_analytics").insert({
      event_type: eventType,
    });
  } catch {
    // Silent fail عشان التحليلات ما توقفش تجربة المستخدم
  }
}