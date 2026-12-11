import { notFound } from "next/navigation";
import { modules } from "@/lib/modules";
import { SettingsPanel } from "@/components/settings";

export default async function ModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const item = modules.find((entry) => entry.slug === module);
  if (!item) notFound();
  return (
    <>
      <header className="topbar">
        <div>
          <p className="eyebrow">{item.en.toUpperCase()}</p>
          <h1>{item.title}</h1>
        </div>
      </header>
      {module === "settings" ? (
        <SettingsPanel />
      ) : (
        <section className="state-card">
          <div className="state-icon">◷</div>
          <h2>功能尚未开放</h2>
          <p>{item.description}</p>
          <p className="muted">
            计划于 Sprint {item.sprint} 交付，当前暂无可用结果。
          </p>
        </section>
      )}
    </>
  );
}
