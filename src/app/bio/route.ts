export const dynamic = "force-dynamic";

export async function GET() {
  const res = await fetch("https://pegasuscng.com/go/bio/crdp", {
    headers: { Accept: "text/html" },
    cache: "no-store",
  });
  const html = await res.text();
  return new Response(html, {
    status: res.status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=120",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
