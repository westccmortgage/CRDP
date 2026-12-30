"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Reveal from "./Reveal";

const ease = [0.22, 1, 0.36, 1] as const;

const projectTypes = [
  "Ground-Up Development",
  "Luxury Remodel",
  "Estate Redevelopment",
  "Construction Management",
  "Other",
];

const locations = [
  "Beverly Hills",
  "Brentwood",
  "Sherman Oaks",
  "Pacific Palisades",
  "Mandeville Canyon",
  "Other Los Angeles",
];

const INBOX = "info@californiardp.com";

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [mailto, setMailto] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("form-name", "contact");
    data.set("page", typeof window === "undefined" ? "" : window.location.href);
    if (typeof window !== "undefined") {
      try {
        const sp = new URLSearchParams(window.location.search);
        let stored: Record<string, string> = {};
        const raw = window.localStorage.getItem("cng_utm_v1");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.d && typeof parsed.d === "object") stored = parsed.d;
        }
        for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
          const v = sp.get(k) || stored[k] || "";
          if (v) data.set(k, String(v).slice(0, 120));
        }
      } catch {
        // ignore storage errors
      }
    }
    setSending(true);
    setMailto("");
    try {
      const body = new URLSearchParams();
      data.forEach((value, key) => body.append(key, value.toString()));
      // Post to the static schema file: every route here is served by the Next
      // runtime, which would answer 200 and never hand the body to Netlify.
      const res = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSent(true);
    } catch {
      // Rather than tell someone it was sent when it was not, hand them an email.
      const lines = [
        `Name: ${data.get("name") ?? ""}`,
        `Email: ${data.get("email") ?? ""}`,
        `Phone: ${data.get("phone") ?? ""}`,
        `Project type: ${data.get("projectType") ?? ""}`,
        `Location: ${data.get("location") ?? ""}`,
        "",
        String(data.get("message") ?? ""),
      ];
      setMailto(
        `mailto:${INBOX}?subject=${encodeURIComponent(
          "California RDP — website inquiry"
        )}&body=${encodeURIComponent(lines.join("\n"))}`
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="relative bg-ivory px-6 py-28 md:px-12 md:py-36">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-16 lg:grid-cols-12">
        {/* Left intro */}
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow mb-6">Project Inquiry</p>
            <h2 className="font-display text-4xl font-light leading-[1.1] text-ink sm:text-5xl md:text-6xl">
              Begin a
              <br />
              conversation
            </h2>
            <p className="mt-7 max-w-md text-[0.95rem] font-light leading-relaxed text-graphite/85">
              For new development opportunities, redevelopment, or private
              residential commissions, we welcome a confidential introduction.
            </p>

            <div className="mt-12 space-y-6">
              <ContactLine label="Studio" value="Los Angeles, California (Licensed Residential Builder)" />
              <ContactLine label="Email" value={INBOX} />
              <ContactLine label="Telephone" value="+1 (310) 686-5053" />
            </div>

            <div className="mt-10 space-y-4 border-t border-ink/10 pt-8 text-xs leading-relaxed text-graphite/80">
              <div>
                <h3 className="font-medium text-ink">What Los Angeles neighborhoods does CRDP develop in?</h3>
                <p>We execute ground-up residences across 5 prime corridors: Beverly Hills, Brentwood, Sherman Oaks, Mandeville Canyon, and Pacific Palisades.</p>
              </div>
              <div>
                <h3 className="font-medium text-ink">How does CRDP handle hillside vs. flat-lot structural engineering?</h3>
                <p>From 3-foot reinforced concrete first-floor retaining walls on Beverly Hills hillside estates (301 Hilltop Pl) to flat-lot compounds (3001 Hutton Pl), 100% of grading and structural execution is managed in-house.</p>
              </div>
              <div>
                <h3 className="font-medium text-ink">How do landowners or capital partners initiate a private review?</h3>
                <p>Submit your parcel or project scope via this confidential intake form or contact {INBOX} directly for a 48-hour principal review.</p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Form */}
        <div id="consultation" className="scroll-mt-24 lg:col-span-7">
          <Reveal delay={0.1}>
            {sent ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease }}
                className="flex min-h-[400px] flex-col items-center justify-center border border-sand/60 bg-bone p-12 text-center"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-gold">
                  <span className="text-2xl text-gold">✓</span>
                </div>
                <h3 className="font-display text-3xl font-light text-ink">
                  Thank you
                </h3>
                <p className="mt-3 max-w-sm text-sm font-light text-graphite/80">
                  Your inquiry has been received. A member of our development
                  team will respond personally and in confidence.
                </p>
              </motion.div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2"
              >
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute -left-[9999px]"
                />
                <Field label="Name" name="name" required />
                <Field label="Email" name="email" type="email" required />
                <Field label="Phone" name="phone" type="tel" />
                <SelectField label="Project Type" name="projectType" options={projectTypes} />
                <SelectField
                  label="Property Location"
                  name="location"
                  options={locations}
                  className="sm:col-span-2"
                />
                <div className="sm:col-span-2">
                  <Label>Message</Label>
                  <textarea
                    name="message"
                    rows={4}
                    className="w-full resize-none border-b border-sand bg-transparent py-3 font-light text-ink outline-none transition-colors duration-300 placeholder:text-stone/50 focus:border-gold"
                    placeholder="Tell us about your project or property…"
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={sending}
                    className="group relative w-full overflow-hidden bg-ink px-9 py-5 text-[0.7rem] uppercase tracking-luxe text-ivory disabled:opacity-60 sm:w-auto"
                  >
                    <span className="relative z-10 transition-colors duration-500 group-hover:text-ink">
                      {sending ? "Sending…" : "Submit Inquiry"}
                    </span>
                    <span className="absolute inset-0 -translate-x-full bg-champagne transition-transform duration-500 ease-luxe group-hover:translate-x-0" />
                  </button>
                  {mailto && (
                    <p
                      role="alert"
                      className="mt-4 text-sm font-light text-graphite/80"
                    >
                      Sending failed.{" "}
                      <a href={mailto} className="text-gold underline">
                        Send your inquiry by email instead →
                      </a>
                    </p>
                  )}
                </div>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-2 block text-[0.62rem] uppercase tracking-wide2 text-stone">
      {children}
    </label>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <Label>
        {label}
        {required && <span className="text-gold"> *</span>}
      </Label>
      <input
        type={type}
        name={name}
        required={required}
        className="w-full border-b border-sand bg-transparent py-3 font-light text-ink outline-none transition-colors duration-300 focus:border-gold"
      />
    </div>
  );
}

function SelectField({
  label,
  name,
  options,
  className = "",
}: {
  label: string;
  name: string;
  options: string[];
  className?: string;
}) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      <select
        name={name}
        defaultValue=""
        className="w-full appearance-none border-b border-sand bg-transparent py-3 font-light text-ink outline-none transition-colors duration-300 focus:border-gold"
      >
        <option value="" disabled>
          Select…
        </option>
        {options.map((o) => (
          <option key={o} value={o} className="text-ink">
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

function ContactLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-sand/50 pb-5">
      <p className="text-[0.6rem] uppercase tracking-luxe text-stone">{label}</p>
      <p className="mt-1.5 font-display text-xl font-light text-ink">
        {label === "Email" ? <a href={`mailto:${value}`}>{value}</a> : value}
      </p>
    </div>
  );
}
