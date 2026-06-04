"use client";

import { motion } from "framer-motion";
import { Share2 } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export default function ShareButton({
  groomName,
  brideName,
  eventDate,
  venueName,
}: {
  groomName: string;
  brideName: string;
  eventDate: string;
  venueName: string;
}) {
  async function handleShare() {
    void trackEvent("share_clicked");

    const formattedDate = new Date(`${eventDate}T00:00:00`).toLocaleDateString(
      "en-US",
      { year: "numeric", month: "long", day: "numeric" },
    );

    const shareData = {
      title: `${groomName} & ${brideName} Wedding`,
      text: `You are invited to celebrate with us 💍\n\n${groomName} & ${brideName}\n${formattedDate}\n${venueName}`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(
          `${shareData.text}\n\n${shareData.url}`,
        );
        alert("Invitation link copied!");
      }
    } catch {
      console.log("Sharing cancelled.");
    }
  }

  return (
    <motion.button
      type="button"
      onClick={handleShare}
      whileHover={{ scale: 1.04, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className="map-button mx-auto mt-10 flex min-h-12 w-full max-w-xs cursor-pointer items-center justify-center gap-3 rounded-sm px-7 py-3 font-serif text-xl shadow-xl"
    >
      <Share2 size={20} />
      Share Invitation
    </motion.button>
  );
}