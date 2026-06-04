"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarCheck,
  Eye,
  MapPin,
  MessageCircle,
  RefreshCcw,
  Share2,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";

type AnalyticsCounts = {
  invitation_opened: number;
  share_clicked: number;
  map_clicked: number;
  calendar_saved: number;
  message_sent: number;
};

type AnalyticsData = {
  total: AnalyticsCounts;
  today: AnalyticsCounts;
  week: AnalyticsCounts;
  onlineNow: number;
};

export default function AnalyticsPanel({ password }: { password: string }) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [activeRange, setActiveRange] = useState<"today" | "week" | "total">(
    "total",
  );
  const [isLoading, setIsLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true);

    const response = await fetch("/api/admin/analytics", {
      headers: {
        "x-admin-password": password,
      },
    });

    if (response.ok) {
      const data = await response.json();
      setAnalytics(data.analytics);
    }

    setIsLoading(false);
  }, [password]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAnalytics();
    }, 0);

    const interval = window.setInterval(() => {
      void loadAnalytics();
    }, 15000);

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
    };
  }, [loadAnalytics]);

  if (!analytics) {
    return (
      <div className="mt-8 rounded-3xl bg-white/45 p-8 text-center shadow">
        {isLoading ? "Loading analytics..." : "No analytics found."}
      </div>
    );
  }

  const counts = analytics[activeRange];

  const cards = [
    {
      title: "Online Now",
      value: analytics.onlineNow,
      icon: <Users size={24} />,
    },
    {
      title: "Invitation Opens",
      value: counts.invitation_opened,
      icon: <Eye size={24} />,
    },
    {
      title: "Shares",
      value: counts.share_clicked,
      icon: <Share2 size={24} />,
    },
    {
      title: "Map Clicks",
      value: counts.map_clicked,
      icon: <MapPin size={24} />,
    },
    {
      title: "Calendar Saves",
      value: counts.calendar_saved,
      icon: <CalendarCheck size={24} />,
    },
    {
      title: "Messages Sent",
      value: counts.message_sent,
      icon: <MessageCircle size={24} />,
    },
  ];

  return (
    <section className="mt-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-3xl text-[#173d98]">
            Invitation Analytics
          </h2>
          <p className="mt-1 text-[#244aa4]/70">
            Live visitors and guest activity tracking.
          </p>
        </div>

        <button
          onClick={() => loadAnalytics()}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-white/60 px-4 py-3 shadow transition hover:scale-105"
        >
          <RefreshCcw size={18} />
          Refresh
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <RangeButton
          active={activeRange === "today"}
          onClick={() => setActiveRange("today")}
          label="Today"
        />

        <RangeButton
          active={activeRange === "week"}
          onClick={() => setActiveRange("week")}
          label="Last 7 Days"
        />

        <RangeButton
          active={activeRange === "total"}
          onClick={() => setActiveRange("total")}
          label="Total"
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-white/70 bg-white/45 p-5 text-center shadow-xl backdrop-blur-xl"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#173d98] text-white shadow">
              {card.icon}
            </div>

            <p className="mt-4 text-4xl font-bold text-[#173d98]">
              {card.value}
            </p>

            <p className="mt-2 text-sm text-[#244aa4]/70">{card.title}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function RangeButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`cursor-pointer rounded-full px-4 py-2 shadow transition hover:scale-105 ${
        active ? "bg-[#173d98] text-white" : "bg-white/60 text-[#173d98]"
      }`}
    >
      {label}
    </button>
  );
}