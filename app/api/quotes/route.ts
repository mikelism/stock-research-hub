import { getQuotes, cacheHeaders } from "../feed.ts";
export async function GET() {
  const quotes = await getQuotes();
  return Response.json(
    { quotes },
    { headers: cacheHeaders(quotes.some((q) => !q.timestamp)) },
  );
}
