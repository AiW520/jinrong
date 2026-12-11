"use client";

import { usePathname } from "next/navigation";
import { Navigation } from "@/components/navigation";

export function AppFrame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="app-frame">
      <Navigation />
      <main className={path === "/" ? "terminal-main" : "content"}>
        {children}
      </main>
    </div>
  );
}
