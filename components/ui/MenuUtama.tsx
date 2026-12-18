"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Ikon, { type NamaIkon } from "@/components/ui/Ikon";
import { useLini } from "@/components/LiniContext";

export type SubMenu = { id: string; label: string; href: string; ikon: NamaIkon };
export type ItemMenu = { id: string; label: string; ikon: NamaIkon; href?: string; anak?: SubMenu[] };

/** Menambahkan pilihan company ke alamat supaya ikut terbawa saat berpindah menu. */
function useHrefCompany() {
  const company = useSearchParams().get("company");
  const { utamaId } = useLini();
  return (h: string) => (company && company !== utamaId ? `${h}${h.includes("?") ? "&" : "?"}company=${encodeURIComponent(company)}` : h);
}

/**
 * Baris menu utama. Menu yang punya sub-menu (Aset, Liabilitas, Ekuitas) membuka pop over ke bawah;
 * menu lain langsung berpindah halaman. Pop over tertutup bila klik di luar, tekan Esc, atau pindah halaman.
 */
export default function MenuUtama({ item, aktif, jumlahPerluReview }: { item: ItemMenu[]; aktif: string; jumlahPerluReview: number }) {
  const ref = useRef<HTMLElement>(null);
  const href = useHrefCompany();
  const path = usePathname();
  const query = useSearchParams().toString();
  const tab = useSearchParams().get("tab");
  const lokasi = `${path}?${query}`;
  const [terbuka, setTerbuka] = useState<{ id: string; di: string } | null>(null);
  const buka = terbuka?.di === lokasi ? terbuka.id : null; // pindah halaman = otomatis tertutup

  useEffect(() => {
    if (!buka) return;
    const luar = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setTerbuka(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setTerbuka(null); };
    document.addEventListener("pointerdown", luar);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", luar); document.removeEventListener("keydown", esc); };
  }, [buka]);

  // Dua sub-menu Piutang berbagi halaman; dibedakan lewat parameter tab.
  const subAktif = (s: SubMenu) => s.id === aktif && (!s.href.startsWith("/piutang") || s.href.includes("tab=kertas") === (tab === "kertas"));
  const kelas = (ini: boolean) => `inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
    ini ? "bg-brand-soft text-brand ring-1 ring-brand/25" : "text-slate-600 hover:bg-canvas hover:text-ink"
  }`;

  return (
    <nav ref={ref} aria-label="Menu utama" className="no-print mb-6 flex flex-wrap gap-1 rounded-2xl border border-line bg-surface p-2">
      {item.map((m, i) => {
        const ini = m.id === aktif || !!m.anak?.some((s) => s.id === aktif);
        return (
          <div key={m.id} className="relative min-w-[150px] flex-1">
            {m.anak ? (
              <button type="button" className={kelas(ini)} aria-expanded={buka === m.id} onClick={() => setTerbuka(buka === m.id ? null : { id: m.id, di: lokasi })}>
                <Ikon nama={m.ikon} className="h-[18px] w-[18px]" />
                <span className="text-sm font-semibold">{m.label}</span>
                <Ikon nama="chevron" className={`h-3.5 w-3.5 transition-transform ${buka === m.id ? "-rotate-90" : "rotate-90"}`} />
              </button>
            ) : (
              <Link href={href(m.href!)} aria-current={ini ? "page" : undefined} className={kelas(ini)}>
                <Ikon nama={m.ikon} className="h-[18px] w-[18px]" />
                {m.label}
                {m.id === "jurnal-umum" && jumlahPerluReview > 0 && (
                  <span className="ml-0.5 min-w-[20px] rounded-full bg-red-600 px-1.5 text-center text-[11px] font-bold leading-5 text-white">{jumlahPerluReview}</span>
                )}
              </Link>
            )}
            {m.anak && buka === m.id && (
              <ul aria-label={m.label} className={`absolute top-full z-30 mt-2 max-h-[70vh] w-full min-w-[240px] overflow-y-auto ${i >= item.length - 2 ? "right-0" : "left-0"} rounded-xl border border-line bg-surface p-1.5 shadow-card`}>
                {m.anak.map((s) => (
                  <li key={s.label}>
                    <Link href={href(s.href)} onClick={() => setTerbuka(null)} aria-current={subAktif(s) ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${subAktif(s) ? "bg-brand-soft text-brand" : "text-slate-600 hover:bg-canvas hover:text-ink"}`}>
                      <Ikon nama={s.ikon} className="h-4 w-4" />
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
