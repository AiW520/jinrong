"use client";
import { usePreferences } from "@/lib/preferences";

export function SettingsPanel() {
  const { colors, setColors } = usePreferences();
  return (
    <section className="hero-card">
      <h2>涨跌颜色</h2>
      <p>用于行情卡片的涨跌幅显示。</p>
      <label htmlFor="colors">配色习惯 </label>
      <select
        id="colors"
        value={colors}
        onChange={(e) => setColors(e.target.value as "cn" | "global")}
      >
        <option value="cn">中国市场：红涨绿跌</option>
        <option value="global">国际市场：绿涨红跌</option>
      </select>
      <p className="muted">偏好保存在当前浏览器。</p>
    </section>
  );
}
