"use client";

import { useState, useEffect, useRef } from "react";
import WarehouseLocationsSection from "@/components/warehouse-locations-section";
import Image from "next/image";
import { brands } from "@/lib/brands";

// The two divisions described on this page. Logos come from the shared brand
// list so they stay in step with the rest of the site.
const divisions = [
  {
    name: "Ship itSmart",
    division: "Parcel Division",
    logo: brands[0].logoColor,
    description:
      "A high-speed, multi-carrier shipping platform that connects directly to UPS, FedEx, DHL, and major e-commerce platforms—helping businesses automate order fulfillment and lock in competitive parcel rates in seconds.",
  },
  {
    name: "Freight itSmart",
    division: "Freight Division",
    logo: brands[1].logoColor,
    description:
      "An independent freight consultancy specializing in global airfreight and ocean freight—helping businesses design smarter, unbiased international supply chain strategies without traditional freight forwarder markups.",
  },
];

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

  return (
    <div className="relative">
      {/* Content */}
      <section id="about" className="pt-20 md:pt-28 lg:pt-36 pb-8 md:pb-12 lg:pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={aboutRef}
          className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16 lg:mb-20 transition-all duration-700 ${
            isAboutVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4"
          }`}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EB993C] mb-4">
              About Us
            </p>
            <h1 className="text-3xl md:text-4xl font-bold leading-tight text-[#1F447B] mb-6">
              Smarter Logistics, Built on{" "}
              <span className="text-[#EB993C]">
                Transparency and Technology
              </span>
            </h1>
            <p className="text-xl font-medium leading-relaxed text-[#1F447B] mb-6">
              Global American LLC combines multi-carrier parcel technology with
              independent freight consulting—giving modern businesses one
              unified platform to manage every shipment.
            </p>
            <p className="text-lg text-[#324A6D]">
              At Global American LLC, we believe shipping shouldn&apos;t require
              juggling disconnected software, opaque carrier contracts, and
              multiple logistics vendors. We built our company around a simple
              idea: give businesses specialized expertise across every mode of
              transport, all accessible through one seamless platform.
            </p>
          </div>
          <div className="flex justify-center">
            {/* Placeholder until the team photo is ready: replace the file to swap it */}
            <Image
              src="/images/team-placeholder.png"
              alt="The Global American team"
              width={446}
              height={241}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="w-full max-w-[560px] h-auto rounded-2xl border-2 border-[#1F447B] shadow-lg"
            />
          </div>
        </div>

        {/* Our two divisions */}
        <div
          ref={divisionsRef}
          className={`mb-16 lg:mb-20 transition-all duration-700 ${
            isDivisionsVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4"
          }`}
        >
          <p className="text-lg text-[#324A6D] mb-8 max-w-3xl mx-auto text-center">
            To deliver the best of both worlds, we operate through two
            dedicated divisions:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {divisions.map((division) => (
              <div
                key={division.name}
                className="rounded-2xl border-2 border-[#1F447B] bg-white p-6 md:p-8 shadow-lg"
              >
                <Image
                  src={division.logo}
                  alt=""
                  width={1480}
                  height={390}
                  sizes="240px"
                  className="h-9 md:h-10 w-auto object-contain object-left"
                />
                <h3 className="mt-5 text-xl font-bold text-[#1F447B]">
                  {division.name}{" "}
                  <span className="font-semibold text-[#EB993C]">
                    ({division.division})
                  </span>
                </h3>
                <p className="mt-3 leading-relaxed text-[#324A6D]">
                  {division.description}
                </p>
              </div>
            ))}
          </div>
          <p className="text-lg text-[#324A6D] mt-10 max-w-4xl mx-auto text-center">
            Whether you are shipping a single online order across town or
            coordinating global air and ocean cargo, Global American gives you
            the technology, market insight, and hands-on support to move your
            business forward.
          </p>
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
                className="w-64 h-64 rounded-lg mb-6 mx-auto overflow-hidden transition-transform duration-300 hover:scale-105 cursor-pointer bg-white border-2 border-[#1F447B]"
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
                className="w-64 h-64 rounded-lg mb-6 mx-auto flex items-center justify-center transition-transform duration-300 hover:scale-105 cursor-pointer bg-white border-2 border-[#1F447B]"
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
                className="w-64 h-64 rounded-lg mb-6 mx-auto flex items-center justify-center transition-transform duration-300 hover:scale-105 cursor-pointer bg-white border-2 border-[#1F447B]"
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
                className="w-64 h-64 rounded-lg mb-6 mx-auto flex items-center justify-center transition-transform duration-300 hover:scale-105 cursor-pointer bg-white border-2 border-[#1F447B]"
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
