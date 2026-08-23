"use client";

import Image from "next/image";
import Reveal from "./Reveal";

const points = [
  {
    title: "Non-combustible framing",
    description:
      "Cold-formed steel framing supports a more fire-conscious structural approach.",
  },
  {
    title: "Precision-engineered assembly",
    description:
      "A repeatable framing system supports dimensional control and efficient on-site execution.",
  },
  {
    title: "Layered enclosure strategy",
    description:
      "Sheathing, weather protection, and insulation complete the building envelope in coordinated stages.",
  },
];

export default function ResilientConstruction() {
  return (
    <section
      id="construction-approach"
      className="relative overflow-hidden bg-bone px-6 py-24 md:px-12 md:py-32"
    >
      <div className="mx-auto max-w-[1400px]">
        <Reveal className="max-w-3xl">
          <p className="eyebrow mb-5">Construction Approach</p>
          <h2 className="font-display text-4xl font-light leading-[1.08] text-ink sm:text-5xl md:text-6xl">
            Built for greater resilience
          </h2>
          <p className="mt-6 max-w-2xl text-[0.95rem] font-light leading-relaxed text-graphite/85">
            Selected projects can incorporate modern cold-formed steel framing
            and layered enclosure systems as part of a durability-focused,
            fire-conscious construction approach.
          </p>
        </Reveal>

        <Reveal delay={0.08} className="mt-12">
          <div className="relative aspect-[16/9] overflow-hidden bg-ink shadow-[0_24px_70px_rgba(21,19,15,0.10)]">
            <Image
              src="/images/fire-resilient-steel-construction.webp"
              alt="Cold-formed steel framing and structural assembly during residential construction"
              fill
              sizes="(min-width: 1440px) 1400px, 100vw"
              className="object-cover"
              priority={false}
            />
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 border-l border-t border-sand/60 md:grid-cols-3">
          {points.map((point, index) => (
            <Reveal key={point.title} delay={0.05 * index}>
              <div className="h-full border-b border-r border-sand/60 bg-ivory/55 p-7 md:p-8">
                <span className="font-display text-2xl font-light text-gold">
                  0{index + 1}
                </span>
                <h3 className="mt-4 font-display text-2xl font-light leading-snug text-ink">
                  {point.title}
                </h3>
                <p className="mt-3 text-sm font-light leading-relaxed text-graphite/80">
                  {point.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-6 max-w-3xl text-[0.72rem] font-light leading-relaxed text-stone">
          Representative construction imagery. Final structural systems,
          assemblies, specifications, and fire-performance requirements vary by
          project and remain subject to engineering, approvals, applicable
          codes, and project documentation.
        </p>
      </div>
    </section>
  );
}
