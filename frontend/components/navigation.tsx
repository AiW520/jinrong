"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { modules } from "@/lib/modules";
import { useEffect, useState } from "react";

export function Navigation() {
  const path = usePathname();
  const [clock, setClock] = useState("--:--:--");
  useEffect(() => {
    const tick = () =>
      setClock(new Date().toLocaleTimeString("en-GB", { timeZone: "UTC" }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <header className="terminal-header">
      <Link className="terminal-brand" href="/" aria-label="MARKET RADAR 首页">
        <span className="radar-logo" aria-hidden="true">
          ◎
        </span>
        <span>
          MARKET RADAR<small>GLOBAL INTELLIGENCE TERMINAL</small>
        </span>
      </Link>
      <nav className="terminal-nav" aria-label="主要导航">
        {modules.map((item) => (
          <Link
            key={item.slug}
            href={"/" + item.slug}
            className={path === "/" + item.slug ? "selected" : ""}
            aria-current={path === "/" + item.slug ? "page" : undefined}
          >
            {item.title}
          </Link>
        ))}
      </nav>
      <div className="terminal-clock">
        <span className="local-dot" />
        LOCAL <time>{clock}</time>
        <span>UTC</span>
      </div>
    </header>
  );
}
