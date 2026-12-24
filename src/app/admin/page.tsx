"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import AnalyticsPanel from "@/components/admin/AnalyticsPanel";
import {
  Eye,
  EyeOff,
  MessageSquare,
  RefreshCcw,
  Save,
  Settings,
  Trash2,
  Upload,
  X,
  Download,
} from "lucide-react";

type AdminMessage = {
  id: string;
  name: string;
  message: string;
  owner_token: string;
  is_visible: boolean;
  created_at: string;
};

type InvitationSettings = {
  groom_name_en: string;
  bride_name_en: string;
  groom_name_ar: string;
  bride_name_ar: string;
  quran_verse: string;
  intro_title: string;
  intro_subtitle: string;
  invitation_text: string;
  arabic_invitation_text: string;
  love_quote_ar: string;
  event_date: string;
  event_time: string;
  venue_name: string;
  maps_link: string;
  couple_image_url: string;
  audio_url: string;
  audio_start_time: number;
  theme: string;
};

type ModalState =
  | null
  | {
      type: "confirm";
      title: string;
      message: string;
      confirmText: string;
      danger?: boolean;
      onConfirm: () => Promise<void> | void;
    }
  | {
      type: "notice";
      title: string;
      message: string;
      tone: "success" | "error";
    };

const emptySettings: InvitationSettings = {
  groom_name_en: "",
  bride_name_en: "",
  groom_name_ar: "",
  bride_name_ar: "",
  quran_verse: "",
  intro_title: "",
  intro_subtitle: "",
  invitation_text: "",
  arabic_invitation_text: "",
  love_quote_ar: "",
  event_date: "",
  event_time: "",
  venue_name: "",
  maps_link: "",
  couple_image_url: "/images/couple.png",
  audio_url: "/audio/wedding.mp3",
  audio_start_time: 0,
  theme: "royal-blue",
};

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<
    "settings" | "messages" | "analytics"
  >("settings");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [settingsData, setSettingsData] =
    useState<InvitationSettings>(emptySettings);
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [newMessageAlert, setNewMessageAlert] = useState<AdminMessage | null>(
    null,
  );

  function showNotice(
    title: string,
    message: string,
    tone: "success" | "error",
  ) {
    setModal({ type: "notice", title, message, tone });
  }

  const loadMessages = useCallback(async () => {
    const response = await fetch("/api/admin/messages");

    if (response.ok) {
      const data = await response.json();
      setMessages(data.messages);
      setIsLoggedIn(true);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    const response = await fetch("/api/admin/settings");

    if (response.ok) {
      const data = await response.json();
      setSettingsData({
        ...emptySettings,
        ...data.settings,
      });
      setIsLoggedIn(true);
    }
  }, []);

  async function login() {
    setIsLoading(true);

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      showNotice("Login failed", "Wrong admin password.", "error");
      setIsLoading(false);
      return;
    }

    await Promise.all([loadMessages(), loadSettings()]);
    setIsLoggedIn(true);
    setIsLoading(false);
  }

  function playNotification() {
    const audioContext = new AudioContext();

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      1320,
      audioContext.currentTime + 0.12,
    );

    gainNode.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.22,
      audioContext.currentTime + 0.02,
    );
    gainNode.gain.exponentialRampToValueAtTime(
      0.0001,
      audioContext.currentTime + 0.35,
    );

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.36);
  }

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      const response = await fetch("/api/admin/me");

      if (!response.ok) return;

      const data = await response.json();

      if (data.authenticated) {
        setRole(data.role ?? null);
        await Promise.all([loadMessages(), loadSettings()]);
        setIsLoggedIn(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadMessages, loadSettings]);

  useEffect(() => {
    if (!isLoggedIn) return;

    const channel = supabase
      .channel("admin-messages-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "guest_messages",
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const message = payload.new as AdminMessage;

            setNewMessageAlert(message);

            setTimeout(() => {
              setNewMessageAlert(null);
            }, 5000);

            playNotification();
          }

          void loadMessages();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [isLoggedIn, loadMessages]);

  async function saveSettings() {
    setIsSavingSettings(true);

    const response = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(settingsData),
    });

    if (response.ok) {
      const data = await response.json();
      setSettingsData({
        ...emptySettings,
        ...data.settings,
      });
      showNotice(
        "Saved",
        "Invitation settings updated successfully.",
        "success",
      );
    } else {
      const data = await response.json();
      showNotice("Error", data.error || "Failed to save settings.", "error");
    }

    setIsSavingSettings(false);
  }

  async function toggleVisibility(id: string, currentValue: boolean) {
    const nextValue = !currentValue;

    const response = await fetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ is_visible: nextValue }),
    });

    if (!response.ok) {
      const data = await response.json();
      showNotice("Error", data.error || "Failed to update message.", "error");
      return;
    }

    setMessages((currentMessages) =>
      currentMessages.map((message) =>
        message.id === id ? { ...message, is_visible: nextValue } : message,
      ),
    );

    showNotice(
      nextValue ? "Message shown" : "Message hidden",
      nextValue
        ? "The message is now visible on the invitation."
        : "The message is now hidden from the invitation.",
      "success",
    );
  }

  function requestDeleteMessage(id: string) {
    setModal({
      type: "confirm",
      title: "Delete message?",
      message: "This message will be permanently deleted.",
      confirmText: "Delete",
      danger: true,
      onConfirm: async () => {
        const response = await fetch(`/api/admin/messages/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          showNotice("Error", "Failed to delete message.", "error");
          return;
        }

        setMessages((currentMessages) =>
          currentMessages.filter((message) => message.id !== id),
        );

        showNotice("Deleted", "Message deleted successfully.", "success");
      },
    });
  }

  function requestDeleteAllMessages() {
    setModal({
      type: "confirm",
      title: "Delete all messages?",
      message: "This will permanently delete every guest message.",
      confirmText: "Delete All",
      danger: true,
      onConfirm: async () => {
        const response = await fetch("/api/admin/messages", {
          method: "DELETE",
        });

        if (!response.ok) {
          showNotice("Error", "Failed to delete all messages.", "error");
          return;
        }

        setMessages([]);
        showNotice("Deleted", "All messages deleted successfully.", "success");
      },
    });
  }

  function updateSettingsField<K extends keyof InvitationSettings>(
    key: K,
    value: InvitationSettings[K],
  ) {
    setSettingsData((current) => ({
      ...current,
      [key]: value,
    }));
  }
  if (!isLoggedIn) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#eef6ff] px-4 text-[#173d98]">
        <AdminModal modal={modal} setModal={setModal} />

        <motion.form
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          onSubmit={(event) => {
            event.preventDefault();
            void login();
          }}
          className="w-full max-w-md rounded-3xl border border-white/70 bg-white/45 p-6 text-center shadow-2xl backdrop-blur-xl"
        >
          <h1 className="font-serif text-4xl">Admin Dashboard</h1>

          <p className="mt-3 text-[#244aa4]/70">
            Enter your admin password to manage the invitation.
          </p>

          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Admin password"
            className="mt-6 w-full rounded-2xl border border-white/70 bg-white/70 px-5 py-4 outline-none"
          />

          <button className="mt-5 w-full cursor-pointer rounded-sm bg-[#173d98] px-6 py-4 font-serif text-xl text-white shadow-xl">
            {isLoading ? "Checking..." : "Login"}
          </button>
        </motion.form>
      </main>
    );
  }

  function exportMessagesCsv() {
    const headers = ["Name", "Message", "Visible", "Created At"];

    const rows = messages.map((item) => [
      item.name,
      item.message,
      item.is_visible ? "Visible" : "Hidden",
      new Date(item.created_at).toLocaleString(),
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "wedding-messages.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function logout() {
    await fetch("/api/admin/logout", {
      method: "POST",
    });

    setPassword("");
    setIsLoggedIn(false);
    setMessages([]);
    setSettingsData(emptySettings);
  }

  return (
    <>
      {newMessageAlert && (
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed right-5 top-5 z-[9999] w-[340px] rounded-3xl border border-white/60 bg-white/95 p-5 shadow-2xl backdrop-blur-xl"
        >
          <p className="font-serif text-xl text-[#173d98]">
            💌 New Guest Message
          </p>

          <p className="mt-3 font-semibold">{newMessageAlert.name}</p>

          <p className="mt-2 text-sm text-[#244aa4]/80 line-clamp-3">
            {newMessageAlert.message}
          </p>
        </motion.div>
      )}
      <main className="min-h-dvh bg-[#eef6ff] px-4 py-8 text-[#173d98] sm:px-6">
        <AdminModal modal={modal} setModal={setModal} />

        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl">Wedding Admin</h1>
              <p className="mt-2 text-[#244aa4]/70">
                Manage invitation content and guest messages.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <TabButton
                active={activeTab === "settings"}
                onClick={() => setActiveTab("settings")}
                icon={<Settings size={18} />}
                label="Settings"
              />

              <TabButton
                active={activeTab === "messages"}
                onClick={() => setActiveTab("messages")}
                icon={<MessageSquare size={18} />}
                label="Messages"
              />

              <TabButton
                active={activeTab === "analytics"}
                onClick={() => setActiveTab("analytics")}
                icon={<Eye size={18} />}
                label="Analytics"
              />

              {role === "demo" && (
                <span className="rounded-full bg-amber-400 px-4 py-3 text-sm font-bold text-amber-950">
                  Demo mode — changes reset daily
                </span>
              )}

              <button
                onClick={async () => {
                  await fetch("/api/admin/reset", { method: "POST" });
                  window.location.reload();
                }}
                className="cursor-pointer rounded-full bg-slate-700 px-4 py-3 text-white shadow transition hover:scale-105"
              >
                Reset demo
              </button>

              <button
                onClick={logout}
                className="cursor-pointer rounded-full bg-red-500 px-4 py-3 text-white shadow transition hover:scale-105"
              >
                Logout
              </button>
            </div>
          </div>

          {activeTab === "analytics" ? (
            <AnalyticsPanel password={password} />
          ) : activeTab === "messages" ? (
            <section className="mt-8">
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => loadMessages()}
                  className="flex cursor-pointer items-center gap-2 rounded-full bg-white/60 px-4 py-3 shadow transition hover:scale-105"
                >
                  <RefreshCcw size={18} />
                  Refresh
                </button>

                <button
                  onClick={exportMessagesCsv}
                  className="flex cursor-pointer items-center gap-2 rounded-full bg-white/60 px-4 py-3 shadow transition hover:scale-105"
                >
                  <Download size={18} />
                  Export CSV
                </button>

                <button
                  onClick={requestDeleteAllMessages}
                  className="flex cursor-pointer items-center gap-2 rounded-full bg-red-500 px-4 py-3 text-white shadow transition hover:scale-105"
                >
                  <Trash2 size={18} />
                  Delete All
                </button>
              </div>

              <div className="mt-6 grid gap-4">
                {messages.length === 0 ? (
                  <div className="rounded-3xl bg-white/45 p-8 text-center shadow">
                    No messages yet.
                  </div>
                ) : (
                  messages.map((item) => (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-3xl border border-white/70 bg-white/45 p-5 shadow-xl backdrop-blur-xl"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <h2 className="font-serif text-2xl">{item.name}</h2>

                            <span
                              className={`rounded-full px-3 py-1 text-xs ${
                                item.is_visible
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {item.is_visible ? "Visible" : "Hidden"}
                            </span>
                          </div>

                          <p className="mt-1 text-sm text-[#244aa4]/60">
                            {new Date(item.created_at).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              toggleVisibility(item.id, item.is_visible)
                            }
                            className="cursor-pointer rounded-full bg-white/70 p-3 shadow transition hover:scale-105"
                            title={item.is_visible ? "Hide" : "Show"}
                          >
                            {item.is_visible ? (
                              <EyeOff size={18} />
                            ) : (
                              <Eye size={18} />
                            )}
                          </button>

                          <button
                            onClick={() => requestDeleteMessage(item.id)}
                            className="cursor-pointer rounded-full bg-red-500 p-3 text-white shadow transition hover:scale-105"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>

                      <p className="mt-5 leading-8 text-[#244aa4]/85">
                        {item.message}
                      </p>
                    </motion.article>
                  ))
                )}
              </div>
            </section>
          ) : (
            <section className="mt-8 rounded-3xl border border-white/70 bg-white/45 p-5 shadow-2xl backdrop-blur-xl sm:p-7">
              <div className="grid gap-5 sm:grid-cols-2">
                <AdminInput
                  label="Groom Name English"
                  value={settingsData.groom_name_en}
                  onChange={(value) =>
                    updateSettingsField("groom_name_en", value)
                  }
                />

                <AdminInput
                  label="Bride Name English"
                  value={settingsData.bride_name_en}
                  onChange={(value) =>
                    updateSettingsField("bride_name_en", value)
                  }
                />

                <AdminInput
                  label="Groom Name Arabic"
                  value={settingsData.groom_name_ar}
                  onChange={(value) =>
                    updateSettingsField("groom_name_ar", value)
                  }
                />

                <AdminInput
                  label="Bride Name Arabic"
                  value={settingsData.bride_name_ar}
                  onChange={(value) =>
                    updateSettingsField("bride_name_ar", value)
                  }
                />

                <AdminInput
                  label="Intro Title"
                  value={settingsData.intro_title}
                  onChange={(value) =>
                    updateSettingsField("intro_title", value)
                  }
                />

                <AdminInput
                  label="Intro Subtitle"
                  value={settingsData.intro_subtitle}
                  onChange={(value) =>
                    updateSettingsField("intro_subtitle", value)
                  }
                />

                <AdminInput
                  label="Event Date"
                  type="date"
                  value={settingsData.event_date}
                  onChange={(value) => updateSettingsField("event_date", value)}
                />

                <AdminInput
                  label="Event Time"
                  type="time"
                  value={settingsData.event_time}
                  onChange={(value) => updateSettingsField("event_time", value)}
                />

                <AdminInput
                  label="Venue Name"
                  value={settingsData.venue_name}
                  onChange={(value) => updateSettingsField("venue_name", value)}
                />

                <AdminInput
                  label="Google Maps Link"
                  value={settingsData.maps_link}
                  onChange={(value) => updateSettingsField("maps_link", value)}
                />

                <AdminInput
                  label="Audio Start Time Seconds"
                  type="number"
                  value={String(settingsData.audio_start_time)}
                  onChange={(value) =>
                    updateSettingsField("audio_start_time", Number(value))
                  }
                />

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#244aa4]/80">
                    Theme
                  </label>

                  <select
                    value={settingsData.theme}
                    onChange={(event) =>
                      updateSettingsField("theme", event.target.value)
                    }
                    className="w-full rounded-2xl border border-white/70 bg-white/70 px-4 py-3 outline-none"
                  >
                    <option value="royal-blue">Royal Blue</option>
                    <option value="rose-gold">Rose Gold</option>
                    <option value="emerald">Emerald</option>
                    <option value="midnight">Midnight Black</option>
                    <option value="lavender">Lavender</option>
                  </select>
                </div>

                <MediaUpload
                  label="Couple Image"
                  type="image"
                  currentUrl={settingsData.couple_image_url}
                  password={password}
                  onUploaded={(url) =>
                    updateSettingsField("couple_image_url", url)
                  }
                  onNotice={showNotice}
                />

                <MediaUpload
                  label="Wedding Music"
                  type="audio"
                  currentUrl={settingsData.audio_url}
                  password={password}
                  onUploaded={(url) => updateSettingsField("audio_url", url)}
                  onNotice={showNotice}
                />
              </div>

              <div className="mt-5 grid gap-5">
                <AdminTextarea
                  label="Quran Verse"
                  value={settingsData.quran_verse}
                  onChange={(value) =>
                    updateSettingsField("quran_verse", value)
                  }
                />

                <AdminTextarea
                  label="Invitation Text English"
                  value={settingsData.invitation_text}
                  onChange={(value) =>
                    updateSettingsField("invitation_text", value)
                  }
                />

                <AdminTextarea
                  label="Arabic Invitation Text"
                  value={settingsData.arabic_invitation_text}
                  onChange={(value) =>
                    updateSettingsField("arabic_invitation_text", value)
                  }
                />

                <AdminTextarea
                  label="Love Quote Arabic"
                  value={settingsData.love_quote_ar}
                  onChange={(value) =>
                    updateSettingsField("love_quote_ar", value)
                  }
                />
              </div>

              <button
                onClick={saveSettings}
                disabled={isSavingSettings}
                className="mt-7 flex w-full cursor-pointer items-center justify-center gap-3 rounded-sm bg-[#173d98] px-6 py-4 font-serif text-xl text-white shadow-xl transition hover:scale-[1.01] disabled:opacity-60"
              >
                <Save size={20} />
                {isSavingSettings ? "Saving..." : "Save Settings"}
              </button>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-3 shadow transition ${
        active ? "bg-[#173d98] text-white" : "bg-white/60 text-[#173d98]"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function AdminInput({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#244aa4]/80">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-white/70 bg-white/70 px-4 py-3 outline-none"
      />
    </div>
  );
}

function AdminTextarea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#244aa4]/80">
        {label}
      </label>

      <textarea
        rows={4}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-white/70 bg-white/70 px-4 py-3 outline-none"
      />
    </div>
  );
}

function MediaUpload({
  label,
  type,
  currentUrl,
  onUploaded,
  onNotice,
}: {
  label: string;
  type: "image" | "audio";
  currentUrl: string;
  password: string;
  onUploaded: (url: string) => void;
  onNotice: (title: string, message: string, tone: "success" | "error") => void;
}) {
  const [isUploading, setIsUploading] = useState(false);

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setIsUploading(true);

    try {
      const formData = new FormData();

      formData.append("file", file);
      formData.append("type", type);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      onUploaded(data.url);

      onNotice("Upload Complete", `${label} uploaded successfully.`, "success");
    } catch (error) {
      onNotice(
        "Upload Failed",
        error instanceof Error ? error.message : "Unknown error",
        "error",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-white/70 bg-white/55 p-4">
      <p className="text-sm font-medium text-[#244aa4]/80">{label}</p>

      {type === "image" && currentUrl.trim() !== "" && (
        <div className="relative mt-3 h-40 w-full overflow-hidden rounded-2xl">
          <Image
            src={currentUrl}
            alt={label}
            fill
            sizes="100vw"
            className="object-cover"
            unoptimized
          />
        </div>
      )}

      {type === "audio" && currentUrl.trim() !== "" && (
        <audio className="mt-3 w-full" src={currentUrl} controls />
      )}

      <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#173d98] px-4 py-3 text-white shadow">
        <Upload size={18} />
        {isUploading ? "Uploading..." : "Choose File"}

        <input
          type="file"
          accept={type === "image" ? "image/*" : "audio/*"}
          onChange={handleUpload}
          className="hidden"
        />
      </label>

      <p className="mt-2 break-all text-xs text-[#244aa4]/60">
        {currentUrl.trim() !== "" ? currentUrl : "No file selected yet"}
      </p>
    </div>
  );
}

function AdminModal({
  modal,
  setModal,
}: {
  modal: ModalState;
  setModal: (value: ModalState) => void;
}) {
  if (!modal) return null;

  async function handleConfirm() {
    if (modal?.type !== "confirm") return;

    await modal.onConfirm();
    setModal(null);
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/35 px-4 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0 }}
          className="w-full max-w-md rounded-3xl border border-white/70 bg-white p-6 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-serif text-2xl text-[#173d98]">
                {modal.title}
              </h3>

              <p className="mt-2 text-[#244aa4]/75">{modal.message}</p>
            </div>

            <button
              onClick={() => setModal(null)}
              className="cursor-pointer rounded-full p-2 transition hover:bg-gray-100"
            >
              <X size={18} />
            </button>
          </div>

          {modal.type === "notice" ? (
            <button
              onClick={() => setModal(null)}
              className={`mt-6 w-full cursor-pointer rounded-2xl px-5 py-3 text-white ${
                modal.tone === "success" ? "bg-green-600" : "bg-red-500"
              }`}
            >
              OK
            </button>
          ) : (
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setModal(null)}
                className="flex-1 cursor-pointer rounded-2xl bg-gray-200 px-5 py-3"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirm}
                className={`flex-1 cursor-pointer rounded-2xl px-5 py-3 text-white ${
                  modal.danger ? "bg-red-500" : "bg-[#173d98]"
                }`}
              >
                {modal.confirmText}
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
