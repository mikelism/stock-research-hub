import { getHistory, cacheHeaders } from "../../feed.ts";
import { findStock, isRange } from "../../../market.ts";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ ticker: string }> },
) {
  const stock = findStock((await params).ticker);
  const values = new URL(request.url).searchParams.getAll("range");
  const range = values[0];
  if (!stock || values.length !== 1 || !isRange(range)) {
    return Response.json({ error: "Invalid ticker or range" }, { status: 400 });
  }
  const history = await getHistory(stock, range);
  return Response.json(history, { headers: cacheHeaders(!history.timestamp) });
}
