"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { Comfortaa } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { brands } from "@/lib/brands";
import ItMark from "@/components/icons/it-mark";
import HangingLightBulb from "@/components/hanging-light-bulb";
import DeliveryArt from "@/components/delivery-art";
import FreightArt from "@/components/freight-art";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// The brand logos are custom lettering with no font file; Comfortaa is the
// closest web font (round, geometric, rounded ends), and its bold strokes match
// the weight of the logo "it" at the size the tagline draws it.
const comfortaa = Comfortaa({ subsets: ["latin"], weight: "700", display: "swap" });

// Card tagline set like the brand logo at the top of the card, in the logo's
// colours: one colour for the text and another for the "it". Every tagline
// ends in "itSmart", and its "it" is drawn as the logo mark; screen readers
// still get the word "it".
// A light bulb ends it like a glyph, sized in em so it scales with the text.
// Its box is one line tall so it never changes the line height; the bulb hangs
// out of it, placed so the glass is centred on the text. The last word stays
// with it so the bulb never wraps onto a line of its own.
function BrandTagline({
  tagline,
  color,
  itColor,
}: {
  tagline: string;
  color: string;
  itColor: string;
}) {
  const lastSpace = tagline.lastIndexOf(" ");

  return (
    <p
      className={`${comfortaa.className} ${color} mt-4 text-[1.05rem] leading-snug font-bold sm:mt-5 sm:text-[1.2rem] md:text-[1.35rem]`}
    >
      {tagline.slice(0, lastSpace + 1)}
      <span className="whitespace-nowrap">
        <span className="sr-only">it</span>
        {/* Sized so the top of the "t" is at Comfortaa's cap height; the stem
            sits on the baseline and the arrow dips just below it. */}
        <ItMark
          className={`${itColor} mr-[0.04em] inline-block h-[0.94em] w-[0.93em] align-[-0.02em]`}
        />
        {tagline.slice(lastSpace + 1).replace(/^it/, "")}
        <span className="relative ml-[0.5em] inline-block h-[1em] w-[1.95em] align-[-0.13em]">
          <HangingLightBulb className="absolute bottom-[-0.56em] left-0 h-[3.41em] w-[1.96em] overflow-visible" />
        </span>
      </span>
    </p>
  );
}

// The smallest a card's text is made to fit its card (see the fitting below)
const MIN_FIT = 0.6;

