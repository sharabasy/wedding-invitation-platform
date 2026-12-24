"use client";

import { useRef, useState, useEffect } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Pause, Volume2, VolumeX } from "lucide-react";
import { TypeAnimation } from "react-type-animation";
import CoupleImage from "@/components/invitation/CoupleImage";
import Countdown from "@/components/invitation/Countdown";
import EventDetails from "@/components/invitation/EventDetails";
import ShareButton from "@/components/invitation/ShareButton";
import GuestBook from "@/components/invitation/GuestBook";
import Footer from "@/components/invitation/Footer";
import Celebration from "@/components/invitation/Celebration";
import { trackEvent } from "@/lib/analytics";
import { getTheme } from "@/lib/theme";
import { heartbeatVisitor } from "@/lib/visitor";
import { useInvitationSettings } from "@/hooks/useInvitationSettings";
import "./wedding.css";

export default function Home() {
  const { settings, loading, isUpdating } = useInvitationSettings();

  const [opened, setOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const { scrollYProgress } = useScroll();

  const scrollScaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const hasSeenWelcome = localStorage.getItem("wedding_seen_welcome");

      if (!hasSeenWelcome) {
        setShowWelcome(true);
        localStorage.setItem("wedding_seen_welcome", "true");

        window.setTimeout(() => {
          setShowWelcome(false);
        }, 3500);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    void heartbeatVisitor();

    const interval = window.setInterval(() => {
      void heartbeatVisitor();
    }, 15000);

    return () => window.clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#eef6ff] text-[#173d98]">
        <div className="text-center">
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-2 border-[#173d98]/20 border-t-[#173d98]" />
          <p className="mt-5 font-serif text-2xl">Loading invitation...</p>
        </div>
      </main>
    );
  }

  if (!settings) {
    return null;
  }

  const invitation = settings;

  const theme = getTheme(invitation.theme);
  const themeVars = {
    "--theme-primary": theme.primary,
    "--theme-secondary": theme.secondary,
    "--theme-background": theme.background,
  } as React.CSSProperties;

  const coupleNameEn = `${invitation.groom_name_en} & ${invitation.bride_name_en}`;
  const coupleNameAr = `${invitation.groom_name_ar} و ${invitation.bride_name_ar}`;

  async function handleOpen() {
    setIsOpening(true);
    setShowCelebration(true);
    setTimeout(() => {
      setShowCelebration(false);
    }, 4500);

    void trackEvent("invitation_opened");

    try {
      if (audioRef.current) {
        audioRef.current.currentTime = invitation.audio_start_time || 0;
        audioRef.current.volume = 0.45;
        await audioRef.current.play();
        setIsMusicPlaying(true);
      }
    } catch {
      console.log("Audio play was blocked by browser.");
    }

    setTimeout(() => {
      setOpened(true);
      setIsOpening(false);
    }, 1600);
  }

  async function toggleMusic() {
    if (!audioRef.current) return;

    try {
      if (audioRef.current.paused) {
        await audioRef.current.play();
        setIsMusicPlaying(true);
      } else {
        audioRef.current.pause();
        setIsMusicPlaying(false);
      }
    } catch {
      console.log("Audio toggle was blocked by browser.");
    }
  }

  return (
    <main
      className="custom-cursor relative min-h-dvh overflow-x-hidden text-[#193f9d]"
      style={{
        ...themeVars,
        backgroundColor: theme.background,
        color: theme.primary,
      }}
    >
      <a
        href="/admin"
        className="fixed bottom-4 right-4 z-50 rounded-full bg-slate-900/90 px-4 py-2 text-xs font-medium text-white shadow-lg backdrop-blur transition hover:scale-105"
      >
        Try the admin demo · password: demo12345
      </a>

      <motion.div
        style={{ scaleX: scrollScaleX }}
        className="fixed left-0 top-0 z-[99999] h-1 w-full origin-left bg-[var(--theme-primary,#173d98)] shadow-[0_0_18px_var(--theme-secondary,#8dadff)]"
      />

      <AnimatePresence>
        {showWelcome && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.94 }}
            className="fixed left-1/2 top-8 z-[99999] w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-3xl border border-white/70 bg-white/80 p-5 text-center shadow-2xl backdrop-blur-xl"
          >
            <p className="text-4xl">🤍</p>

            <p className="mt-3 font-serif text-2xl text-[var(--theme-primary,#173d98)]">
              Welcome to our wedding invitation
            </p>

            <p className="mt-2 text-sm text-[#244aa4]/75">
              We are so happy to share this special moment with you.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatedBackground
        background={theme.background}
        secondary={theme.secondary}
      />

      <Celebration show={showCelebration} />

      {isUpdating && (
        <motion.div
          initial={{ opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -18 }}
          className="fixed left-1/2 top-5 z-[9999] -translate-x-1/2 rounded-full border border-white/70 bg-white/70 px-5 py-3 text-sm text-[#173d98] shadow-2xl backdrop-blur-xl"
        >
          Invitation updated ✨
        </motion.div>
      )}

      <audio ref={audioRef} src={invitation.audio_url} loop preload="auto" />

      {opened && (
        <SoundToggle isPlaying={isMusicPlaying} onClick={toggleMusic} />
      )}

      <AnimatePresence mode="wait">
        {!opened && !isOpening && (
          <motion.section
            key="intro"
            exit={{ opacity: 0, scale: 1.06, filter: "blur(10px)" }}
            transition={{ duration: 0.7 }}
            className="relative z-10 flex min-h-dvh items-center justify-center px-4 py-8 sm:px-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="w-full max-w-[390px] text-center sm:max-w-xl md:max-w-3xl"
            >
              <Monogram
                groomName={invitation.groom_name_en}
                brideName={invitation.bride_name_en}
              />

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.8 }}
                className="quran-text mx-auto mt-8 max-w-3xl text-[25px] leading-[2.25] text-[#163f9c] sm:mt-10 sm:text-3xl md:text-[42px]"
                dir="rtl"
              >
                {invitation.quran_verse}
              </motion.p>

              <Divider />

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.85 }}
                className="mt-8 font-serif text-[48px] leading-none tracking-tight text-[#173d98] sm:text-6xl md:mt-10 md:text-8xl"
              >
                {invitation.intro_title}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.75 }}
                className="mt-4 font-serif text-2xl text-[#244aa4]/85 sm:text-3xl"
              >
                {invitation.intro_subtitle}
              </motion.p>

              <motion.button
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.75 }}
                whileHover={{ scale: 1.045, y: -3 }}
                whileTap={{ scale: 0.93, y: 2 }}
                onClick={handleOpen}
                className="shine-button fancy-click mt-10 min-h-12 w-full max-w-[270px] cursor-pointer rounded-sm px-6 py-3 font-serif text-xl text-white shadow-2xl sm:max-w-[340px] sm:px-12 sm:py-4 sm:text-2xl"
              >
                <span className="relative z-10">Open Invitation</span>
              </motion.button>

              <BottomMark />
            </motion.div>
          </motion.section>
        )}

        {isOpening && (
          <motion.section
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-20 flex min-h-dvh items-center justify-center px-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="rounded-full border border-[#9eb8ef]/70 bg-white/35 px-10 py-8 shadow-2xl backdrop-blur-xl"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
                className="mx-auto h-14 w-14 rounded-full border-2 border-[#173d98]/20 border-t-[#173d98]"
              />

              <p className="mt-6 font-serif text-2xl text-[#173d98]">
                Opening Invitation
              </p>
            </motion.div>
          </motion.section>
        )}

        {opened && (
          <motion.section
            key="main"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="relative z-10 min-h-dvh px-4 py-12 text-center sm:px-6"
          >
            <div className="mx-auto w-full max-w-4xl">
              <Reveal>
                <p
                  className="quran-text mx-auto max-w-3xl text-[24px] leading-[2.2] text-[#163f9c] sm:text-3xl md:text-[40px]"
                  dir="rtl"
                >
                  {invitation.quran_verse}
                </p>
              </Reveal>

              <Reveal delay={0.25}>
                <div className="mt-10">
                  <Monogram
                    groomName={invitation.groom_name_en}
                    brideName={invitation.bride_name_en}
                  />
                </div>
              </Reveal>

              <Reveal delay={0.25}>
                <div className="mx-auto mt-10 max-w-2xl">
                  <TypeAnimation
                    sequence={[invitation.invitation_text]}
                    speed={75}
                    cursor={false}
                    className="font-serif text-2xl leading-10 text-[#244aa4]/90 sm:text-3xl"
                  />
                </div>
              </Reveal>

              <Reveal delay={0.25}>
                <h1 className="mt-10 font-serif text-4xl leading-tight text-[#173d98] sm:text-5xl md:text-7xl">
                  {coupleNameEn}
                </h1>
              </Reveal>

              <Reveal delay={0.25}>
                <p
                  className="arabic-name mt-5 text-4xl text-[#193f9d] sm:text-5xl"
                  dir="rtl"
                >
                  {coupleNameAr}
                </p>
              </Reveal>

              <Reveal delay={0.25}>
                <p
                  className="arabic-name mx-auto mt-10 max-w-2xl text-3xl leading-[2] text-[#163f9c] sm:text-4xl"
                  dir="rtl"
                >
                  {invitation.arabic_invitation_text}
                </p>
              </Reveal>

              <Reveal delay={0.25}>
                <p
                  className="arabic-name mx-auto mt-12 max-w-2xl text-3xl leading-[2] text-[#173d98] sm:text-4xl"
                  dir="rtl"
                >
                  {invitation.love_quote_ar}
                </p>
              </Reveal>

              <Reveal delay={0.25}>
                <CoupleImage imageUrl={invitation.couple_image_url} />{" "}
              </Reveal>

              <Reveal delay={0.25}>
                <Countdown
                  eventDate={invitation.event_date}
                  eventTime={invitation.event_time}
                />
              </Reveal>

              <Reveal delay={0.25}>
                <EventDetails
                  eventDate={invitation.event_date}
                  eventTime={invitation.event_time}
                  venueName={invitation.venue_name}
                  mapsLink={invitation.maps_link}
                  groomName={invitation.groom_name_en}
                  brideName={invitation.bride_name_en}
                />
              </Reveal>

              <Reveal delay={0.25}>
                <ShareButton
                  groomName={invitation.groom_name_en}
                  brideName={invitation.bride_name_en}
                  eventDate={invitation.event_date}
                  venueName={invitation.venue_name}
                />
              </Reveal>

              <Reveal delay={0.25}>
                <GuestBook
                  groomName={invitation.groom_name_en}
                  brideName={invitation.bride_name_en}
                />
              </Reveal>

              <Reveal delay={0.25}>
                <Footer coupleNameEn={coupleNameEn} />{" "}
              </Reveal>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}

function Monogram({
  groomName,
  brideName,
}: {
  groomName: string;
  brideName: string;
}) {
  const groomInitial = groomName.trim().charAt(0).toUpperCase() || "A";
  const brideInitial = brideName.trim().charAt(0).toUpperCase() || "R";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.72, rotate: -5 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="monogram-wrap relative mx-auto h-40 w-40 sm:h-48 sm:w-48 md:h-56 md:w-56"
    >
      <svg viewBox="0 0 260 260" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id="monoBlue" x1="0%" y1="20%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#0d3290" />
            <stop offset="35%" stopColor="#204fca" />
            <stop offset="58%" stopColor="#8dadff" />
            <stop offset="100%" stopColor="#0d2f7d" />
          </linearGradient>

          <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow
              dx="0"
              dy="12"
              stdDeviation="7"
              floodColor="#193f9d"
              floodOpacity="0.24"
            />
          </filter>
        </defs>

        <motion.circle
          cx="130"
          cy="130"
          r="116"
          fill="rgba(255,255,255,0.2)"
          stroke="#9eb8ef"
          strokeWidth="1.5"
          animate={{ rotate: 360 }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "130px 130px" }}
        />

        <circle
          cx="130"
          cy="130"
          r="101"
          fill="none"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="1"
        />
        <circle cx="130" cy="25" r="4.5" fill="#6a91df" />
        <circle cx="130" cy="235" r="4.5" fill="#6a91df" />

        <motion.g
          filter="url(#softShadow)"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.9 }}
        >
          <text
            x="60"
            y="177"
            className="svg-mono-letter svg-mono-a"
            fill="url(#monoBlue)"
          >
            {groomInitial}
          </text>

          <text
            x="123"
            y="177"
            className="svg-mono-letter svg-mono-r"
            fill="url(#monoBlue)"
          >
            {brideInitial}
          </text>
        </motion.g>

        <motion.path
          d="M62 198 C91 211, 166 212, 202 196"
          fill="none"
          stroke="#8fb0f5"
          strokeWidth="1"
          opacity="0.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.7, duration: 1.2 }}
        />
        <motion.path
          d="M55 89 C38 104, 38 151, 55 169"
          fill="none"
          stroke="#9eb8ef"
          strokeWidth="1"
          opacity="0.38"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.45, duration: 1.4 }}
        />
        <motion.path
          d="M205 89 C222 104, 222 151, 205 169"
          fill="none"
          stroke="#9eb8ef"
          strokeWidth="1"
          opacity="0.38"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.45, duration: 1.4 }}
        />
      </svg>
    </motion.div>
  );
}

