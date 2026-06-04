"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { InvitationSettings } from "@/types/settings";

export function useInvitationSettings() {
  const [settings, setSettings] = useState<InvitationSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const versionRef = useRef<number | null>(null);

  async function fetchSettings() {
    const response = await fetch("/api/settings", {
      cache: "no-store",
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("Settings API failed:", response.status, text);
      return null;
    }

    const data = await response.json();
    return data.settings as InvitationSettings;
  }

  const loadSettings = useCallback(async () => {
    try {
      const nextSettings = await fetchSettings();

      if (!nextSettings) return;

      versionRef.current = nextSettings.settings_version;
      setSettings(nextSettings);
    } catch (error) {
      console.error("Failed to load settings:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const checkForUpdates = useCallback(async () => {
    try {
      const nextSettings = await fetchSettings();

      if (!nextSettings) return;

      if (versionRef.current === null) {
        versionRef.current = nextSettings.settings_version;
        return;
      }

      if (nextSettings.settings_version !== versionRef.current) {
        versionRef.current = nextSettings.settings_version;
        setIsUpdating(true);
        setSettings(nextSettings);

        window.setTimeout(() => {
          setIsUpdating(false);
        }, 1100);
      }
    } catch (error) {
      console.error("Failed to check settings updates:", error);
    }
  }, []);

  useEffect(() => {
    const initialLoadTimer = window.setTimeout(() => {
      void loadSettings();
    }, 0);

    const interval = window.setInterval(() => {
      void checkForUpdates();
    }, 7000);

    return () => {
      window.clearTimeout(initialLoadTimer);
      window.clearInterval(interval);
    };
  }, [loadSettings, checkForUpdates]);

  return {
    settings,
    loading,
    isUpdating,
    reload: loadSettings,
  };
}
