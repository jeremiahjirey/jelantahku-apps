"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Sidebar } from "@/components/Sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const tanpaSidebar = pathname === "/login";

  return (
    <>
      {tanpaSidebar ? null : <Sidebar />}
      <div className="min-w-0 flex-1">{children}</div>
    </>
  );
}