function SoundToggle({
  isPlaying,
  onClick,
}: {
  isPlaying: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.7, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{ scale: 1.08, y: -2 }}
      whileTap={{ scale: 0.92 }}
      className="sound-toggle fixed bottom-5 right-5 z-50 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/45 text-[#173d98] shadow-2xl backdrop-blur-xl sm:bottom-7 sm:right-7"
      aria-label={isPlaying ? "Pause music" : "Play music"}
    >
      {isPlaying ? (
        <>
          <motion.span
            className="sound-wave sound-wave-one"
            animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0.9, 0.4] }}
            transition={{ duration: 1.4, repeat: Infinity }}
          />
          <motion.span
            className="sound-wave sound-wave-two"
            animate={{ scale: [1, 1.8, 1], opacity: [0.25, 0.7, 0.25] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: 0.2 }}
          />

          <Volume2 size={21} className="relative z-10" />

          <motion.span
            className="absolute bottom-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#173d98] text-white"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
          >
            <Pause size={8} />
          </motion.span>
        </>
      ) : (
        <VolumeX size={21} className="relative z-10 opacity-80" />
      )}
    </motion.button>
  );
}

function Reveal({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 35, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: false, amount: 0.1 }}
      transition={{ duration: 0.8, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function Divider() {
  return (
    <div className="mx-auto mt-8 flex items-center justify-center gap-4 sm:mt-10 sm:gap-5">
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#2e63ce] sm:w-16" />
      <span className="h-2.5 w-2.5 rotate-45 bg-[#2e63ce]" />
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#2e63ce] sm:w-16" />
    </div>
  );
}

function BottomMark() {
  return (
    <div className="mx-auto mt-12 flex items-center justify-center gap-4 sm:mt-16 sm:gap-5">
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#6ca3ff] sm:w-16" />
      <span className="h-3 w-3 rounded-full bg-[#62a2ff]" />
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#6ca3ff] sm:w-16" />
    </div>
  );
}

function AnimatedBackground({
  background,
  secondary,
}: {
  background: string;
  secondary: string;
}) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at top, #ffffff 0%, ${background} 42%, ${secondary}33 100%)`,
        }}
      />

      <div className="floating-orb left-[5%] top-[14%]" />
      <div className="floating-orb right-[4%] top-[10%] animation-delay-2" />
      <div className="floating-orb bottom-[6%] left-[10%] animation-delay-4" />
      <div className="sparkle left-[15%] top-[18%]" />
      <div className="sparkle right-[18%] top-[16%] animation-delay-2" />
      <div className="sparkle bottom-[18%] right-[14%] animation-delay-4" />
      <div className="silk silk-one" />
      <div className="silk silk-two" />
    </div>
  );
}
