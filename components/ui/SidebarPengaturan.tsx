"use client";

import Link from "next/link";
import { Fragment } from "react";
import { useSearchParams } from "next/navigation";
import Ikon from "@/components/ui/Ikon";
import { BAGIAN } from "@/lib/menu-pengaturan";
import { useAkun } from "@/components/useAkun";

/** Navigasi samping halaman Pengaturan. Di layar sempit menjadi deretan tombol di atas isi halaman. */
export default function SidebarPengaturan() {
  const p = useSearchParams();
  const admin = useAkun()?.peran === "ADMIN";
  const company = p.get("company");
  const minta = p.get("bagian");
  const ada = BAGIAN.find((b) => b.id === minta);
  const aktif = ada ? ada.induk ?? ada.id : "akun"; // bagian anak menyorot menu induknya
  const ikut = company ? `&company=${encodeURIComponent(company)}` : "";
  return (
    <aside className="no-print shrink-0 lg:sticky lg:top-4 lg:w-60 lg:self-start">
      <nav aria-label="Menu pengaturan" className="flex flex-wrap gap-1 rounded-2xl border border-line bg-surface p-2 lg:flex-col lg:flex-nowrap">
        {BAGIAN.filter((b) => !b.induk && (admin || !b.admin)).map((b, i, tampil) => (
          <Fragment key={b.id}>
            {b.grup !== tampil[i - 1]?.grup && (
              <p className={`w-full px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft ${i ? "mt-2 border-t border-line pt-3" : "pt-1.5"}`}>{b.grup}</p>
            )}
            <Link href={`/pengaturan?bagian=${b.id}${ikut}`} aria-current={b.id === aktif ? "page" : undefined}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${b.id === aktif ? "bg-brand-soft text-brand ring-1 ring-brand/25" : "text-slate-600 hover:bg-canvas hover:text-ink"}`}>
              <Ikon nama={b.ikon} className="h-[18px] w-[18px] shrink-0" />
              {b.label}
            </Link>
          </Fragment>
        ))}
      </nav>
    </aside>
  );
}
