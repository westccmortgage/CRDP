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
  metadataBase: new URL("https://californiardp.com"),
  title: "California Residential Development Partners | Los Angeles Estates",
  description:
    "Los Angeles luxury residential developer building ground-up hillside and flat-lot estates across Beverly Hills, Brentwood, Sherman Oaks, and Pacific Palisades.",
  alternates: {
    canonical: "https://californiardp.com/",
  },
  openGraph: {
    title: "California Residential Development Partners | Los Angeles Estates",
    description:
      "Ground-up luxury residential development, hillside engineering, and resilient construction in Los Angeles.",
    url: "https://californiardp.com/",
    siteName: "California Residential Development Partners",
    images: [{ url: "https://californiardp.com/images/hero-poster.jpg", width: 1200, height: 630 }],
    type: "website",
  },
};

const CRDP_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "California Residential Development Partners",
      alternateName: "CRDP",
      url: "https://californiardp.com/",
      email: "info@californiardp.com",
      telephone: "+1-310-686-5053",
      areaServed: ["Beverly Hills", "Brentwood", "Sherman Oaks", "Pacific Palisades", "Los Angeles"],
      description:
        "Los Angeles luxury residential developer specializing in ground-up hillside and flat-lot custom homes, structural execution, and resilient redevelopment.",
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What neighborhoods in Los Angeles does California Residential Development Partners build in?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "CRDP develops ground-up luxury residences and estate redevelopments across Beverly Hills, Brentwood, Sherman Oaks, Mandeville Canyon, and Pacific Palisades.",
          },
        },
        {
          "@type": "Question",
          name: "Does CRDP handle both complex hillside engineering and flat-lot estates?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. CRDP executes deep caisson and 3-foot reinforced concrete hillside retaining structures (such as 301 Hilltop Place in Beverly Hills) as well as expansive flat-lot estates (such as 3001 Hutton Place).",
          },
        },
        {
          "@type": "Question",
          name: "How do landowners, architects, or capital partners contact CRDP for a project review?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Submit a confidential project inquiry directly at californiardp.com/#contact, email info@californiardp.com, or call +1 (310) 686-5053.",
          },
        },
      ],
    },
  ],
});

const CNG_UTM_INLINE = `(function(){try{if(window.__CNG_PIXEL_ACTIVE__)return;window.__CNG_PIXEL_ACTIVE__=true;var UK=["utm_source","utm_medium","utm_campaign","utm_content","utm_term"],KEYS=UK.concat(["cng_vid"]),SK="cng_utm_v1",VK="cng_px_vid_v1",now=Date.now(),sp=new URLSearchParams(location.search),fresh={},cur=null,ref=String(document.referrer||""),refL=ref.toLowerCase(),ua=String(navigator.userAgent||""),vid="";try{var vr=localStorage.getItem(VK);if(vr){var vp=JSON.parse(vr);if(vp&&vp.id&&vp.ts&&now-vp.ts<30*864e5)vid=vp.id;}}catch(_){}if(!vid)vid="v_"+now.toString(36)+Math.random().toString(36).slice(2,10);try{localStorage.setItem(VK,JSON.stringify({ts:now,id:vid}));}catch(_){}for(var i=0;i<UK.length;i++){var v=sp.get(UK[i]);if(v)fresh[UK[i]]=String(v).slice(0,120);}try{var raw=localStorage.getItem(SK);if(raw){var p=JSON.parse(raw);if(p&&p.ts&&now-p.ts<30*864e5)cur=p.d||null;}}catch(_){}if(Object.keys(fresh).length){cur=Object.assign({},cur||{},fresh);try{localStorage.setItem(SK,JSON.stringify({ts:now,d:cur}));}catch(_){}}else if(!cur||!cur.utm_campaign){var net="",med="social_profile";if(refL.indexOf("chatgpt.com")!==-1||refL.indexOf("openai.com")!==-1){net="chatgpt";med="ai_geo";}else if(refL.indexOf("perplexity.ai")!==-1){net="perplexity";med="ai_geo";}else if(refL.indexOf("claude.ai")!==-1){net="claude";med="ai_geo";}else if(refL.indexOf("reddit.com")!==-1){net="reddit";med="community";}else if(refL.indexOf("instagram.com")!==-1||/Instagram/i.test(ua))net="instagram";else if(refL.indexOf("tiktok.com")!==-1||/BytedanceWebview|musical_ly|TikTok/i.test(ua))net="tiktok";else if(refL.indexOf("linkedin.com")!==-1||refL.indexOf("lnkd.in")!==-1||/LinkedInApp/i.test(ua))net="linkedin";else if(refL.indexOf("facebook.com")!==-1||refL.indexOf("fb.com")!==-1||/FBAN|FBAV/i.test(ua))net="facebook";else if(refL.indexOf("youtube.com")!==-1||refL.indexOf("youtu.be")!==-1)net="youtube";if(net){cur={utm_source:net,utm_medium:med,utm_campaign:"cng_"+med+"_"+net};try{localStorage.setItem(SK,JSON.stringify({ts:now,d:cur}));}catch(_){}}}cur=Object.assign({},cur||{},{cng_vid:vid});window.__CNG_UTM__=cur;function fillForm(f){if(!f||!f.appendChild||!f.querySelector)return;for(var j=0;j<KEYS.length;j++){var k=KEYS[j],val=cur[k];if(!val)continue;var el=f.querySelector('input[name="'+k+'"]');if(!el){el=document.createElement("input");el.type="hidden";el.name=k;f.appendChild(el);}if(!el.value)el.value=val;}}function scan(){var fs=document.querySelectorAll("form");for(var x=0;x<fs.length;x++)fillForm(fs[x]);}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",scan);else scan();document.addEventListener("focusin",function(e){if(e&&e.target&&e.target.form)fillForm(e.target.form);},true);document.addEventListener("submit",function(e){if(e&&e.target)fillForm(e.target);sendPx("form_submit","contact");},true);var sent={};function sendPx(ev,lbl){var dk=ev+":"+(lbl||"");if(sent[dk])return;sent[dk]=1;var b=JSON.stringify({event:ev,host:location.hostname,path:location.pathname||"/",sessionId:vid,cng_vid:vid,lang:"en",referrer:ref?ref.split("?")[0].slice(0,180):"",utm_source:cur.utm_source||"",utm_medium:cur.utm_medium||"",utm_campaign:cur.utm_campaign||"",utm_content:cur.utm_content||"",actionLabel:String(lbl||"").slice(0,64)});var ep="https://pegasuscng.com/api/pixel/event";if(navigator.sendBeacon){try{if(navigator.sendBeacon(ep,new Blob([b],{type:"text/plain;charset=UTF-8"})))return;}catch(_){}}try{fetch(ep,{method:"POST",body:b,mode:"cors",keepalive:true,headers:{"Content-Type":"text/plain;charset=UTF-8"}}).catch(function(){});}catch(_){}}sendPx("page_view","");setTimeout(function(){if(document.visibilityState!=="hidden")sendPx("engaged_20s","20s");},20000);var fs=0;document.addEventListener("focusin",function(e){if(fs)return;var t=e&&e.target;if(t&&t.tagName&&/INPUT|TEXTAREA|SELECT/.test(t.tagName)&&t.type!=="hidden"){fs=1;sendPx("form_start","contact");}},true);}catch(_){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: CRDP_JSON_LD }}
        />
        <script
          id="cng-utm-capture"
          dangerouslySetInnerHTML={{ __html: CNG_UTM_INLINE }}
        />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
