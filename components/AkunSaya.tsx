"use client";

import { useAkun } from "@/components/useAkun";

/** Nama pengguna yang sedang masuk dan tombol Keluar (di header). */
export default function AkunSaya() {
  const akun = useAkun();
  if (!akun || akun.username === "lokal") return null; // mode tanpa login: tidak ada yang bisa "Keluar"
  async function keluar() {
    await fetch("/api/auth/keluar", { method: "POST" });
    window.location.assign("/masuk");
  }
  return (
    <span className="flex items-center gap-2 text-sm">
      <span className="text-ink-soft">{akun.nama} · {akun.peran === "ADMIN" ? "Admin" : "Pencatat"}</span>
      <button type="button" onClick={() => void keluar()} className="rounded-lg border border-line px-2.5 py-1.5 font-semibold hover:border-brand">Keluar</button>
    </span>
  );
}
