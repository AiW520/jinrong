"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { fetchMarketOverview } from "@/lib/api";
import { usePreferences } from "@/lib/preferences";
import {
  instruments,
  formatPrice,
  formatChange,
  changeClass,
  localTime,
  type Candle,
} from "@/lib/terminal";
import { Panel } from "@/components/terminal-panel";
import { TerminalChart } from "@/components/terminal-chart";
import {
  demoCandles,
  demoQuotes,
  demoTimestamp,
  demoEvents,
  demoPolicyRates,
  demoCorrelations,
  demoStrength,
} from "@/lib/terminal-demo";

const rates = [
  { code: "US", bank: "美联储", currency: "USD" },
  { code: "EU", bank: "欧洲央行", currency: "EUR" },
  { code: "GB", bank: "英国央行", currency: "GBP" },
  { code: "JP", bank: "日本央行", currency: "JPY" },
  { code: "CH", bank: "瑞士央行", currency: "CHF" },
  { code: "CA", bank: "加拿大央行", currency: "CAD" },
  { code: "AU", bank: "澳洲联储", currency: "AUD" },
  { code: "CN", bank: "中国人民银行", currency: "CNY" },
];
const periods = ["1M", "3M", "6M", "1Y"] as const;
export function TerminalDashboard() {
  const [demo, setDemo] = useState(true);
  const query = useQuery({
    queryKey: ["overview"],
    queryFn: fetchMarketOverview,
    refetchInterval: 60000,
    retry: 1,
    enabled: !demo,
  });
  const { colors, setColors } = usePreferences();
  const [selected, setSelected] = useState("XAU/USD");
  const [period, setPeriod] = useState<(typeof periods)[number]>("3M");
  const [average, setAverage] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const expandButton = useRef<HTMLButtonElement>(null);
  const chartPanel = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("全部");
  const [calendarScope, setCalendarScope] = useState("全部");
  const [tableSort, setTableSort] = useState<"symbol" | "change">("symbol");
  const quotes = demo
    ? demoQuotes
    : query.isError
      ? []
      : (query.data?.quotes ?? []);
  const current = instruments.find((item) => item.symbol === selected)!;
  const currentQuote = quotes.find((item) => item.symbol === selected);
  const candles: Candle[] = demo
    ? demoCandles(selected).slice(
        -{ "1M": 22, "3M": 66, "6M": 126, "1Y": 252 }[period],
      )
    : [];
  const filtered = instruments.filter(
    (item) =>
      (category === "全部" || item.group === category) &&
      (item.symbol + item.name).toLowerCase().includes(search.toLowerCase()),
  );
  const tableRows = [...filtered].sort((a, b) =>
    tableSort === "symbol"
      ? a.symbol.localeCompare(b.symbol)
      : Number(
          quotes.find((q) => q.symbol === b.symbol)?.change_percent ??
            -Infinity,
        ) -
        Number(
          quotes.find((q) => q.symbol === a.symbol)?.change_percent ??
            -Infinity,
        ),
  );
  const state = demo
    ? "演示样本 · 非实时"
    : query.isPending
      ? "正在连接"
      : query.isError
        ? "数据连接异常"
        : quotes.length
          ? "记录已载入 · 非实时保证"
          : "等待行情同步";
  const quoteFor = (symbol: string) => quotes.find((q) => q.symbol === symbol);

  useEffect(() => {
    if (!expanded) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = chartPanel.current;
    panel?.focus();
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExpanded(false);
        expandButton.current?.focus();
      }
      if (event.key === "Tab") {
        const controls = panel?.querySelectorAll<HTMLElement>(
          "button:not(:disabled), [tabindex='0']",
        );
        if (!controls?.length) return;
        const first = controls[0],
          last = controls[controls.length - 1];
        if (
          event.shiftKey &&
          (document.activeElement === first || document.activeElement === panel)
        ) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", handler);
    };
  }, [expanded]);

  function exportQuotes() {
    const rows = filtered
      .map((item) => quoteFor(item.symbol))
      .filter((q) => q != null);
    if (!rows.length) return;
    const fields = [
      "symbol",
      "price",
      "change_percent",
      "currency",
      "source",
      "observed_at",
      "collected_at",
      "delay_status",
    ] as const;
    const escape = (value: unknown) => {
      const cell = String(value ?? "");
      const safe = /^[=+@\t\r-]/.test(cell) ? "'" + cell : cell;
      return '"' + safe.replaceAll('"', '""') + '"';
    };
    const csv = [
      fields.join(","),
      ...rows.map((q) => fields.map((k) => escape(q[k])).join(",")),
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = demo
      ? "DEMO-not-real-market-data.csv"
      : "market-radar-quotes.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="terminal-workspace">
      <div className="ticker-strip" aria-label="行情速览">
        {instruments.slice(0, 14).map((item) => {
          const q = quoteFor(item.symbol);
          return (
            <button
              key={item.symbol}
              onClick={() => setSelected(item.symbol)}
              aria-label={"查看 " + item.symbol}
              className={
                selected === item.symbol ? "ticker-item active" : "ticker-item"
              }
            >
              <b>{item.symbol}</b>
              <span className={changeClass(q?.change_percent, colors)}>
                {formatPrice(q?.price)}
              </span>
              <small className={changeClass(q?.change_percent, colors)}>
                {formatChange(q?.change_percent)}
              </small>
            </button>
          );
        })}
      </div>
      <div className="news-wire">
        <b>HEADLINES</b>
        <span className="wire-tag">{demo ? "演示" : "情报流"}</span>
        <span>
          {demo
            ? "研究主题示意：贵金属与实际利率的关联"
            : "暂无已同步新闻 · 发布后将显示来源与时间"}
        </span>
        {demo && (
          <>
            <span className="wire-divider">/</span>
            <span>宏观观察示意：通胀、就业与央行政策路径</span>
          </>
        )}
        <Link href="/news">新闻中心 ↗</Link>
      </div>
      <div className="workspace-toolbar">
        <div>
          <span className="workspace-title">全球市场工作台</span>
          <span className="workspace-label">OVERVIEW / 01</span>
        </div>
        <div className="workspace-tools">
          <span className="connection-state" role="status">
            <i />
            {state}
          </span>
          <button
            className={demo ? "demo-toggle active" : "demo-toggle"}
            onClick={() => setDemo(!demo)}
          >
            {demo ? "切换真实数据" : "查看演示效果"}
          </button>
          <button
            onClick={() => setColors(colors === "cn" ? "global" : "cn")}
            title="切换涨跌配色"
          >
            {colors === "cn" ? "红涨绿跌" : "绿涨红跌"}
          </button>
          <button
            onClick={() => query.refetch()}
            disabled={demo || query.isFetching}
          >
            {query.isFetching ? "同步中…" : "↻ 刷新"}
          </button>
        </div>
      </div>
      {demo && (
        <div className="demo-banner" role="note">
          <b>DEMO / 演示模式</b>
          <span>
            所有价格、K
            线、日历与风险指标均为虚构示意，仅用于界面预览，不代表真实市场或投资建议。
          </span>
          <small>样本日期 2025-05-30</small>
        </div>
      )}
      <div className="terminal-columns">
        <aside className="market-rail">
          <Panel title="交易时段" subtitle="SESSIONS">
            <div className="sessions">
              {["悉尼", "东京", "伦敦", "纽约"].map((name, i) => (
                <div key={name}>
                  <span>{name}</span>
                  <div className="session-track">
                    <i style={{ left: i * 15 + "%", width: "33%" }} />
                  </div>
                  <small>待确认</small>
                </div>
              ))}
            </div>
            <p className="panel-note">交易状态需结合交易所日历</p>
          </Panel>
          <Panel title="观察列表" subtitle="WATCHLIST" className="watch-panel">
            <label className="instrument-search">
              <span>⌕</span>
              <input
                aria-label="搜索资产"
                placeholder="搜索代码 / 名称"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <kbd>/</kbd>
            </label>
            <div className="watch-heading">
              <span>资产</span>
              <span>价格 / 涨跌</span>
            </div>
            <div className="watch-list">
              {filtered.map((item) => {
                const q = quoteFor(item.symbol);
                return (
                  <button
                    key={item.symbol}
                    className={
                      selected === item.symbol
                        ? "watch-row active"
                        : "watch-row"
                    }
                    onClick={() => setSelected(item.symbol)}
                  >
                    <span>
                      <b>{item.symbol}</b>
                      <small>{item.name}</small>
                    </span>
                    <span>
                      <b>{formatPrice(q?.price)}</b>
                      <small className={changeClass(q?.change_percent, colors)}>
                        {formatChange(q?.change_percent)}
                      </small>
                    </span>
                  </button>
                );
              })}
              {!filtered.length && <p className="panel-note">没有匹配的资产</p>}
            </div>
          </Panel>
          <Panel title="数据连接" subtitle="SOURCE">
            <div className="connection-list">
              <div>
                <span>{demo ? "示意资产" : "行情记录"}</span>
                <b>{quotes.length} 条</b>
              </div>
              <div>
                <span>新闻 / 日历</span>
                <span>{demo ? "演示样本" : "未接入"}</span>
              </div>
              <div>
                <span>历史 K 线</span>
                <span>{demo ? "演示样本" : "未接入"}</span>
              </div>
            </div>
            <Link className="panel-link" href="/settings">
              管理工作台偏好 ↗
            </Link>
          </Panel>
        </aside>
        <div className="primary-column">
          <Panel
            title="市场叙事"
            subtitle="MARKET NARRATIVE"
            action={<Link href="/research">AI 研究 ↗</Link>}
          >
            <div className="narrative">
              <span className="narrative-marker">MR</span>
              <div>
                <h3>
                  {demo
                    ? "利率、美元与贵金属：观察跨资产传导"
                    : "从市场变化，到可追溯的解释"}
                </h3>
                <p>
                  {demo
                    ? "示意研究框架：并列观察美元与实际利率，核对黄金走势是否获得宏观证据支持；关注通胀数据与政策预期的分歧。本段为布局文案，非实时 AI 分析。"
                    : "研究摘要尚未生成。接入行情、宏观指标和新闻后，在此汇总驱动因素、证据分歧与后续观察。"}
                </p>
              </div>
              <span className="outline-badge">
                {demo ? "示意研究" : "等待证据"}
              </span>
            </div>
          </Panel>
          <div
            className={
              expanded ? "chart-panel-wrap expanded" : "chart-panel-wrap"
            }
            ref={chartPanel}
            tabIndex={-1}
            role={expanded ? "dialog" : undefined}
            aria-modal={expanded || undefined}
            aria-label={expanded ? "价格图表放大视图" : undefined}
          >
            <Panel
              title="价格图表"
              subtitle="PRICE CHART"
              action={
                <button
                  ref={expandButton}
                  aria-label={expanded ? "退出图表放大" : "放大图表"}
                  onClick={() => {
                    setExpanded(!expanded);
                    if (expanded) expandButton.current?.focus();
                  }}
                >
                  {expanded ? "✕ 退出" : "⛶ 放大"}
                </button>
              }
            >
              <div className="chart-symbol-tabs">
                {instruments.slice(0, 6).map((item) => (
                  <button
                    key={item.symbol}
                    aria-pressed={selected === item.symbol}
                    className={selected === item.symbol ? "active" : ""}
                    onClick={() => setSelected(item.symbol)}
                  >
                    {item.symbol}
                  </button>
                ))}
              </div>
              <div className="chart-controls">
                <b>{current.name}</b>
                <div className="segmented" aria-label="图表时间范围">
                  {periods.map((p) => (
                    <button
                      key={p}
                      aria-pressed={period === p}
                      className={period === p ? "active" : ""}
                      onClick={() => setPeriod(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <button
                  className={average ? "active" : ""}
                  aria-pressed={average}
                  onClick={() => setAverage(!average)}
                >
                  MA 7
                </button>
                <span>
                  {current.unit} · {period}
                </span>
              </div>
              <TerminalChart
                key={selected + period}
                candles={candles}
                symbol={selected}
                palette={colors}
                average={average}
                demo={demo}
              />
              <div className="chart-foot">
                <span>来源：{currentQuote?.source ?? "未接入"}</span>
                <span>
                  {currentQuote
                    ? localTime(currentQuote.observed_at)
                    : "无历史数据 · 不推断价格走势"}
                </span>
              </div>
            </Panel>
          </div>
          <Panel
            title="全球资产报价"
            subtitle="MARKET MATRIX"
            action={
              <button
                onClick={exportQuotes}
                disabled={!filtered.some((item) => quoteFor(item.symbol))}
              >
                ↓ CSV
              </button>
            }
          >
            <div className="asset-filters">
              {[
                "全部",
                "贵金属",
                "外汇",
                "指数",
                "商品",
                "加密资产",
                "利率",
              ].map((group) => (
                <button
                  aria-pressed={category === group}
                  className={category === group ? "active" : ""}
                  key={group}
                  onClick={() => setCategory(group)}
                >
                  {group}
                </button>
              ))}
            </div>
            <div className="market-table-scroll">
              <table className="terminal-table market-table">
                <thead>
                  <tr>
                    <th>
                      <button onClick={() => setTableSort("symbol")}>
                        资产 {tableSort === "symbol" ? "↓" : ""}
                      </button>
                    </th>
                    <th>最新价</th>
                    <th>
                      <button onClick={() => setTableSort("change")}>
                        涨跌幅 {tableSort === "change" ? "↓" : ""}
                      </button>
                    </th>
                    <th>币种</th>
                    <th>来源</th>
                    <th>数据时间</th>
                    <th>延迟</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((item) => {
                    const q = quoteFor(item.symbol);
                    return (
                      <tr
                        key={item.symbol}
                        className={
                          selected === item.symbol ? "selected-row" : ""
                        }
                      >
                        <th>
                          <button onClick={() => setSelected(item.symbol)}>
                            {item.symbol}
                          </button>
                        </th>
                        <td>{formatPrice(q?.price)}</td>
                        <td className={changeClass(q?.change_percent, colors)}>
                          {formatChange(q?.change_percent)}
                        </td>
                        <td>{q?.currency ?? item.unit.split(" ")[0]}</td>
                        <td>{q?.source ?? "—"}</td>
                        <td>{q ? localTime(q.observed_at) : "—"}</td>
                        <td>
                          <span className="table-status">
                            {q?.delay_status ?? "待接入"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!tableRows.length && (
                <p className="panel-note">没有匹配的资产</p>
              )}
            </div>
          </Panel>
          <Panel
            title="货币强弱"
            subtitle={"CURRENCY STRENGTH · " + (demo ? "演示" : "待接入")}
          >
            <div className="strength-map">
              {["USD", "EUR", "GBP", "JPY", "CHF", "AUD", "CAD", "NZD"].map(
                (c, i) => (
                  <div
                    key={c}
                    className={
                      demo
                        ? demoStrength[i] > 0
                          ? "heat-positive"
                          : "heat-negative"
                        : ""
                    }
                  >
                    <b>{c}</b>
                    <span>
                      {demo
                        ? (demoStrength[i] > 0 ? "+" : "") +
                          demoStrength[i].toFixed(2)
                        : "—"}
                    </span>
                  </div>
                ),
              )}
            </div>
          </Panel>
        </div>
        <div className="intelligence-column">
          <Panel
            title="经济日历"
            subtitle="ECONOMIC CALENDAR"
            action={<Link href="/macro">更多 ↗</Link>}
          >
            <div className="calendar-filters">
              {["全部", "美国", "欧洲", "亚洲"].map((region) => (
                <button
                  key={region}
                  className={calendarScope === region ? "active" : ""}
                  aria-pressed={calendarScope === region}
                  onClick={() => setCalendarScope(region)}
                >
                  {region}
                </button>
              ))}
              <span>本地时间</span>
            </div>
            <div className="calendar-table">
              <div className="calendar-table-head">
                <span>时间 / 地区</span>
                <span>经济事件</span>
                <span>前值</span>
              </div>
              {demo ? (
                demoEvents
                  .filter(
                    (event) =>
                      calendarScope === "全部" ||
                      event.region === calendarScope,
                  )
                  .map((event) => (
                    <div className="calendar-event" key={event.name}>
                      <span>
                        {event.time}{" "}
                        <b className="country-code">{event.code}</b>
                      </span>
                      <span>
                        <i
                          className={
                            event.level === 3 ? "impact high" : "impact"
                          }
                        />
                        {event.name}
                      </span>
                      <span>{event.previous}</span>
                    </div>
                  ))
              ) : (
                <div className="calendar-empty">
                  <span>▦</span>
                  <b>{calendarScope}经济事件待同步</b>
                  <p>公布时间、预期值与实际值将在接入后显示</p>
                </div>
              )}
              <div className="calendar-legend">
                <i />
                高影响 <i />
                中影响 <i />
                低影响
                <span>{demo ? "虚构日历 · 非发布预告" : "无已验证事件"}</span>
              </div>
            </div>
          </Panel>
          <Panel title="跨资产" subtitle="CROSS-ASSET">
            <div className="cross-assets">
              {["SPX", "XAU/USD", "WTI", "BTC/USD", "NDX", "DXY"].map(
                (symbol) => {
                  const item = instruments.find((i) => i.symbol === symbol)!;
                  const q = quoteFor(symbol);
                  return (
                    <button key={symbol} onClick={() => setSelected(symbol)}>
                      <span>
                        {item.name} <small>{symbol}</small>
                      </span>
                      <strong>{formatPrice(q?.price)}</strong>
                      <small className={changeClass(q?.change_percent, colors)}>
                        {q ? formatChange(q.change_percent) : "等待数据"}
                      </small>
                    </button>
                  );
                },
              )}
            </div>
          </Panel>
          <Panel
            title="风险监控"
            subtitle="RISK MONITOR"
            action={<Link href="/risks">↗</Link>}
          >
            <div className="risk-metrics">
              {["VIX 波动率", "MOVE 债券波动", "市场回撤", "风险状态"].map(
                (name, i) => (
                  <div key={name}>
                    <span>{name}</span>
                    <strong className={i === 3 ? "risk-label" : ""}>
                      {demo ? ["18.42", "92.65", "−3.28%", "NEUTRAL"][i] : "—"}
                    </strong>
                    <small>{demo ? "示意值 · 非风险判断" : "未评估"}</small>
                  </div>
                ),
              )}
            </div>
            <table className="terminal-table">
              <thead>
                <tr>
                  <th>观察指标</th>
                  <th>数值</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody>
                {["2Y / 10Y 利差", "黄金 / 白银比", "美元 / 股市相关性"].map(
                  (name, i) => (
                    <tr key={name}>
                      <td>{name}</td>
                      <td>{demo ? ["+18 bp", "86.51", "−0.42"][i] : "—"}</td>
                      <td className="muted">{demo ? "演示" : "待计算"}</td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </Panel>
          <Panel title="美债收益率" subtitle="RATES & YIELD CURVE">
            <div className="yield-grid">
              {["US2Y", "US10Y", "US30Y"].map((symbol) => {
                const q = quoteFor(symbol);
                return (
                  <div key={symbol}>
                    <span>{symbol}</span>
                    <strong>
                      {formatPrice(q?.price)}
                      <small>%</small>
                    </strong>
                    <span className={changeClass(q?.change_percent, colors)}>
                      {q?.source ?? "等待数据"}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="yield-note">
              <span>2Y ↔ 10Y ↔ 30Y</span>
              <span>实际利率待同步</span>
            </div>
          </Panel>
        </div>
        <aside className="context-rail">
          <Panel title="央行利率" subtitle="POLICY RATES">
            <table className="terminal-table policy-table">
              <thead>
                <tr>
                  <th>央行</th>
                  <th>利率</th>
                </tr>
              </thead>
              <tbody>
                {rates.map((r, i) => (
                  <tr key={r.code}>
                    <td>
                      <span className="country-code">{r.code}</span>
                      {r.bank}
                    </td>
                    <td>{demo ? demoPolicyRates[i] : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="panel-note">
              {demo ? "演示数值 · 非官方当前利率" : "官方利率数据未接入"}
            </p>
          </Panel>
          <Panel title="关联性观察" subtitle="CORRELATIONS">
            <table className="terminal-table">
              <thead>
                <tr>
                  <th>资产组合</th>
                  <th>ρ</th>
                </tr>
              </thead>
              <tbody>
                {[
                  "黄金 / 美元",
                  "黄金 / 实际利率",
                  "黄金 / 白银",
                  "美股 / 美债",
                  "BTC / 纳指",
                  "原油 / 美元",
                ].map((pair, i) => (
                  <tr key={pair}>
                    <td>{pair}</td>
                    <td
                      className={
                        demo ? (demoCorrelations[i] > 0 ? "green" : "red") : ""
                      }
                    >
                      {demo ? demoCorrelations[i].toFixed(2) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="panel-note">
              {demo ? "相关性示意 · 非统计结果" : "需要同期历史收益率"}
            </p>
          </Panel>
          <Panel title="政策立场" subtitle="CENTRAL BANK WATCH">
            <div className="policy-watch">
              {rates.slice(0, 6).map((r) => (
                <div key={r.code}>
                  <span className="country-code">{r.code}</span>
                  <b>{r.currency}</b>
                  <span>未评估</span>
                  <i />
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="研究笔记" subtitle="RESEARCH">
            <div className="research-note">
              <span>01 / 证据优先</span>
              <p>关注数据的发布时间与修订版本，区分事实和研究假设。</p>
              <Link href="/knowledge">打开研究知识库 ↗</Link>
            </div>
          </Panel>
        </aside>
      </div>
      <footer className="terminal-statusbar">
        <span>
          <i />
          MARKET RADAR <b>{demo ? "DEMO / 非真实行情" : "LOCAL WORKSPACE"}</b>
        </span>
        <span>
          {demo
            ? "演示样本时间：" + localTime(demoTimestamp)
            : "更新时间：" +
              (query.data ? localTime(query.data.generated_at) : "—")}
        </span>
        <span>
          {demo ? "仅供界面预览" : "数据来源以记录为准"} <b>V0.1</b>
        </span>
      </footer>
    </div>
  );
}
