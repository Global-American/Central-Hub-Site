"use client";

import { useState, useEffect, useRef } from "react";
import WarehouseLocationsSection from "@/components/warehouse-locations-section";
import Image from "next/image";
import { brands } from "@/lib/brands";

// The four divisions, with their logos and names taken from the shared brand
// data, and what the About page says about each. One with nothing here yet
// is a card with only its logo.
const DIVISION_COPY: Record<number, { headline: string; body: string }> = {
  1: {
    headline: "High-Speed Multi-Carrier Parcel Shipping",
    body: "Connect directly to UPS, FedEx, and DHL while automatically pulling orders from Amazon, TikTok Shop, eBay, Temu, WooCommerce, and Shopify. Compare live rates in seconds, automate shipping rules, and track every package in real time.",
  },
  2: {
    headline: "Consultative Air & Ocean Freight Solutions",
    body: "As independent freight consultants, not traditional forwarders, we design smarter, unbiased airfreight and ocean freight strategies tailored to your supply chain. Benchmark competitive rates, optimize transit times, and track global cargo from one login.",
  },
};
const divisions = brands;
// What a division is called on its card. The shared brand data names only
// the parcel and freight divisions (the homepage and the services page show
// those two differently), so the others are named here from their labels:
// "Returns Division", "Fulfillment Division".
const divisionName = (brand: (typeof brands)[number]) =>
  brand.division ?? `${brand.label} Division`;

