"use client";
import { useId, useState } from "react";
import type { Candle } from "@/lib/terminal";
import { formatPrice } from "@/lib/terminal";

export function TerminalChart({
  candles,
  symbol,
  palette,
  average,
  demo = false,
}: {
  candles: Candle[];
  symbol: string;
  palette: "cn" | "global";
  average: boolean;
  demo?: boolean;
}) {
  const id = useId().replaceAll(":", "");
  const [hover, setHover] = useState<number | null>(null);
  const width = 900,
    height = 345,
    left = 12,
    right = 78,
    top = 25,
    bottom = 33;
  const plotWidth = width - left - right,
    plotHeight = height - top - bottom;
  const min = candles.length ? Math.min(...candles.map((c) => c.low)) : 0;
  const max = candles.length ? Math.max(...candles.map((c) => c.high)) : 1;
  const padding = Math.max((max - min) * 0.12, 0.001);
  const low = min - padding,
    high = max + padding;
  const y = (price: number) =>
    top + ((high - price) / (high - low)) * plotHeight;
  const step = plotWidth / Math.max(candles.length, 1);
  const x = (index: number) => left + step * (index + 0.5);
  const active = hover == null ? undefined : candles[hover];
  const last = candles.at(-1);
  const up = palette === "cn" ? "#e77771" : "#56b7a3";
  const down = palette === "cn" ? "#56b7a3" : "#e77771";
  return (
    <div className="chart-canvas">
      <div className="chart-ohlc">
        <b>{symbol}</b>
        <span>{demo ? "演示 K 线 · 非真实行情" : "历史价格"}</span>
        {active && (
          <span className="ohlc-values">
            {active.time}　O {formatPrice(active.open)}　H{" "}
            {formatPrice(active.high)}　L {formatPrice(active.low)}　C{" "}
            {formatPrice(active.close)}
          </span>
        )}
      </div>
      <svg
        viewBox={"0 0 " + width + " " + height}
        role="img"
        aria-label={
          candles.length
            ? symbol + (demo ? "演示K线" : "历史K线")
            : symbol + "历史数据未接入"
        }
        onMouseLeave={() => setHover(null)}
        onMouseMove={(event) => {
          if (!candles.length) return;
          const box = event.currentTarget.getBoundingClientRect();
          const px = ((event.clientX - box.left) / box.width) * width;
          setHover(
            Math.max(
              0,
              Math.min(candles.length - 1, Math.floor((px - left) / step)),
            ),
          );
        }}
      >
        <defs>
          <clipPath id={id}>
            <rect x={left} y={top} width={plotWidth} height={plotHeight} />
          </clipPath>
        </defs>
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <line
              x1={left}
              x2={width - right}
              y1={top + (i * plotHeight) / 5}
              y2={top + (i * plotHeight) / 5}
              className="chart-gridline"
            />
            <text
              x={width - right + 10}
              y={top + (i * plotHeight) / 5 + 4}
              className="chart-axis"
            >
              {candles.length
                ? formatPrice(high - (i * (high - low)) / 5)
                : "—"}
            </text>
          </g>
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <line
            key={i}
            x1={left + (i * plotWidth) / 6}
            x2={left + (i * plotWidth) / 6}
            y1={top}
            y2={height - bottom}
            className="chart-gridline"
          />
        ))}
        <g clipPath={"url(#" + id + ")"}>
          {candles.map((c, i) => (
            <g key={c.time}>
              <line
                x1={x(i)}
                x2={x(i)}
                y1={y(c.high)}
                y2={y(c.low)}
                stroke={c.close >= c.open ? up : down}
              />
              <rect
                x={x(i) - step * 0.3}
                width={Math.max(1, step * 0.6)}
                y={Math.min(y(c.open), y(c.close))}
                height={Math.max(1.2, Math.abs(y(c.open) - y(c.close)))}
                fill={c.close >= c.open ? up : down}
              />
            </g>
          ))}
          {average && candles.length > 6 && (
            <polyline
              fill="none"
              stroke="#6c9fce"
              strokeWidth="1.6"
              points={candles
                .slice(6)
                .map(
                  (_, i) =>
                    x(i + 6) +
                    "," +
                    y(
                      candles
                        .slice(i, i + 7)
                        .reduce((sum, c) => sum + c.close, 0) / 7,
                    ),
                )
                .join(" ")}
            />
          )}
          {active && hover != null && (
            <>
              <line
                x1={x(hover)}
                x2={x(hover)}
                y1={top}
                y2={height - bottom}
                className="crosshair"
              />
              <line
                x1={left}
                x2={width - right}
                y1={y(active.close)}
                y2={y(active.close)}
                className="crosshair"
              />
            </>
          )}
        </g>
        {last && (
          <>
            <line
              x1={left}
              x2={width - right}
              y1={y(last.close)}
              y2={y(last.close)}
              stroke="#7a92ac"
              strokeDasharray="3 4"
              opacity=".5"
            />
            <rect
              x={width - right}
              y={y(last.close) - 9}
              width={76}
              height={18}
              fill="#32534f"
            />
            <text
              x={width - right + 5}
              y={y(last.close) + 4}
              fill="#d6e8e3"
              fontSize="10"
            >
              {formatPrice(last.close)}
            </text>
          </>
        )}
        {[0, 0.25, 0.5, 0.75, 1].map((fraction, i) => {
          const index = Math.min(
            candles.length - 1,
            Math.floor(fraction * candles.length),
          );
          return (
            <text
              key={i}
              x={left + fraction * plotWidth}
              y={height - 10}
              textAnchor={i === 4 ? "end" : i === 0 ? "start" : "middle"}
              className="chart-axis"
            >
              {candles[index]?.time.slice(5) ?? "—"}
            </text>
          );
        })}
      </svg>
      {!candles.length && (
        <div className="chart-empty">
          <span>⌁</span>
          <b>等待历史行情</b>
          <p>接入 OHLC 数据后显示 K 线与均线</p>
        </div>
      )}
    </div>
  );
}
