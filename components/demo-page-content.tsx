"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { CloudDownload, BarChart3, FileText, MonitorPlay } from "lucide-react";
import { LIVE_DEMO_CONTACT_HREF } from "@/lib/demo";

// The guided tour shown in the frame: paste the Supademo embed link here,
// e.g. "https://app.supademo.com/demo/<id>". The Ship itSmart site this page
// came from still has the placeholder id, which Supademo answers with a
// "File Not Found" page, so while this is empty the frame shows a
// "coming soon" panel instead.
const DEMO_EMBED_URL = "";

const demoFeatures = [
  {
    title: "Import Orders",
    text: "See how easy it is to import from marketplaces",
    icon: CloudDownload,
    card: "from-[#D4E2FF]",
    tile: "bg-[#1F447B]",
  },
  {
    title: "Compare Rates",
    text: "Real-time rate comparison across carriers",
    icon: BarChart3,
    card: "from-[#FFF4E6]",
    tile: "bg-[#EB993C]",
  },
  {
    title: "Generate Labels",
    text: "Create and print shipping labels instantly",
    icon: FileText,
    card: "from-[#E8F5E8]",
    tile: "bg-[#22C55E]",
  },
];

export default function DemoPageContent() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      // Low threshold: the section is far taller than the screen, so a
      // larger fraction might never be in view at once
      { threshold: 0.05 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const fade = isVisible
    ? "opacity-100 translate-y-0"
    : "opacity-0 translate-y-4";

  return (
    <section
      ref={sectionRef}
      id="demo"
      className="pt-28 pb-16 md:pt-32 md:pb-20"
    >
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div
          className={`text-center mb-10 lg:mb-14 transition-all duration-700 ${fade}`}
        >
          <div className="inline-block mb-6">
            <span className="bg-[#EB993C] text-white px-6 py-3 rounded-full text-sm font-semibold border-2 border-[#1F447B]">
              LIVE DEMO
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#1F447B] mb-6">
            Experience <span className="text-[#EB993C]">Ship itSmart</span>
          </h1>
          <p className="text-lg text-[#324A6D] max-w-3xl mx-auto leading-relaxed">
            Take a guided tour through our platform and discover how Ship
            itSmart can revolutionize your shipping workflow. No signup
            required.
          </p>
        </div>

        {/* Demo container */}
        <div
          className={`transition-all duration-700 ${fade}`}
          style={{ transitionDelay: "200ms" }}
        >
          <div className="rounded-3xl shadow-2xl p-4 md:p-8 border-2 border-[#1F447B] bg-white relative overflow-hidden">
            {/* Corner pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 opacity-5">
              <div className="w-full h-full bg-[#EB993C] rounded-bl-full"></div>
            </div>
            <div className="absolute bottom-0 left-0 w-24 h-24 opacity-5">
              <div className="w-full h-full bg-[#1F447B] rounded-tr-full"></div>
            </div>

            <div className="relative bg-gradient-to-br from-gray-50 to-white rounded-2xl p-4 sm:p-6 md:p-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-[#1F447B] mb-4">
                  Interactive Platform Demo
                </h2>
                <p className="text-[#324A6D] max-w-2xl mx-auto">
                  Click through our demo to see how easy it is to import
                  orders, compare rates, and manage your shipments all in one
                  place.
                </p>
              </div>

              {/* Browser-style frame around the tour */}
              <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-[#1F447B] to-[#324A6D] p-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <div className="flex-1 text-center">
                      <span className="text-white text-sm font-medium">
                        Ship itSmart Demo
                      </span>
                    </div>
                  </div>
                </div>

                {DEMO_EMBED_URL ? (
                  <div className="relative w-full aspect-video">
                    <iframe
                      src={DEMO_EMBED_URL}
                      className="absolute inset-0 w-full h-full border-0"
                      allow="clipboard-write"
                      allowFullScreen
                      loading="lazy"
                      title="Ship itSmart Platform Demo"
                    />
                  </div>
                ) : (
                  <div className="flex min-h-[18rem] w-full flex-col items-center justify-center bg-gradient-to-br from-[#D4E2FF]/60 to-white px-6 py-12 text-center md:aspect-video">
                    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1F447B]">
                      <MonitorPlay
                        className="h-8 w-8 text-white"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mb-2 text-xl font-bold text-[#1F447B] md:text-2xl">
                      Interactive tour coming soon
                    </h3>
                    <p className="mb-6 max-w-md text-[#324A6D]">
                      In the meantime, book a live demo and our team will walk
                      you through the platform.
                    </p>
                    <Link
                      href={LIVE_DEMO_CONTACT_HREF}
                      className="font-semibold text-[#EB993C] underline-offset-4 transition-colors hover:text-[#d97706] hover:underline"
                    >
                      Book a Live Demo →
                    </Link>
                  </div>
                )}
              </div>

              {/* What the tour covers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
                {demoFeatures.map(({ title, text, icon: Icon, card, tile }) => (
                  <div
                    key={title}
                    className={`text-center p-6 bg-gradient-to-br ${card} to-white rounded-xl border border-gray-100`}
                  >
                    <div
                      className={`w-12 h-12 ${tile} rounded-lg flex items-center justify-center mx-auto mb-4`}
                    >
                      <Icon className="w-6 h-6 text-white" aria-hidden="true" />
                    </div>
                    <h3 className="font-bold text-[#1F447B] mb-2">{title}</h3>
                    <p className="text-sm text-[#324A6D]">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Call to action */}
        <div
          className={`text-center mt-12 lg:mt-16 transition-all duration-700 ${fade}`}
          style={{ transitionDelay: "400ms" }}
        >
          <div className="rounded-2xl shadow-xl p-8 md:p-12 max-w-4xl mx-auto border-2 border-[#1F447B] bg-white">
            <h2 className="text-3xl font-bold text-[#1F447B] mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-lg text-[#324A6D] mb-8 max-w-2xl mx-auto">
              Experience the full power of Ship itSmart with a personalized
              demo tailored to your business needs.
            </p>
            <div className="flex justify-center">
              <Link
                href={LIVE_DEMO_CONTACT_HREF}
                className="border-2 border-[#1F447B] bg-[#EB993C] hover:bg-[#d97706] text-white font-semibold px-8 py-4 rounded-full text-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
              >
                Book a Live Demo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
