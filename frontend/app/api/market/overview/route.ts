export const dynamic = "force-dynamic";

export async function GET() {
  const origin = process.env.API_INTERNAL_BASE_URL ?? "http://127.0.0.1:8000";
  try {
    const response = await fetch(origin + "/api/v1/market/overview", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      return Response.json({ error: "市场数据服务暂不可用" }, { status: 503 });
    }
    return Response.json(await response.json(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "市场数据服务暂不可用" }, { status: 503 });
  }
}
