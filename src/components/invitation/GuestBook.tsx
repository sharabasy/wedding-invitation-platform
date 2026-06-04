"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, Trash2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { trackEvent } from "@/lib/analytics";

type GuestMessage = {
  id: string;
  name: string;
  message: string;
  owner_token: string;
  created_at: string;
};

type Notice = {
  title: string;
  message: string;
  tone: "error" | "success";
};

const OWNER_TOKEN_KEY = "wedding_guest_owner_token";
const MESSAGE_LIMIT_KEY = "wedding_last_message_time";
const MESSAGE_COOLDOWN = 30 * 1000;

function getOwnerToken() {
  if (typeof window === "undefined") return "";

  let token = localStorage.getItem(OWNER_TOKEN_KEY);

  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem(OWNER_TOKEN_KEY, token);
  }

  return token;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function GuestBook({
  groomName,
  brideName,
}: {
  groomName: string;
  brideName: string;
}) {
  const [messages, setMessages] = useState<GuestMessage[]>([]);
  const [ownerToken] = useState(() => getOwnerToken());
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  function showNotice(title: string, message: string, tone: "error" | "success") {
    setNotice({ title, message, tone });

    window.setTimeout(() => {
      setNotice(null);
    }, 3500);
  }

  const loadMessages = useCallback(async () => {
    const { data, error } = await supabase
      .from("guest_messages")
      .select("id, name, message, owner_token, created_at")
      .eq("is_visible", true)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setMessages(data);
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadMessages();
    }, 0);

    const channel = supabase
      .channel("guestbook-live-public")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "guest_messages",
        },
        () => {
          void loadMessages();
        },
      )
      .subscribe();

    const refreshInterval = window.setInterval(() => {
      void loadMessages();
    }, 5000);

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(refreshInterval);
      void supabase.removeChannel(channel);
    };
  }, [loadMessages]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanName = name.trim();
    const cleanMessage = message.trim();

    if (!cleanName) {
      showNotice("Name is required", "Please write your name before sending.", "error");
      return;
    }

    if (!cleanMessage) {
      showNotice("Message is required", "Please write a sweet message first.", "error");
      return;
    }

    const lastMessageTime = Number(localStorage.getItem(MESSAGE_LIMIT_KEY) || 0);
    const now = Date.now();
    const remainingSeconds = Math.ceil((MESSAGE_COOLDOWN - (now - lastMessageTime)) / 1000);

    if (lastMessageTime && now - lastMessageTime < MESSAGE_COOLDOWN) {
      showNotice(
        "Please wait",
        `You can send another message in ${remainingSeconds} seconds.`,
        "error",
      );
      return;
    }

    if (isSending) return;

    setIsSending(true);

    const { error } = await supabase.from("guest_messages").insert({
      name: cleanName,
      message: cleanMessage,
      owner_token: ownerToken,
    });

    if (!error) {
      localStorage.setItem(MESSAGE_LIMIT_KEY, String(Date.now()));
      void trackEvent("message_sent");

      setName("");
      setMessage("");
      showNotice("Sent", "Your message has been added successfully 🤍", "success");

      await loadMessages();
    } else {
      showNotice("Error", "Something went wrong. Please try again.", "error");
    }

    setIsSending(false);
  }

  async function deleteOwnMessage(id: string) {
    const targetMessage = messages.find((item) => item.id === id);

    if (!targetMessage || targetMessage.owner_token !== ownerToken) return;

    await supabase.rpc("delete_own_guest_message", {
      message_id: id,
      token: ownerToken,
    });

    await loadMessages();
  }

  return (
    <section className="relative mx-auto mt-16 w-full max-w-3xl">
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            className={`fixed left-1/2 top-5 z-[9999] w-[calc(100%-32px)] max-w-sm -translate-x-1/2 rounded-3xl border border-white/70 bg-white/90 p-4 text-left shadow-2xl backdrop-blur-xl ${
              notice.tone === "error" ? "text-red-600" : "text-[#173d98]"
            }`}
          >
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="absolute right-3 top-3 cursor-pointer rounded-full bg-white/80 p-1 text-[#173d98]"
            >
              <X size={15} />
            </button>

            <p className="font-serif text-xl">{notice.title}</p>
            <p className="mt-1 pr-6 text-sm text-[#244aa4]/75">{notice.message}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.4 }}
        transition={{ duration: 0.7 }}
        className="font-serif text-3xl text-[#173d98] sm:text-4xl"
      >
        Leave Your Wishes
      </motion.p>

      <p className="mx-auto mt-4 max-w-xl text-base leading-8 text-[#244aa4]/75 sm:text-lg">
        Write a sweet message for {groomName} & {brideName}.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-3xl border border-white/60 bg-white/35 p-5 shadow-[0_20px_60px_rgba(25,63,157,0.13)] backdrop-blur-xl sm:p-6"
      >
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name"
          className="w-full rounded-2xl border border-white/70 bg-white/55 px-5 py-4 text-[#173d98] outline-none placeholder:text-[#244aa4]/45 focus:border-[#173d98]/40"
        />

        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Your message"
          rows={4}
          className="mt-4 w-full resize-none rounded-2xl border border-white/70 bg-white/55 px-5 py-4 text-[#173d98] outline-none placeholder:text-[#244aa4]/45 focus:border-[#173d98]/40"
        />

        <p className="mt-3 text-sm text-[#244aa4]/60">
          To prevent spam, each guest can send one message every 30 seconds.
        </p>

        <motion.button
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.95 }}
          disabled={isSending}
          className="shine-button mt-5 flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-sm px-7 py-3 font-serif text-xl text-white shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="relative z-10 flex items-center gap-3">
            <Send size={18} />
            {isSending ? "Sending..." : "Send Wishes"}
          </span>
        </motion.button>
      </form>

      <div className="mt-8 max-h-[420px] space-y-4 overflow-y-auto rounded-3xl border border-white/60 bg-white/25 p-4 shadow-[0_20px_60px_rgba(25,63,157,0.1)] backdrop-blur-xl">
        {isLoading ? (
          <p className="py-8 text-[#244aa4]/65">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="py-8 text-[#244aa4]/65">No messages yet.</p>
        ) : (
          messages.map((item) => {
            const isOwnMessage = item.owner_token === ownerToken;

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="rounded-2xl border border-white/60 bg-white/45 p-4 text-left shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl text-[#173d98]">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[#244aa4]/55">
                      {formatDate(item.created_at)}
                    </p>
                  </div>

                  {isOwnMessage && (
                    <button
                      type="button"
                      onClick={() => deleteOwnMessage(item.id)}
                      className="cursor-pointer rounded-full bg-white/55 p-2 text-[#173d98]/60 transition hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                <p className="mt-4 leading-8 text-[#244aa4]/85">
                  {item.message}
                </p>
              </motion.article>
            );
          })
        )}
      </div>
    </section>
  );
}