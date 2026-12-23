"use client";

import { useEffect } from "react";

export function PwaRegistration() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") {
      void navigator.serviceWorker.getRegistrations().then((registrations) =>
        registrations
          .filter((registration) => new URL(registration.scope).origin === window.location.origin)
          .forEach((registration) => void registration.unregister()),
      );
      void caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("map-demo-")).map((key) => caches.delete(key))));
      return;
    }
    void navigator.serviceWorker.register("/sw.js").catch(() => {
      // The page stays usable online when service worker registration is unavailable.
    });
  }, []);
  return null;
}
