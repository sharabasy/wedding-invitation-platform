"use client";

import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { useEffect, useMemo, useRef, useState } from "react";

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function getTimeLeft(eventDate: string, eventTime: string): TimeLeft {
  const eventTimestamp = new Date(`${eventDate}T${eventTime}:00`).getTime();
  const now = Date.now();
  const difference = Math.max(eventTimestamp - now, 0);

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}

function formatNumber(value: number) {
  return value.toString().padStart(2, "0");
}

function isWeddingTime(time: TimeLeft) {
  return (
    time.days === 0 &&
    time.hours === 0 &&
    time.minutes === 0 &&
    time.seconds === 0
  );
}

function fireCelebration() {
  const animationEnd = Date.now() + 1800;

  function frame() {
    confetti({
      particleCount: 6,
      angle: 60,
      spread: 70,
      origin: { x: 0, y: 0.75 },
      zIndex: 999999,
    });

    confetti({
      particleCount: 6,
      angle: 120,
      spread: 70,
      origin: { x: 1, y: 0.75 },
      zIndex: 999999,
    });

    confetti({
      particleCount: 4,
      spread: 100,
      startVelocity: 35,
      origin: { x: Math.random(), y: 0.2 },
      zIndex: 999999,
    });

    if (Date.now() < animationEnd) {
      requestAnimationFrame(frame);
    }
  }

  frame();
}

export default function Countdown({
  eventDate,
  eventTime,
}: {
  eventDate: string;
  eventTime: string;
}) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    getTimeLeft(eventDate, eventTime)
  );

  const celebrationStarted = useRef(false);
  const celebrationInterval = useRef<number | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(getTimeLeft(eventDate, eventTime));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [eventDate, eventTime]);

  useEffect(() => {
    if (!isWeddingTime(timeLeft)) {
      celebrationStarted.current = false;

      if (celebrationInterval.current) {
        window.clearInterval(celebrationInterval.current);
        celebrationInterval.current = null;
      }

      return;
    }

    if (celebrationStarted.current) return;

    celebrationStarted.current = true;
    fireCelebration();

    celebrationInterval.current = window.setInterval(() => {
      fireCelebration();
    }, 3500);

    return () => {
      if (celebrationInterval.current) {
        window.clearInterval(celebrationInterval.current);
        celebrationInterval.current = null;
      }
    };
  }, [timeLeft]);

  const items = useMemo(
    () => [
      { label: "Days", value: timeLeft.days.toString() },
      { label: "Hours", value: formatNumber(timeLeft.hours) },
      { label: "Minutes", value: formatNumber(timeLeft.minutes) },
      { label: "Seconds", value: formatNumber(timeLeft.seconds) },
    ],
    [timeLeft]
  );

  const weddingTime = isWeddingTime(timeLeft);

  return (
    <section className="mx-auto mt-16 w-full max-w-4xl">
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.4 }}
        transition={{ duration: 0.7 }}
        className="font-serif text-3xl text-[#173d98] sm:text-4xl"
      >
        {weddingTime ? "The celebration begins" : "Counting down to forever"}
      </motion.p>

      {weddingTime && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="mx-auto mt-5 max-w-2xl rounded-3xl border border-white/70 bg-white/35 p-5 shadow-[0_20px_60px_rgba(25,63,157,0.14)] backdrop-blur-xl"
        >
          <motion.p
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="arabic-name text-3xl leading-[1.9] text-[#173d98] sm:text-4xl"
            dir="rtl"
          >
            بارك الله لهما وبارك عليهما وجمع بينهما في خير 🤍
          </motion.p>
        </motion.div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
        {items.map((item) => (
          <CountdownCard
            key={item.label}
            label={item.label}
            value={item.value}
            active={weddingTime}
          />
        ))}
      </div>
    </section>
  );
}

function CountdownCard({
  label,
  value,
  active,
}: {
  label: string;
  value: string;
  active: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      animate={
        active
          ? {
              y: [0, -6, 0],
              boxShadow: [
                "0 20px 60px rgba(25,63,157,0.14)",
                "0 26px 80px rgba(25,63,157,0.28)",
                "0 20px 60px rgba(25,63,157,0.14)",
              ],
            }
          : {}
      }
      viewport={{ once: false, amount: 0.35 }}
      transition={{ duration: 0.75, ease: "easeOut" }}
      className="countdown-card relative overflow-hidden rounded-3xl border border-white/60 bg-white/35 px-3 py-5 shadow-[0_20px_60px_rgba(25,63,157,0.14)] backdrop-blur-xl sm:px-4 sm:py-6"
    >
      <div className="relative flex h-14 items-center justify-center overflow-hidden sm:h-16">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={value}
            initial={{ y: 35, opacity: 0, filter: "blur(6px)" }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: -35, opacity: 0, filter: "blur(6px)" }}
            transition={{ duration: 0.38, ease: "easeOut" }}
            className="absolute font-serif text-4xl font-bold tracking-tight text-[#173d98] sm:text-5xl"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>

      <p className="mt-3 text-xs uppercase tracking-[0.28em] text-[#244aa4]/75 sm:text-sm">
        {label}
      </p>
    </motion.div>
  );
}