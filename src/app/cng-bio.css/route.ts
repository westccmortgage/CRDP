export const dynamic = "force-dynamic";

export async function GET() {
  const res = await fetch("https://pegasuscng.com/cng-bio.css", { cache: "no-store" });
  const css = await res.text();
  return new Response(css, {
    status: 200,
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
