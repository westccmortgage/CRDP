import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = localFont({
  src: [
    { path: "./fonts/jost-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "./fonts/jost-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/jost-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "California Residential Development Partners — Luxury Residential Development in Los Angeles",
  description:
    "CRDP is a Los Angeles-based luxury residential development company specializing in ground-up homes, construction execution, redevelopment, and premium residential projects across Beverly Hills, Brentwood, Sherman Oaks, and Pacific Palisades.",
  openGraph: {
    title: "California Residential Development Partners",
    description:
      "Luxury residential development in Los Angeles — design, construction, redevelopment.",
    type: "website",
  },
};

const CNG_UTM_INLINE = `(function(){try{var K=["utm_source","utm_medium","utm_campaign","utm_content","utm_term"],SK="cng_utm_v1",now=Date.now(),sp=new URLSearchParams(location.search),fresh={},cur=null;for(var i=0;i<K.length;i++){var v=sp.get(K[i]);if(v)fresh[K[i]]=String(v).slice(0,120);}try{var raw=localStorage.getItem(SK);if(raw){var p=JSON.parse(raw);if(p&&p.ts&&now-p.ts<30*864e5)cur=p.d||null;}}catch(_){}if(Object.keys(fresh).length){cur=Object.assign({},cur||{},fresh);try{localStorage.setItem(SK,JSON.stringify({ts:now,d:cur}));sessionStorage.setItem(SK,JSON.stringify(cur));}catch(_){}}else if(!cur||!cur.utm_campaign){var ref=String(document.referrer||"").toLowerCase(),ua=String(navigator.userAgent||""),net="";if(ref.indexOf("instagram.com")!==-1||/Instagram/i.test(ua))net="instagram";else if(ref.indexOf("tiktok.com")!==-1||/BytedanceWebview|musical_ly|TikTok/i.test(ua))net="tiktok";else if(ref.indexOf("linkedin.com")!==-1||ref.indexOf("lnkd.in")!==-1||/LinkedInApp/i.test(ua))net="linkedin";else if(ref.indexOf("facebook.com")!==-1||ref.indexOf("fb.com")!==-1||/FBAN|FBAV/i.test(ua))net="facebook";else if(ref.indexOf("youtube.com")!==-1||ref.indexOf("youtu.be")!==-1)net="youtube";if(net){cur={utm_source:net,utm_medium:"social_profile",utm_campaign:"cng_organic_"+net};try{localStorage.setItem(SK,JSON.stringify({ts:now,d:cur}));sessionStorage.setItem(SK,JSON.stringify(cur));}catch(_){}}}if(cur)window.__CNG_UTM__=cur;}catch(_){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <head>
        <script
          id="cng-utm-capture"
          dangerouslySetInnerHTML={{ __html: CNG_UTM_INLINE }}
        />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
