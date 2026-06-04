"use client";

import { CalendarDays, Clock, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { trackEvent } from "@/lib/analytics";

function formatEventDate(eventDate: string) {
  return new Date(`${eventDate}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatEventTime(eventTime: string) {
  return new Date(`2026-01-01T${eventTime}:00`).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatCalendarDate(eventDate: string, eventTime: string) {
  return `${eventDate.replaceAll("-", "")}T${eventTime.replace(":", "")}00`;
}

export default function EventDetails({
  eventDate,
  eventTime,
  venueName,
  mapsLink,
  groomName,
  brideName,
}: {
  eventDate: string;
  eventTime: string;
  venueName: string;
  mapsLink: string;
  groomName: string;
  brideName: string;
}) {
  function saveToCalendar() {
    void trackEvent("calendar_saved");

    const title = `${groomName} & ${brideName} Wedding`;
    const location = venueName;
    const details = `You are invited to celebrate ${groomName} & ${brideName} wedding.`;
    const start = formatCalendarDate(eventDate, eventTime);

    const endDate = new Date(`${eventDate}T${eventTime}:00`);
    endDate.setHours(endDate.getHours() + 3);

    const end = `${endDate.getFullYear()}${String(
      endDate.getMonth() + 1,
    ).padStart(2, "0")}${String(endDate.getDate()).padStart(2, "0")}T${String(
      endDate.getHours(),
    ).padStart(2, "0")}${String(endDate.getMinutes()).padStart(2, "0")}00`;

    const calendarContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:${details}`,
      `LOCATION:${location}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\n");

    const blob = new Blob([calendarContent], {
      type: "text/calendar;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${groomName}-${brideName}-wedding.ics`
      .toLowerCase()
      .replaceAll(" ", "-");
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleMapClick() {
    void trackEvent("map_clicked");
  }

  return (
    <section className="mx-auto mt-16 w-full max-w-4xl">
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.4 }}
        transition={{ duration: 0.7 }}
        className="font-serif text-3xl text-[#173d98] sm:text-4xl"
      >
        Wedding Details
      </motion.p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <DetailCard
          icon={<CalendarDays size={24} />}
          title="Date"
          value={formatEventDate(eventDate)}
        />
        <DetailCard
          icon={<Clock size={24} />}
          title="Time"
          value={formatEventTime(eventTime)}
        />
        <DetailCard icon={<MapPin size={24} />} title="Venue" value={venueName} />
      </div>

      <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <motion.button
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={saveToCalendar}
          className="shine-button min-h-12 w-full max-w-xs cursor-pointer rounded-sm px-7 py-3 font-serif text-xl text-white shadow-2xl"
        >
          <span className="relative z-10">Save The Date</span>
        </motion.button>

        <motion.a
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.95 }}
          href={mapsLink}
          onClick={handleMapClick}
          target="_blank"
          rel="noreferrer"
          className="map-button flex min-h-12 w-full max-w-xs cursor-pointer items-center justify-center rounded-sm px-7 py-3 font-serif text-xl shadow-xl"
        >
          View in Maps
        </motion.a>
      </div>
    </section>
  );
}

function DetailCard({
  icon,
  title,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.35 }}
      transition={{ duration: 0.75, ease: "easeOut" }}
      className="detail-card relative rounded-3xl border border-white/60 bg-white/35 p-5 shadow-[0_20px_60px_rgba(25,63,157,0.13)] backdrop-blur-xl"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#173d98] text-white shadow-lg">
        {icon}
      </div>

      <p className="mt-4 text-xs uppercase tracking-[0.28em] text-[#244aa4]/75">
        {title}
      </p>

      <p className="mt-2 font-serif text-xl leading-7 text-[#173d98]">
        {value}
      </p>
    </motion.div>
  );
}