"use client";

import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";
import { Package } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import LogisticsGlobe from "@/components/logistics-globe";
import { globeHubs } from "@/lib/warehouse-locations";
import { LIVE_DEMO_CONTACT_HREF } from "@/lib/demo";

export default function CTASection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <section
        ref={sectionRef}
        className="relative py-8 md:py-10 xl:py-12 overflow-hidden"
      >
        {/* Hero-matching Gradient Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-[#1e3a8a] via-[#3b82f6] to-[#60a5fa]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#ea8339] via-transparent to-transparent opacity-60" />
        </div>

        {/* Dark overlay for improved text contrast */}
        <div className="absolute inset-0 bg-black/20 z-10" />

        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-20 z-10">
          <div className="absolute top-10 left-10 w-32 h-32 transform rotate-12">
            <Image 
              src="/images/parcel1.png" 
              alt="" 
              width={128} 
              height={128} 
              className="w-full h-full object-contain"
            />
          </div>
          {/* Mirror of the top-left parcel, facing inwards */}
          <div className="absolute top-10 right-10 w-32 h-32 transform -rotate-12 -scale-x-100">
            <Image
              src="/images/parcel1.png"
              alt=""
              width={128}
              height={128}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="absolute bottom-20 left-20 w-40 h-40 transform rotate-45">
            <Image 
              src="/images/parcel1.png" 
              alt="" 
              width={160} 
              height={160} 
              className="w-full h-full object-contain"
            />
          </div>
          {/* Mirror of the bottom-left parcel, facing inwards */}
          <div className="absolute bottom-20 right-20 w-40 h-40 transform -rotate-45 -scale-x-100">
            <Image
              src="/images/parcel1.png"
              alt=""
              width={160}
              height={160}
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 max-w-7xl relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-16 items-center">
            {/* Content Column */}
            <div
              className={`transition-all duration-700 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
            >
              <h2 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-6 lg:mb-8 leading-tight">
                One Platform for Your Entire <span className="text-[#EB993C] whitespace-nowrap">Supply Chain</span>
              </h2>
              <p className="text-base md:text-lg lg:text-xl text-white/90 mb-8 lg:mb-10 leading-relaxed max-w-2xl">
                Whether you are shipping daily orders through our parcel division,{" "}
                <span className="font-semibold text-white whitespace-nowrap">Ship<span className="text-[#EB993C]">it</span> Smart</span>, or moving
                international cargo with our freight division,{" "}
                <span className="font-semibold text-white whitespace-nowrap">Freight<span className="text-[#EB993C]">it</span> Smart</span>, you manage everything in one
                place—giving you total visibility, better rates, and smarter logistics worldwide.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 lg:gap-5">
                <Button
                  asChild
                  size="lg"
                  className="bg-[#EB993C] hover:bg-[#d88730] text-white font-semibold px-8 lg:px-10 py-4 lg:py-5 text-base lg:text-lg xl:text-xl rounded-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
                >
                  <Link href="/contact">Contact Us →</Link>
                </Button>
                {/* Opens the contact form with "Live demo requested" ticked */}
                <Button
                  asChild
                  size="lg"
                  className="bg-[#EB993C] hover:bg-[#d88730] text-white font-semibold px-8 lg:px-10 py-4 lg:py-5 text-base lg:text-lg xl:text-xl rounded-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
                >
                  <Link href={LIVE_DEMO_CONTACT_HREF}>Book a Platform Demo</Link>
                </Button>
              </div>
            </div>

            {/* Illustration Column */}
            <div
              className={`relative transition-all duration-700 ${
                isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"
              }`}
              style={{ transitionDelay: "200ms" }}
            >
              <div className="relative flex justify-center lg:justify-end items-center">
                {/* Spinning globe with our facilities and shipping lanes */}
                <div
                  className="relative w-72 h-72 md:w-[22rem] md:h-[22rem] lg:w-[460px] lg:h-[460px] xl:w-[540px] xl:h-[540px]"
                  role="img"
                  aria-label="Globe showing our facilities and shipping lanes"
                >
                  <LogisticsGlobe
                    hubs={globeHubs}
                    simplified
                    className="absolute inset-0"
                    fallback={
                      <img
                        src="/images/globe-jig.png"
                        alt="Global Logistics Solutions"
                        className="w-full h-full object-contain drop-shadow-2xl"
                      />
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
