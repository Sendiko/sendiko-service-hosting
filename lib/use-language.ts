"use client";

import { useSyncExternalStore } from "react";

export type Language = "id" | "en";

const STORAGE_KEY = "sendiko_lang";
const EVENT_NAME = "sendiko-lang-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT_NAME, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT_NAME, callback);
  };
}

function getSnapshot(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "id") return saved;
  } catch {}
  return "id";
}

function getServerSnapshot(): Language {
  return "id";
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function setLanguage(lang: Language) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
    window.dispatchEvent(new Event(EVENT_NAME));
  }

  return { language, isId: language === "id", setLanguage };
}
