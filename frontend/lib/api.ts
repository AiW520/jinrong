import { z } from "zod";

const quote = z.object({
  symbol: z.string(),
  price: z.string(),
  change: z.string().nullable(),
  change_percent: z.string().nullable(),
  currency: z.string(),
  observed_at: z.string(),
  collected_at: z.string(),
  source: z.string(),
  frequency: z.string(),
  delay_status: z.string(),
});
const overview = z.object({
  data_status: z.enum(["available", "unavailable"]),
  generated_at: z.string(),
  message: z.string().nullable(),
  quotes: z.array(quote),
});
export type MarketOverview = z.infer<typeof overview>;

export async function fetchMarketOverview(): Promise<MarketOverview> {
  const response = await fetch("/api/market/overview", {
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("市场数据服务暂不可用");
  return overview.parse(await response.json());
}
