/** Frontend-only illustrative fixtures. Never persist, trade on, or submit to research. */
import { instruments, type Candle, type Quote } from "@/lib/terminal";

const pattern = [
  0, -0.12, -0.23, -0.19, -0.35, -0.5, -0.42, -0.72, -0.65, -0.81, -1.02, -0.88,
  -0.7, -0.82, -0.58, -0.35, -0.46, -0.13, 0.03, -0.06, 0.19, 0.38, 0.23, 0.51,
  0.69, 0.6, 0.85, 0.71, 0.98, 1.1, 0.95, 0.83, 0.98, 0.74, 0.61, 0.79, 0.5,
  0.39, 0.52, 0.33, 0.15, 0.29, 0.08, -0.09, 0.06, 0.21, 0.12, -0.04, 0.18,
  0.39, 0.29, 0.52, 0.68, 0.43, 0.61, 0.79, 0.65, 0.86, 1.03, 0.89, 1.16, 1.04,
  1.27, 1.14, 1.35, 1.21,
];
const bases: Record<string, number> = {
  "XAU/USD": 2718,
  "XAG/USD": 31.42,
  "EUR/USD": 1.0832,
  "GBP/USD": 1.2841,
  "USD/JPY": 149.38,
  "AUD/USD": 0.6531,
  "USD/CHF": 0.8814,
  "USD/CAD": 1.3725,
  "NZD/USD": 0.5934,
  DXY: 103.72,
  SPX: 5718.6,
  NDX: 20145.8,
  "BTC/USD": 86942,
  WTI: 72.86,
  US2Y: 4.08,
  US10Y: 4.26,
  US30Y: 4.57,
};
export const demoTimestamp = "2025-05-30T20:00:00Z";
function round(value: number) {
  return Number(value.toFixed(5));
}
export function demoCandles(symbol: string): Candle[] {
  const index = Math.max(
    0,
    instruments.findIndex((item) => item.symbol === symbol),
  );
  const base = bases[symbol] ?? 100;
  const dates: string[] = [];
  const day = new Date(demoTimestamp);
  while (dates.length < 252) {
    if (day.getUTCDay() !== 0 && day.getUTCDay() !== 6)
      dates.unshift(day.toISOString().slice(0, 10));
    day.setUTCDate(day.getUTCDate() - 1);
  }
  return dates.map((time, i) => {
    const direction = index % 3 === 0 ? 1 : -1;
    const close =
      base *
      (1 +
        direction *
          (pattern[(i + index * 3) % pattern.length] * 0.028 +
            (i - 252) * 0.00013));
    const open =
      i === 0
        ? close * 0.998
        : base *
          (1 +
            direction *
              (pattern[(i - 1 + index * 3) % pattern.length] * 0.028 +
                (i - 1 - 252) * 0.00013));
    const wick = base * (0.0015 + (i % 4) * 0.0008);
    return {
      time,
      open: round(open),
      close: round(close),
      high: round(Math.max(open, close) + wick),
      low: round(Math.min(open, close) - wick * 0.8),
    };
  });
}
export const demoQuotes: Quote[] = instruments.map((item) => {
  const series = demoCandles(item.symbol),
    last = series.at(-1)!,
    previous = series.at(-2)!;
  return {
    symbol: item.symbol,
    price: String(last.close),
    change: String(round(last.close - previous.close)),
    change_percent: ((last.close / previous.close - 1) * 100).toFixed(2),
    currency: item.unit.split(" ")[0],
    observed_at: demoTimestamp,
    collected_at: demoTimestamp,
    source: "演示样本",
    frequency: "示意日线",
    delay_status: "非真实行情",
  };
});
export const demoEvents = [
  {
    time: "08:30",
    region: "美国",
    code: "US",
    name: "核心 PCE 价格指数",
    level: 3,
    previous: "2.6%",
    forecast: "2.5%",
  },
  {
    time: "09:45",
    region: "美国",
    code: "US",
    name: "制造业 PMI",
    level: 2,
    previous: "51.2",
    forecast: "51.0",
  },
  {
    time: "10:00",
    region: "欧洲",
    code: "EU",
    name: "消费者信心指数",
    level: 2,
    previous: "−14.8",
    forecast: "−14.3",
  },
  {
    time: "14:00",
    region: "美国",
    code: "US",
    name: "央行政策会议纪要",
    level: 3,
    previous: "—",
    forecast: "—",
  },
  {
    time: "19:30",
    region: "亚洲",
    code: "JP",
    name: "东京消费者价格指数",
    level: 2,
    previous: "2.4%",
    forecast: "2.3%",
  },
];
export const demoPolicyRates = [
  "4.50%",
  "2.75%",
  "4.25%",
  "0.50%",
  "0.25%",
  "2.75%",
  "3.85%",
  "3.00%",
];
export const demoCorrelations = [-0.72, -0.64, 0.81, -0.23, 0.67, -0.38];
export const demoStrength = [
  0.48, 0.27, 0.12, -0.36, 0.09, -0.18, -0.25, -0.41,
];
