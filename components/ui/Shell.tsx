// Shell dan primitif tampilan bersama untuk seluruh halaman finance.
//
// Dipakai oleh semua halaman supaya terbaca sebagai satu aplikasi satu halaman
// dengan bilah menu di atas.
//
// Semuanya presentasional (tanpa hook, tanpa state), jadi tidak perlu
// "use client" dan aman dirender dari komponen server maupun klien.
import { Suspense, type ReactNode } from "react";
import SidebarPengaturan from "@/components/ui/SidebarPengaturan";
import Ikon, { type NamaIkon } from "@/components/ui/Ikon";
import MenuUtama, { type ItemMenu } from "@/components/ui/MenuUtama";
import PilihCompany from "@/components/PilihCompany";
import Merek from "@/components/ui/Merek";
import GerbangCompany from "@/components/GerbangCompany";
import AkunSaya from "@/components/AkunSaya";

export type MenuAktif = "beranda" | "jurnal-umum" | "ringkasan-aset" | "kas-bank" | "piutang" | "persediaan" | "aset" | "ringkasan-liabilitas" | "hutang" | "faktur" | "ringkasan-ekuitas" | "ekuitas" | "arsip" | "pengaturan";

// Menu utama mengikuti persamaan neraca: Aset = Liabilitas + Ekuitas. Fitur rinci menjadi sub-menu (pop over ke bawah).
// "beranda" = halaman Laporan Keuangan (id lama dipertahankan).
// Halaman yang punya dropdown bulan: dropdown lini usaha diletakkan di samping dropdown bulan, bukan di header.
const MENU_DENGAN_BULAN = new Set<string>(["beranda", "jurnal-umum", "ringkasan-aset", "ringkasan-liabilitas", "ringkasan-ekuitas", "ekuitas", "aset", "faktur", "hutang", "piutang"]);

const MENU: ItemMenu[] = [
  { id: "beranda", label: "Laporan Keuangan", href: "/", ikon: "dashboard" },
  { id: "jurnal-umum", label: "Jurnal Umum", href: "/jurnal-umum", ikon: "dokumen" },
  { id: "menu-aset", label: "Aset", ikon: "aset", anak: [
    { id: "ringkasan-aset", label: "Ringkasan", href: "/ringkasan/aset", ikon: "dashboard" },
    { id: "kas-bank", label: "Kas dan Bank", href: "/kas-bank", ikon: "bank" },
    { id: "piutang", label: "Piutang", href: "/piutang", ikon: "piutang" },
    { id: "persediaan", label: "Persediaan", href: "/persediaan", ikon: "dokumen" },
    { id: "piutang", label: "Proyek / PDP", href: "/piutang?tab=kertas", ikon: "laporan" },
    { id: "aset", label: "Daftar Aset", href: "/aset", ikon: "aset" },
  ] },
  { id: "menu-liabilitas", label: "Liabilitas", ikon: "hutang", anak: [
    { id: "ringkasan-liabilitas", label: "Ringkasan", href: "/ringkasan/liabilitas", ikon: "dashboard" },
    { id: "hutang", label: "Hutang", href: "/hutang", ikon: "hutang" },
    { id: "faktur", label: "Pajak (Faktur)", href: "/faktur", ikon: "faktur" },
  ] },
  { id: "menu-ekuitas", label: "Ekuitas", ikon: "laporan", anak: [
    { id: "ringkasan-ekuitas", label: "Ringkasan", href: "/ringkasan/ekuitas", ikon: "dashboard" },
    { id: "ekuitas", label: "Perubahan Ekuitas", href: "/ekuitas", ikon: "laporan" },
  ] },
  { id: "arsip", label: "Report Archive", href: "/arsip", ikon: "arsip" },
  { id: "pengaturan", label: "Pengaturan", href: "/pengaturan", ikon: "pengaturan" },
];

