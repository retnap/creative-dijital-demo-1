"use client";
import { useEffect, useState } from "react";

export function useIstanbulTime(withSeconds = false) {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString("tr-TR", {
        timeZone: "Europe/Istanbul", hour12: false, hour: "2-digit", minute: "2-digit",
        ...(withSeconds ? { second: "2-digit" } : {}),
      });
    setT(fmt());
    const id = setInterval(() => setT(fmt()), withSeconds ? 1000 : 10000);
    return () => clearInterval(id);
  }, [withSeconds]);
  return t;
}
