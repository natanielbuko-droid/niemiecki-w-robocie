"use client";

import { useEffect } from "react";
import { asset, PWA_ENABLED } from "@/lib/basePath";

/** Rejestruje service worker (offline + instalacja na telefonie) – tylko w wersji PWA. */
export function PwaSupport() {
  useEffect(() => {
    if (!PWA_ENABLED || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(asset("/sw.js"), { scope: asset("/") }).catch(() => {});
  }, []);
  return null;
}
