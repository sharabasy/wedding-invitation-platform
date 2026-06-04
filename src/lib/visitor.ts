import { supabase } from "@/lib/supabase";

const VISITOR_ID_KEY = "wedding_visitor_id";

function getVisitorId() {
  if (typeof window === "undefined") return "";

  let visitorId = localStorage.getItem(VISITOR_ID_KEY);

  if (!visitorId) {
    visitorId = crypto.randomUUID();
    localStorage.setItem(VISITOR_ID_KEY, visitorId);
  }

  return visitorId;
}

export async function heartbeatVisitor() {
  const visitorId = getVisitorId();

  if (!visitorId) return;

  await supabase.from("online_visitors").upsert({
    id: visitorId,
    last_seen: new Date().toISOString(),
  });
}