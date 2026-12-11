import type { MarketOverview } from "@/lib/api";

export type Quote = MarketOverview["quotes"][number];
export type Instrument = {
  symbol: string;
  name: string;
  group: string;
  unit: string;
};
export type Candle = {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
};

export const instruments: Instrument[] = [
  { symbol: "XAU/USD", name: "现货黄金", group: "贵金属", unit: "USD / oz" },
  { symbol: "XAG/USD", name: "现货白银", group: "贵金属", unit: "USD / oz" },
  { symbol: "EUR/USD", name: "欧元 / 美元", group: "外汇", unit: "USD" },
  { symbol: "GBP/USD", name: "英镑 / 美元", group: "外汇", unit: "USD" },
  { symbol: "USD/JPY", name: "美元 / 日元", group: "外汇", unit: "JPY" },
  { symbol: "AUD/USD", name: "澳元 / 美元", group: "外汇", unit: "USD" },
  { symbol: "USD/CHF", name: "美元 / 瑞郎", group: "外汇", unit: "CHF" },
  { symbol: "USD/CAD", name: "美元 / 加元", group: "外汇", unit: "CAD" },
  { symbol: "NZD/USD", name: "纽元 / 美元", group: "外汇", unit: "USD" },
  { symbol: "DXY", name: "美元指数", group: "指数", unit: "INDEX" },
  { symbol: "SPX", name: "标普 500", group: "指数", unit: "INDEX" },
  { symbol: "NDX", name: "纳斯达克 100", group: "指数", unit: "INDEX" },
  { symbol: "BTC/USD", name: "比特币", group: "加密资产", unit: "USD" },
  { symbol: "WTI", name: "WTI 原油", group: "商品", unit: "USD / bbl" },
  { symbol: "US2Y", name: "美国 2 年期", group: "利率", unit: "%" },
  { symbol: "US10Y", name: "美国 10 年期", group: "利率", unit: "%" },
  { symbol: "US30Y", name: "美国 30 年期", group: "利率", unit: "%" },
];

export function formatPrice(value?: string | number | null) {
  if (value == null || value === "" || !Number.isFinite(Number(value)))
    return "—";
  return Number(value).toLocaleString("en-US", {
    maximumFractionDigits: Number(value) < 10 ? 5 : 2,
  });
}
export function formatChange(value?: string | null) {
  if (value == null || !Number.isFinite(Number(value))) return "—";
  return (Number(value) > 0 ? "+" : "") + Number(value).toFixed(2) + "%";
}
export function changeClass(
  value: string | null | undefined,
  palette: "cn" | "global",
) {
  if (value == null || Number(value) === 0 || !Number.isFinite(Number(value)))
    return "neutral";
  return Number(value) > 0 === (palette === "cn") ? "red" : "green";
}
export function localTime(value?: string) {
  return value
    ? new Date(value).toLocaleString("zh-CN", { hour12: false })
    : "—";
}