export default function OurBrandsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLDivElement>(".brand-card-item");
      if (cards.length <= 1) return;

      // Keep non-active cards below the viewport so only one card is visible at
      // a time. The first card is deliberately left alone: it must be visible
      // from the first paint with no entrance tween. A load-time fade-in used to
      // run here, but it shared the card's opacity with the scroll timeline
      // below, and if the tween stalled (hidden tab, slow load) the timeline
      // could capture opacity 0 as the card's resting state and it never showed.
      gsap.set(cards.slice(1), { yPercent: 100, autoAlpha: 1 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          pin: true,
          scrub: 1,
          end: () => `+=${(cards.length - 1) * window.innerHeight}`,
        },
      });

      // Every step declares both its start and end values (fromTo) so the
      // timeline never samples the DOM for a baseline and scrolling back always
      // restores a fully visible, unscaled card.
      cards.slice(0, -1).forEach((card, index) => {
        const nextCard = cards[index + 1];

        timeline
          // Next card slides up over the current one
          .fromTo(
            nextCard,
            { yPercent: 100 },
            { yPercent: 0, ease: "power2.inOut" }
          )
          // Current card tucks back slightly while it is being covered
          .fromTo(
            card,
            { scale: 1 },
            { scale: 0.96, ease: "power2.inOut" },
            "<" // start together with the slide-in above
          )
          // Hide the covered card only once the next one fully overlaps it
          .fromTo(card, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.01 });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // A card is a fixed height, and its text is as long as it is: where the
  // text is too much for the card (a long description, a short window), all
  // of the card's text half is made smaller together (CSS zoom, so the lines
  // run on further as it shrinks) until it fits. It is tried again whenever
  // the card changes size, and once the fonts are in.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const blocks = Array.from(
      section.querySelectorAll<HTMLElement>(".brand-card-fit")
    );
    const fit = (block: HTMLElement) => {
      const box = block.parentElement;
      const card = block.closest<HTMLElement>(".brand-card-box");
      if (!box || !card) return;
      // Too much text either makes its box taller than the card (side by
      // side with the picture, where the box is a grid cell) or hangs out
      // of a box that is the card's height (on its own, where the box
      // centres it: the half out of the bottom is what scrollHeight counts)
      const fits = () =>
        Math.max(box.offsetHeight, box.scrollHeight) <= card.clientHeight;
      block.style.zoom = "";
      if (fits()) return;
      let low = MIN_FIT;
      let high = 1;
      for (let step = 0; step < 7; step++) {
        const mid = (low + high) / 2;
        block.style.zoom = String(mid);
        if (fits()) low = mid;
        else high = mid;
      }
      block.style.zoom = String(low);
    };
    const fitAll = () => blocks.forEach(fit);
    fitAll();
    const observer = new ResizeObserver(fitAll);
    blocks.forEach((block) => {
      const card = block.closest(".brand-card-box");
      if (card) observer.observe(card);
    });
    document.fonts?.ready.then(fitAll);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="brands"
      // Card geometry lives in CSS variables so the section height can be derived
      // from it. The section used to be a full viewport tall, which left all
      // the space below the card empty; it now keeps only half of that gap.
      // The card top sits ~2.5rem below the header's subtitle, which ends
      // lower on phones where the heading wraps. From md up the card shrinks
      // on short windows so it still fits on screen below that; on phones it
      // is taller where the screen has the room, as the text takes more lines
      // there.
      className="relative overflow-hidden [--brand-card-top:20.5rem] md:[--brand-card-top:18.5rem] [--brand-card-h:clamp(320px,calc(100vh_-_var(--brand-card-top)_-_1.5rem),430px)] sm:[--brand-card-h:clamp(380px,calc(100vh_-_var(--brand-card-top)_-_1.5rem),440px)] md:[--brand-card-h:min(420px,calc(100vh_-_var(--brand-card-top)_-_1.5rem))] lg:[--brand-card-h:min(490px,calc(100vh_-_var(--brand-card-top)_-_1.5rem))] xl:[--brand-card-h:min(530px,calc(100vh_-_var(--brand-card-top)_-_1.5rem))] h-[calc((100vh_+_var(--brand-card-top)_+_var(--brand-card-h))_/_2)]"
    >
      {/* Section Header */}
      <div className="absolute top-0 left-0 right-0 z-50 px-4 md:px-8 pt-20 md:pt-24 pb-4">
        <div className="text-center">
          <Badge
            variant="outline"
            className="title-flow text-xs mb-4"
          >
            Our Services
          </Badge>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Smart Logistics <span className="text-accent">Platforms</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Discover our suite of intelligent logistics solutions designed to
            transform your supply chain operations.
          </p>
        </div>
      </div>

      <div
        ref={cardsContainerRef}
        className="absolute inset-0 flex items-start justify-center px-2 sm:px-4 pt-[var(--brand-card-top)]"
      >
        {brands.map((brand, i) => (
          <div
            key={brand.id}
            className="brand-card-item absolute flex h-full w-full items-start justify-center px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16"
            style={{ zIndex: i }}
          >
            {/* Inner wrapper for border and styling */}
            <div
              className={`brand-card-box relative w-full max-w-[83rem] rounded-3xl overflow-hidden shadow-2xl ${brand.color} border-2 border-white/20 h-[var(--brand-card-h)]`}
            >
              <div className="flex h-full lg:grid lg:grid-cols-2">
                {/* Text half. Less vertical padding on short windows, where
                    the card is shrunk to fit the screen. */}
                <div className="flex h-full w-full flex-col justify-center p-6 sm:p-8 md:p-10 lg:p-12 xl:p-14 lg:[@media(max-height:850px)]:py-6">
                  <div className={`brand-card-fit ${brand.textColor}`}>
                    <div className="mb-4 sm:mb-5 md:mb-6">
                      <h3 className="sr-only">{brand.name}</h3>
                      <Image
                        src={brand.logo}
                        alt={`${brand.name} logo`}
                        width={1480}
                        height={390}
                        priority={i === 0}
                        sizes="(min-width: 1280px) 320px, (min-width: 768px) 240px, 180px"
                        className="h-10 w-auto object-contain sm:h-12 md:h-14 lg:h-16 xl:h-20"
                      />
                    </div>
                    {/* The two divisions say which one they are and use the
                        division's own description */}
                    {brand.division && (
                      <p className="mb-2 text-base font-bold sm:mb-3 sm:text-lg md:text-xl lg:text-2xl">
                        {brand.name}{" "}
                        <span
                          className={`font-semibold ${brand.divisionColor}`}
                        >
                          ({brand.division})
                        </span>
                      </p>
                    )}
                    <p className="text-[11px] sm:text-xs md:text-sm lg:text-base xl:text-[1.05rem] leading-relaxed opacity-90 mb-5 sm:mb-6 max-w-4xl">
                      {brand.divisionDescription ?? brand.description}
                    </p>
                    <div>
                      <Button
                        asChild
                        size="lg"
                        className="bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-sm text-sm sm:text-base md:text-lg px-5 sm:px-6 md:px-8 py-3 sm:py-4 md:py-5 font-semibold transition-all hover:scale-105"
                      >
                        <a
                          href={brand.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Learn more about ${brand.name}`}
                        >
                          Learn More{" "}
                          <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                        </a>
                      </Button>
                    </div>
                    <BrandTagline
                      tagline={brand.tagline}
                      color={brand.taglineColor}
                      itColor={brand.taglineItColor}
                    />
                  </div>
                </div>

                {/* Image half. Ship itSmart's and Freight itSmart's pictures
                    are animated; they fit themselves in this box the way
                    object-contain does for the others, which is why the box
                    is a size container. */}
                <div className="hidden h-full items-center justify-center p-4 [container-type:size] lg:flex lg:p-6 xl:p-8">
                  {brand.art === "delivery" ? (
                    <DeliveryArt
                      alt={`${brand.name} illustration`}
                      sizes="(min-width: 1024px) 55vw, 1px"
                      className="-translate-x-6 scale-[1.2] xl:-translate-x-8"
                      baseClassName="drop-shadow-2xl"
                    />
                  ) : brand.art === "freight" ? (
                    <FreightArt
                      alt={`${brand.name} illustration`}
                      sizes="(min-width: 1024px) 55vw, 1px"
                      className="-translate-x-6 scale-[1.2] xl:-translate-x-8"
                      baseClassName="drop-shadow-2xl"
                    />
                  ) : (
                    <Image
                      src={brand.image}
                      alt={`${brand.name} illustration`}
                      width={720}
                      height={512}
                      className="h-full w-full -translate-x-6 scale-[1.2] object-contain drop-shadow-2xl xl:-translate-x-8"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
