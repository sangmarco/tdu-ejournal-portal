import { articlePdf, journals } from "@/lib/ojs/multiJournal";

const headers = {
  "Cache-Control": "no-store, private, max-age=0",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
};
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; id: string }> },
) {
  const { slug, id } = await params;
  if (
    !/^[1-9]\d*$/.test(id) ||
    !Number.isSafeInteger(Number(id)) ||
    !(await journals("vi")).some((j) => j.path === slug)
  ) {
    return Response.json({ available: false }, { status: 404, headers });
  }
  const access = await articlePdf(slug, Number(id));
  return access
    ? Response.json({ available: true, ...access }, { headers })
    : Response.json({ available: false }, { status: 404, headers });
}
