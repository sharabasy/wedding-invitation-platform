"use client";

import { motion } from "framer-motion";

export default function Footer({
  coupleNameEn,
}: {
  coupleNameEn: string;
}) {
  return (
    <footer className="mx-auto mt-20 w-full max-w-3xl pb-16 text-center">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="rounded-3xl border border-white/60 bg-white/30 px-5 py-8 shadow-[0_20px_60px_rgba(25,63,157,0.12)] backdrop-blur-xl"
      >
        <p
          className="arabic-name text-3xl leading-[1.9] text-[#173d98] sm:text-4xl"
          dir="rtl"
        >
          وجودكم يزيد فرحتنا، ودعاؤكم أجمل هدية لنا 🤍
        </p>

        <div className="mx-auto my-6 flex items-center justify-center gap-4">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#6ca3ff]" />
          <span className="h-3 w-3 rounded-full bg-[#62a2ff]" />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#6ca3ff]" />
        </div>

        <p className="mx-auto max-w-xl font-serif text-xl leading-8 text-[#244aa4]/85 sm:text-2xl">
          Your presence will make our day even more special.
        </p>

        <p className="mt-6 font-serif text-2xl text-[#173d98]">
          {coupleNameEn}
        </p>
      </motion.div>
    </footer>
  );
}