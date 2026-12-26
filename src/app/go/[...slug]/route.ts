export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { slug?: string[] } }) {
  const parts = Array.isArray(params?.slug) ? params.slug.map(encodeURIComponent).join("/") : "";
  const upstream = parts ? `https://pegasuscng.com/go/${parts}` : "https://pegasuscng.com/go/bio/crdp";
  const res = await fetch(upstream, { redirect: "manual", cache: "no-store" });
  const loc = res.headers.get("location");
  if (loc && res.status >= 300 && res.status < 400) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: loc,
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }
  const body = await res.text();
  return new Response(body, {
    status: res.status,
    headers: {
      "Content-Type": res.headers.get("content-type") || "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