export function AppShell({
  aktif,
  judul,
  subjudul,
  aksi,
  jumlahPerluReview = 0,
  children,
}: {
  aktif: MenuAktif;
  judul: string;
  subjudul: string;
  aksi?: ReactNode;
  jumlahPerluReview?: number;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-5 py-4 md:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <Suspense fallback={null}><Merek /></Suspense>
          <span className="hidden h-9 w-px bg-line sm:block" />
          <div className="min-w-0">
            <h1 className="text-[24px] font-bold leading-tight tracking-[-0.03em] text-ink">{judul}</h1>
            <p className="mt-0.5 text-sm text-ink-soft">{subjudul}</p>
          </div>
        </div>
        <div className="no-print flex flex-wrap items-center gap-3">
          {!MENU_DENGAN_BULAN.has(aktif) && <Suspense fallback={null}><PilihCompany /></Suspense>}
          {aksi}
          <AkunSaya />
        </div>
      </header>

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <Suspense fallback={null}>
            <MenuUtama item={MENU} aktif={aktif} jumlahPerluReview={jumlahPerluReview} />
            <div className={aktif === "pengaturan" ? "flex flex-col gap-6 lg:flex-row" : undefined}>
              {aktif === "pengaturan" && <SidebarPengaturan />}
              <div className="min-w-0 flex-1">
                <GerbangCompany menu={aktif}>{children}</GerbangCompany>
              </div>
            </div>
          </Suspense>
        </div>
        <footer className="no-print px-8 pb-5 text-center text-[11px] italic text-slate-400">
          Sistem pembukuan multi lini bisnis
        </footer>
      </main>
    </div>
  );
}

export function SectionCard({
  judul,
  ikon,
  aksi,
  className = "",
  children,
}: {
  judul?: string;
  ikon?: NamaIkon;
  aksi?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const adaHeader = Boolean(judul || aksi);

  return (
    // overflow-hidden supaya garis pemisah header bisa selebar kartu tanpa
    // melewati sudut membulatnya.
    <section className={`overflow-hidden rounded-card bg-surface shadow-card ${className}`}>
      {adaHeader && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 pb-4 pt-5">
            {judul ? (
              <h2 className="flex items-center gap-2 text-[17px] font-bold tracking-[-0.01em] text-ink">
                {ikon && <Ikon nama={ikon} className="h-5 w-5 shrink-0 text-brand" />}
                {judul}
              </h2>
            ) : (
              <span />
            )}
            {aksi}
          </div>
          {/* Garis rambut selebar kartu — pemisah header dan isi, seperti kartu SIGMA. */}
          <div className="border-b border-line" />
        </>
      )}
      <div className="px-6 py-5">{children}</div>
    </section>
  );
}

export type NadaTile = "netral" | "biru" | "hijau" | "merah";

const NADA: Record<NadaTile, string> = {
  netral: "bg-netral-soft",
  biru: "bg-brand-soft",
  hijau: "bg-good-soft",
  merah: "bg-bad-soft",
};

// SIGMA mewarnai angkanya sesuai nada tile, bukan selalu gelap — jadi satu
// deret tile langsung terbaca: TOTAL netral, MASUK merah, SELESAI hijau.
const WARNA_ANGKA: Record<NadaTile, string> = {
  netral: "text-ink",
  biru: "text-brand",
  hijau: "text-emerald-600",
  merah: "text-red-600",
};

export function StatTile({
  judul,
  nilai,
  nada = "netral",
  ukuran = "besar",
  ikon,
  catatan,
}: {
  judul: string;
  nilai: string;
  nada?: NadaTile;
  ukuran?: "besar" | "sedang";
  ikon?: NamaIkon;
  catatan?: string;
}) {
  return (
    // Tanpa shadow: SIGMA memakai blok bertinta rata, bukan kartu melayang.
    <article className={`rounded-xl px-5 py-7 ${NADA[nada]}`}>
      <div
        className={`text-center font-bold leading-tight tabular-nums ${WARNA_ANGKA[nada]} ${
          ukuran === "besar"
            ? "text-[38px] tracking-[-0.045em]"
            : "text-[26px] tracking-[-0.02em]"
        }`}
      >
        {nilai}
      </div>
      <div className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
        {ikon && <Ikon nama={ikon} className="h-3.5 w-3.5 shrink-0" />}
        {judul}
      </div>
      {catatan && (
        <div className="mt-2 text-center text-xs text-ink-soft">{catatan}</div>
      )}
    </article>
  );
}

export function BarisKosong({ pesan }: { pesan: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-canvas px-4 py-12 text-center text-sm text-ink-soft">
      {pesan}
    </div>
  );
}
