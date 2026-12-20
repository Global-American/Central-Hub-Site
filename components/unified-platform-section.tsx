"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  LayoutDashboard,
  Scale,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { brands } from "@/lib/brands";

// Homepage section between the hero and the brand cards: why the two
// divisions share one platform. Its picture is the two divisions' logos
// flowing into the company's own.

const divisions = brands.filter((brand) => brand.division);

const benefits: Array<{ icon: LucideIcon; title: string; text: string }> = [
  {
    icon: LayoutDashboard,
    title: "One Login, Total Visibility",
    text: "Track a single e-commerce package alongside an international ocean container from the exact same dashboard, with no switching systems or chasing updates across multiple providers.",
  },
  {
    icon: Scale,
    title: "Smarter Mode Selection",
    text: "Not sure whether a shipment should move as multi-piece parcel, airfreight, or ocean freight? Our platform and consulting team help you compare options side-by-side so you always choose the most cost-effective method.",
  },
  {
    icon: TrendingUp,
    title: "Built to Scale With You",
    text: "Start by automating daily parcel orders through Ship\u00a0itSmart, and seamlessly expand into global air and ocean logistics with Freight\u00a0itSmart as your business grows, without ever migrating platforms.",
  },
];

// The two lines of the picture, in its 640 x 96 drawing: each leaves the
// middle of a division's logo (a quarter and three quarters of the way
// across) and they meet at the middle of the bottom edge
const FLOW_PATHS = [
  "M160 0 C160 62 320 34 320 96",
  "M480 0 C480 62 320 34 320 96",
];
const FLOW_COLORS = ["#EB993C", "#1F447B"];

/** Whether the element is on screen now, and whether it ever has been */
function useOnScreen<T extends HTMLElement>(threshold: number) {
  const ref = useRef<T>(null);
  const [isOnScreen, setIsOnScreen] = useState(false);
  const [wasSeen, setWasSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsOnScreen(entry.isIntersecting);
        if (entry.isIntersecting) setWasSeen(true);
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isOnScreen, wasSeen };
}

/** Fades its children up the first time they scroll into view */
function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, wasSeen } = useOnScreen<HTMLDivElement>(0.15);
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 motion-reduce:transition-none ${
        wasSeen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      } ${className ?? ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export default function UnifiedPlatformSection() {
  const flow = useOnScreen<HTMLDivElement>(0.4);

  return (
    <section
      id="platform"
      aria-labelledby="platform-title"
      className="pt-20 md:pt-24"
    >
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <Badge variant="outline" className="title-flow text-xs mb-4">
            Why One Unified Platform?
          </Badge>
          <h2
            id="platform-title"
            className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4"
          >
            Two Specialized Divisions.{" "}
            {/* On a line of its own, so that it is not split after "One" */}
            <span className="block text-accent">One Seamless Platform.</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Most businesses juggle separate logins, disconnected tracking
            tools, and multiple vendors for parcel and freight. Global American
            LLC brings both worlds together under one roof.
          </p>
        </Reveal>

        {/* The picture: the two divisions flow into one platform. Its lines
            draw themselves the first time it is seen (data-drawn), and the
            dots travel only while it is on screen (data-live). */}
        <div
          ref={flow.ref}
          data-drawn={flow.wasSeen}
          data-live={flow.isOnScreen}
          className="platform-flow mx-auto mt-10 max-w-2xl md:mt-12"
        >
          {/* No gap between the halves, so that the logos' middles are a
              quarter and three quarters of the way across, where the lines
              start */}
          <ul className="grid grid-cols-2">
            {divisions.map((brand) => (
              <li key={brand.id} className="flex justify-center px-1.5 sm:px-2">
                <div className="platform-flow-source flex w-full max-w-[250px] flex-col items-center rounded-2xl border-2 border-[#1F447B] bg-white px-3 py-3 shadow-sm sm:px-6 sm:py-4">
                  <Image
                    src={brand.logoColor}
                    alt={brand.name}
                    width={1480}
                    height={390}
                    sizes="160px"
                    className="h-6 w-[104px] object-contain sm:h-8 sm:w-40"
                  />
                  <p className="mt-2 whitespace-nowrap text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-[#EB993C] sm:text-xs sm:tracking-[0.2em]">
                    {brand.division}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <svg
            viewBox="0 0 640 96"
            aria-hidden="true"
            className="block w-full overflow-visible"
            fill="none"
          >
            {FLOW_PATHS.map((d) => (
              <path
                key={d}
                d={d}
                stroke="#1F447B"
                strokeOpacity="0.18"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
            {FLOW_PATHS.map((d, index) => (
              <path
                key={d}
                d={d}
                pathLength={1}
                className="platform-flow-line"
                stroke={FLOW_COLORS[index]}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            ))}
            {FLOW_PATHS.map((d, index) => (
              <circle
                key={d}
                r="5"
                className="platform-flow-dot"
                fill={FLOW_COLORS[index]}
                style={{
                  offsetPath: `path("${d}")`,
                  animationDelay: `${1.2 + index * 0.35}s`,
                }}
              />
            ))}
          </svg>

          <div className="flex justify-center">
            <div className="platform-flow-target relative rounded-2xl border-2 border-[#1F447B] bg-white px-6 py-4 shadow-lg sm:px-8">
              {/* A ring that goes out from it as the dots arrive */}
              <span
                aria-hidden="true"
                className="platform-flow-ring absolute -inset-0.5 rounded-2xl border-2 border-[#EB993C]"
              />
              <Image
                src="/gaLogo.svg"
                alt="Global American LLC"
                width={136}
                height={41}
                className="mx-auto h-9 w-auto sm:h-10"
              />
              <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1F447B] sm:text-xs">
                One Unified Platform
              </p>
            </div>
          </div>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-6 md:mt-12 md:grid-cols-3 lg:gap-8">
          {benefits.map((benefit, index) => (
            <li key={benefit.title} className="flex">
              <Reveal delay={index * 120} className="flex w-full">
                <div className="group w-full rounded-2xl border-2 border-[#1F447B] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#EB993C] hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EB993C]/15 text-[#EB993C] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#EB993C] group-hover:text-white motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                    <benefit.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  {/* Two lines' room where the longest title takes two (it fits
                      on one from xl up), so the three texts start level */}
                  <h3 className="mt-5 text-xl font-bold leading-snug text-[#1F447B] md:min-h-[3.4375rem] xl:min-h-0">
                    {benefit.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[#324A6D]">
                    {benefit.text}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal className="mt-10 flex justify-center md:mt-12">
          <Link
            href="/demo"
            className="group inline-flex items-center justify-center gap-2 rounded-md bg-accent px-7 py-3.5 text-center text-base font-semibold text-accent-foreground shadow-lg transition-all duration-300 hover:scale-105 hover:bg-accent/90 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:scale-100 sm:text-lg"
          >
            See How Our Unified Platform Works
            <ArrowRight
              className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
