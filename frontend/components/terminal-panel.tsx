import type { ReactNode } from "react";

export function Panel({
  title,
  subtitle,
  action,
  className = "",
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={"terminal-panel " + className}>
      <header className="panel-heading">
        <h2>{title}</h2>
        {subtitle && <span>{subtitle}</span>}
        <div className="panel-action">{action}</div>
      </header>
      {children}
    </section>
  );
}