export default function AboutPageContent() {
  const [isAboutVisible, setIsAboutVisible] = useState(false);
  const [isDivisionsVisible, setIsDivisionsVisible] = useState(false);
  const [isTeamVisible, setIsTeamVisible] = useState(false);
  const aboutRef = useRef<HTMLDivElement>(null);
  const divisionsRef = useRef<HTMLDivElement>(null);
  const teamRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === aboutRef.current && entry.isIntersecting) {
            setIsAboutVisible(true);
          }
          if (entry.target === divisionsRef.current && entry.isIntersecting) {
            setIsDivisionsVisible(true);
          }
          if (entry.target === teamRef.current && entry.isIntersecting) {
            setIsTeamVisible(true);
          }
        });
      },
      // Low enough that the tall, stacked blocks still trigger on a phone
      { threshold: 0.15 }
    );

    if (aboutRef.current) observer.observe(aboutRef.current);
    if (divisionsRef.current) observer.observe(divisionsRef.current);
    if (teamRef.current) observer.observe(teamRef.current);

    return () => observer.disconnect();
  }, []);

  // Placeholder until the team photo is ready: replace the file to swap it
  const teamPicture = (
    <Image
      src="/images/team-placeholder.png"
      alt="The Global American team"
      width={446}
      height={241}
      sizes="(min-width: 1024px) 520px, 100vw"
      className="w-full max-w-[560px] h-auto rounded-2xl border-2 border-[#1F447B] shadow-lg"
    />
  );

  return (
    <div className="relative">
      {/* Content */}
      <section id="about" className="pt-20 md:pt-28 lg:pt-36 pb-8 md:pb-12 lg:pb-16">
        {/* max-w-6xl matches the header pill and the other pages; a bare
            `container` grows to 1536px/1920px on wide screens, which left the
            text far out past the header's left edge. */}
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          ref={aboutRef}
          className={`flow-root mb-16 lg:mb-20 transition-all duration-700 ${
            isAboutVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4"
          }`}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EB993C] mb-4">
            About Us
          </p>
          {/* From lg up the picture sits to the right of the title and the
              text runs beside it, then on under it at the full width. It
              has to come before them here for that. On smaller screens this
              one is hidden and the picture follows the text (below). */}
          <div className="hidden lg:block float-right ml-12 mb-5 mt-1 w-[46%]">
            {teamPicture}
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold leading-tight text-[#1F447B] mb-6">
              Smarter Logistics, Built on{" "}
              <span className="text-[#EB993C]">
                Transparency and Technology
              </span>
            </h1>
            <p className="text-lg text-[#324A6D] mb-6 [text-wrap:pretty]">
              Global American LLC is a comprehensive logistics provider built
              to be a true one-stop shop for end-to-end supply chain solutions.
              Through its specialized brands (Ship&nbsp;itSmart for parcel and
              courier services, Freight&nbsp;itSmart for domestic and
              international freight including air and sea, Return&nbsp;itSmart
              for return shipping and processing, and Fulfill&nbsp;itSmart for
              warehouse fulfillment), Global American delivers seamless,
              integrated logistics under one unified network. This brand-led
              approach allows customers to access tailored expertise across
              every stage of the logistics journey while benefiting from
              simplified operations, improved efficiency, and reliable,
              cost-effective global delivery.
            </p>
            <p className="text-lg text-[#324A6D] [text-wrap:pretty]">
              At Global American LLC, we believe shipping shouldn&apos;t mean
              juggling disconnected software, opaque carrier contracts, and
              multiple logistics vendors. So we pair a one-stop logistics
              service with intelligent, easy-to-use software that puts
              customers in control. Our &ldquo;Smart&rdquo; branding is
              informal and approachable, but behind it is a serious suite of
              tailored tools that simplifies logistics, increases visibility,
              and brings specialized expertise across every mode of transport
              together on one seamless platform.
            </p>
          </div>
          <div className="mt-10 flex justify-center lg:hidden">
            {teamPicture}
          </div>
        </div>

        {/* The four divisions */}
        <div
          ref={divisionsRef}
          className={`mb-16 lg:mb-20 transition-all duration-700 ${
            isDivisionsVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4"
          }`}
        >
          <p className="text-xl font-medium leading-relaxed text-[#1F447B] text-center max-w-3xl mx-auto mb-8 lg:mb-10">
            To deliver the best of all worlds, we operate through{" "}
            <span className="text-[#EB993C]">four dedicated divisions</span>,
            powered by{" "}
            <span className="text-[#EB993C]">one unified platform</span>:
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {divisions.map((brand) => (
              <li
                key={brand.id}
                className="rounded-2xl border-2 border-[#1F447B] bg-white p-6 md:p-8 shadow-sm"
              >
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#EB993C]">
                  {divisionName(brand)}
                </p>
                {/* The logo is the division's name; a fixed-height row keeps
                    the cards' text level though the logos differ in shape */}
                <h2 className="flex h-10 items-center">
                  <Image
                    src={brand.logoColor}
                    alt={brand.name}
                    width={1480}
                    height={390}
                    sizes="240px"
                    className="h-full w-auto max-w-full object-contain object-left"
                  />
                </h2>
                {DIVISION_COPY[brand.id] && (
                  <>
                    <h3 className="mt-5 text-xl font-bold leading-snug text-[#1F447B]">
                      {DIVISION_COPY[brand.id].headline}
                    </h3>
                    <p className="mt-3 text-lg leading-relaxed text-[#324A6D]">
                      {DIVISION_COPY[brand.id].body}
                    </p>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Our Team Section */}
        <div
          ref={teamRef}
          className={`text-center pb-4 md:pb-6 lg:pb-8 transition-all duration-700 ${
            isTeamVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4"
          }`}
          style={{ transitionDelay: "100ms" }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-[#1F447B] mb-4">
            Our <span className="text-[#EB993C]">Team</span>
          </h2>
          <p className="text-lg text-[#324A6D] mb-12 max-w-4xl mx-auto">
            A short introduction to your team members and why their background
            should inspire potential clients' confidence.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* The picture boxes are squares up to 256px that shrink with
                their column: at four across on a laptop a column is narrower
                than that, and a fixed size made the boxes overlap. */}
            {/* Avi Mechlowitz */}
            <div
              className={`text-center transition-all duration-700 ${
                isTeamVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "200ms" }}
            >
              <div
                className="w-full max-w-64 aspect-square rounded-lg mb-6 mx-auto overflow-hidden transition-transform duration-300 hover:scale-105 cursor-pointer bg-white border-2 border-[#1F447B]"
              >
                <Image
                  src="/images/team/avi-mechlowitz.jpg"
                  alt="Avi Mechlowitz"
                  width={296}
                  height={296}
                  sizes="256px"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-xl font-bold text-[#1F447B] mb-2">
                Avi Mechlowitz
              </h3>
              <p className="text-[#EB993C]">Founder</p>
            </div>

            {/* Andy Ebert */}
            <div
              className={`text-center transition-all duration-700 ${
                isTeamVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "300ms" }}
            >
              <div
                className="w-full max-w-64 aspect-square rounded-lg mb-6 mx-auto overflow-hidden transition-transform duration-300 hover:scale-105 cursor-pointer bg-white border-2 border-[#1F447B]"
              >
                <Image
                  src="/images/team/andy-ebert.jpg"
                  alt="Andy Ebert"
                  width={602}
                  height={602}
                  sizes="256px"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-xl font-bold text-[#1F447B] mb-2">
                Andy Ebert
              </h3>
              <p className="text-[#EB993C]">Business Leader</p>
            </div>

            {/* Michael Gastwirth */}
            <div
              className={`text-center transition-all duration-700 ${
                isTeamVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "400ms" }}
            >
              <div
                className="w-full max-w-64 aspect-square rounded-lg mb-6 mx-auto flex items-center justify-center transition-transform duration-300 hover:scale-105 cursor-pointer bg-white border-2 border-[#1F447B]"
              >
                <svg
                  className="w-20 h-20 text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L12 2L3 7V9H21ZM12 17.5C9.5 17.5 7.59 16.04 6.9 14H17.1C16.41 16.04 14.5 17.5 12 17.5ZM12 7.5C14 7.5 15.5 9 15.5 11H8.5C8.5 9 10 7.5 12 7.5Z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#1F447B] mb-2">
                Michael Gastwirth
              </h3>
              <p className="text-[#EB993C]">Business Leader</p>
            </div>

            {/* Jake Geller */}
            <div
              className={`text-center transition-all duration-700 ${
                isTeamVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: "500ms" }}
            >
              <div
                className="w-full max-w-64 aspect-square rounded-lg mb-6 mx-auto flex items-center justify-center transition-transform duration-300 hover:scale-105 cursor-pointer bg-white border-2 border-[#1F447B]"
              >
                <svg
                  className="w-20 h-20 text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L12 2L3 7V9H21ZM12 17.5C9.5 17.5 7.59 16.04 6.9 14H17.1C16.41 16.04 14.5 17.5 12 17.5ZM12 7.5C14 7.5 15.5 9 15.5 11H8.5C8.5 9 10 7.5 12 7.5Z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#1F447B] mb-2">
                Jake Geller
              </h3>
              <p className="text-[#EB993C]">Business Support</p>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* Warehouse Locations Section */}
      <WarehouseLocationsSection />
    </div>
  );
}
