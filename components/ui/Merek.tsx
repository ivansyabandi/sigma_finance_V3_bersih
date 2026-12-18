import Link from "next/link";
import { ambilPengaturanLaporan } from "@/lib/pengaturan-laporan";

/** Singkatan nama perusahaan (dari Pengaturan › Identitas) sebagai merek di pojok kiri atas. */
export default async function Merek() {
  let nama = "";
  try { nama = (await ambilPengaturanLaporan()).namaPerusahaan; } catch { /* belum disiapkan */ }
  const singkat = nama.replace(/^(PT|CV|UD)\.?\s+/i, "").split(/\s+/).filter(Boolean).slice(0, 3).map((k) => k[0].toUpperCase()).join("") || "PB";
  return <Link href="/" title={nama || "Pembukuan"} aria-label={nama || "Pembukuan"} className="shrink-0 text-[26px] font-black leading-none tracking-[-0.06em] text-brand-deep">{singkat}</Link>;
}
