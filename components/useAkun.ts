"use client";

import { useEffect, useState } from "react";

export type AkunUi = { username: string; nama: string; peran: "ADMIN" | "PENCATAT" };

export function useAkun(): AkunUi | null {
  const [akun, setAkun] = useState<AkunUi | null>(null);
  useEffect(() => {
    let batal = false;
    fetch("/api/auth/saya").then((r) => (r.ok ? r.json() : null)).then((a) => { if (!batal) setAkun(a as AkunUi | null); }).catch(() => {});
    return () => { batal = true; };
  }, []);
  return akun;
}
