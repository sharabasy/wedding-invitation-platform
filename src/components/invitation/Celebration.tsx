"use client";

import { AnimatePresence, motion } from "framer-motion";
import Confetti from "react-confetti";
import { useMemo } from "react";

type HeartParticle = {
  id: number;
  left: string;
  delay: number;
  size: number;
};

export default function Celebration({ show }: { show: boolean }) {
  const hearts = useMemo<HeartParticle[]>(() => {
    return Array.from({ length: 18 }).map((_, index) => ({
      id: index,
      left: `${6 + ((index * 17) % 88)}%`,
      delay: index * 0.08,
      size: 28 + ((index * 5) % 18),
    }));
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <>
          <Confetti recycle={false} numberOfPieces={250} />

          <div className="pointer-events-none fixed inset-0 z-[999] overflow-hidden">
            {hearts.map((heart) => (
              <motion.div
                key={heart.id}
                initial={{
                  opacity: 0,
                  y: 120,
                  scale: 0.5,
                }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  y: -520,
                  scale: [0.6, 1.2, 1],
                }}
                transition={{
                  duration: 4,
                  delay: heart.delay,
                  ease: "easeOut",
                }}
                className="absolute bottom-0"
                style={{
                  left: heart.left,
                  fontSize: heart.size,
                }}
              >
                🤍
              </motion.div>
            ))}
          </div>
        </>
      )}
    </AnimatePresence>
  );
}