"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export default function CoupleImage({
  imageUrl,
}: {
  imageUrl?: string | null;
}) {
  if (!imageUrl) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.8 }}
        className="mx-auto mt-8 flex w-full max-w-[340px] items-center justify-center rounded-t-[180px] border border-white/60 bg-white/30 p-10 text-center shadow-xl backdrop-blur-xl sm:max-w-[420px]"
      >
        <p className="font-serif text-lg text-[#173d98] sm:text-xl">
          Go to your dashboard and upload a couple image to make your invitation more personalized!
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.3 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="relative mx-auto mt-8 w-full max-w-[340px] sm:max-w-[420px]"
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="relative"
      >
        <div className="absolute inset-0 rounded-t-[180px] bg-[#6a91df]/20 blur-3xl" />

        <div className="relative overflow-hidden rounded-t-[180px] border border-white/70 bg-white/30 p-2 shadow-[0_25px_80px_rgba(25,63,157,0.18)] backdrop-blur-xl">
          <div className="overflow-hidden rounded-t-[170px]">
            <Image
              src={imageUrl}
              alt="Couple"
              width={800}
              height={1000}
              priority
              className="h-auto w-full object-cover transition duration-700 hover:scale-105"
            />
          </div>

          <div className="shine-overlay" />
        </div>

        <div className="absolute -left-4 top-12 h-3.5 w-3.5 rounded-full bg-[#6a91df]" />
        <div className="absolute -right-4 bottom-20 h-3.5 w-3.5 rounded-full bg-[#6a91df]" />
      </motion.div>
    </motion.div>
  );
}