"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menu = [
  { label: "Dashboard", href: "/" },
  { label: "Warung", href: "/warung" },
  { label: "Harga", href: "/harga" },
  { label: "Jadwal Ambil", href: "/jadwal-ambil" },
  { label: "Verifikasi", href: "/verifikasi" },
  { label: "Pembayaran", href: "/pembayaran" },
  { label: "Rekonsiliasi", href: "/rekonsiliasi" },
  { label: "Laporan", href: "/laporan" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-primary text-white md:flex">
      <div className="border-b border-white/10 p-6">
        <p className="text-2xl font-bold">JelantahKu</p>
        <p className="mt-1 text-sm font-semibold text-secondary">
          Dashboard Admin
        </p>
      </div>

      <nav className="flex-1 space-y-1 p-4" aria-label="Menu utama">
        {menu.map((item) => {
          const aktif =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              className={
                aktif
                  ? "block rounded-md bg-white/10 px-4 py-2.5 text-sm font-semibold text-white"
                  : "block rounded-md px-4 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/5 hover:text-white"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <p className="p-6 text-xs leading-5 text-white/60">
        Fase 1 — pilot warung mitra
      </p>
    </aside>
  );
}
