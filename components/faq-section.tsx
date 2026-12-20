"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ArrowRight, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Homepage FAQ. The answers are plain text because they are also published
// as FAQPage structured data (the JSON-LD script at the end of the section);
// an answer's optional links are drawn as buttons under it.
const faqs: Array<{
  question: string;
  answer: string;
  links?: Array<{ label: string; href: string }>;
}> = [
  {
    question:
      "Are Ship itSmart and Freight itSmart separate software platforms?",
    answer:
      "No. While Ship itSmart (parcel) and Freight itSmart (air and ocean freight) operate as two specialized divisions within Global American LLC, both are built into one unified customer platform. You use a single login and dashboard to manage daily parcel orders alongside international freight shipments.",
  },
  {
    question: "Which e-commerce sites and carriers connect to Ship itSmart?",
    answer:
      "Ship itSmart integrates directly with UPS, FedEx, and DHL for real-time rate shopping and tracking. On the e-commerce side, our platform connects seamlessly with Amazon, TikTok Shop, eBay, Temu, WooCommerce, and Shopify to automatically import your orders and eliminate manual data entry.",
  },
  {
    question:
      "How is a freight consultant different from a traditional freight forwarder?",
    answer:
      "Traditional freight forwarders often push specific carrier contracts or bundle hidden markups into your shipping rates. As independent freight consultants, Freight itSmart works strictly on your behalf—analyzing the market, benchmarking airfreight and ocean freight options, and recommending the most cost-effective, reliable routes tailored to your exact timeline and budget.",
  },
  {
    question: "Can we start with just parcel shipping and add freight later?",
    answer:
      "Yes. Many clients start by automating their domestic and international parcel shipping through Ship itSmart and expand into Freight itSmart as their supply chain grows. Because everything runs on the same platform, adding air or ocean freight requires zero software migration.",
  },
  {
    question: "How do I get started or see the platform in action?",
    answer:
      "You can request a personalized shipping rate analysis or book a walkthrough of our unified platform directly through our website. Our team will review your current parcel or freight profile and show you where you can save time and reduce shipping spend.",
    links: [
      { label: "Request a quote", href: "/quote" },
      { label: "Book a walkthrough", href: "/contact" },
    ],
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function FAQSection({
  // How wide the section's content is and its side padding. The default is
  // the homepage's; a page with a narrower column passes its own, so that
  // the questions line up with the rest of it.
  widthClassName = "max-w-7xl px-6 sm:px-8 lg:px-8 xl:px-12",
}: {
  widthClassName?: string;
}) {
  // Arriving on /#faq (the footer link, from another page or a fresh load):
  // the browser jumps to the section before the brand carousel above has
  // pinned itself, and the pin then adds its scroll distance above us, so the
  // jump lands well short. Jump again once the pin has been measured, and
  // after each re-measure, until the visitor scrolls or a few seconds pass.
  useEffect(() => {
    if (window.location.hash !== "#faq") return;

    const jump = () =>
      document.getElementById("faq")?.scrollIntoView({ behavior: "auto" });
    const stop = () => {
      ScrollTrigger.removeEventListener("refresh", jump);
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      userScroll.forEach((type) => window.removeEventListener(type, stop));
    };
    const userScroll = ["wheel", "touchstart", "keydown"] as const;

    const frame = requestAnimationFrame(jump);
    const timer = setTimeout(stop, 3000);
    ScrollTrigger.addEventListener("refresh", jump);
    userScroll.forEach((type) =>
      window.addEventListener(type, stop, { passive: true })
    );
    return stop;
  }, []);

  return (
    // No overflow-hidden here: it would stop the heading column from sticking
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative pb-16 md:pb-20 lg:pb-24 xl:pb-28"
    >
      <div className={`container mx-auto ${widthClassName}`}>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          {/* Heading column; stays in view on desktop while the answers scroll */}
          <div className="text-center lg:sticky lg:top-28 lg:self-start lg:text-left">
            <Badge
              variant="outline"
              className="title-flow text-xs md:text-sm mb-4 lg:mb-5"
            >
              FAQ
            </Badge>
            <h2
              id="faq-heading"
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4 lg:mb-6 leading-tight"
            >
              Frequently Asked <span className="text-accent">Questions</span>
            </h2>
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Quick answers about our platform, our carriers and integrations,
              and how parcel and freight work together.
            </p>

            {/* Desktop only; on smaller screens it follows the questions */}
            <div className="hidden lg:block mt-10">
              <StillHaveQuestions />
            </div>
          </div>

          {/* Questions */}
          <div>
            <AccordionPrimitive.Root
              type="single"
              collapsible
              defaultValue="faq-0"
              className="space-y-4"
            >
              {faqs.map((faq, index) => (
                <AccordionPrimitive.Item
                  key={faq.question}
                  value={`faq-${index}`}
                  className="group rounded-2xl border border-[#1F447B]/25 bg-white shadow-sm transition-[border-color,box-shadow] duration-300 hover:border-[#1F447B]/60 data-[state=open]:border-[#1F447B] data-[state=open]:shadow-lg"
                >
                  <AccordionPrimitive.Header>
                    <AccordionPrimitive.Trigger className="flex w-full items-center gap-4 rounded-2xl px-5 py-5 text-left md:px-7 md:py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EB993C] focus-visible:ring-offset-2">
                      <span className="flex-1 text-base md:text-lg font-semibold leading-snug text-[#1F447B]">
                        {faq.question}
                      </span>
                      {/* Plus that turns into a cross when the answer is open */}
                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-[#1F447B] transition-[transform,background-color,color] duration-300 group-data-[state=open]:rotate-45 group-data-[state=open]:bg-[#EB993C] group-data-[state=open]:text-white motion-reduce:transition-none"
                      >
                        <Plus className="h-5 w-5" />
                      </span>
                    </AccordionPrimitive.Trigger>
                  </AccordionPrimitive.Header>
                  {/* Always mounted so every answer is in the page's HTML for
                      search engines. A closed answer is collapsed to a
                      zero-height grid row and made invisible, which also
                      takes its links out of the tab order. */}
                  <AccordionPrimitive.Content
                    forceMount
                    className="grid transition-[grid-template-rows,visibility] duration-300 ease-out data-[state=closed]:invisible data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr] motion-reduce:transition-none"
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="px-5 pb-6 md:px-7 md:pb-7 md:pr-20">
                        <p className="text-sm md:text-base leading-relaxed text-[#324A6D]">
                          {faq.answer}
                        </p>
                        {faq.links && (
                          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
                            {faq.links.map((link) => (
                              <Link
                                key={link.href}
                                href={link.href}
                                className="group/link inline-flex items-center gap-1.5 text-sm md:text-base font-semibold text-[#EB993C] hover:text-[#d88730] transition-colors"
                              >
                                {link.label}
                                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1" />
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </AccordionPrimitive.Content>
                </AccordionPrimitive.Item>
              ))}
            </AccordionPrimitive.Root>

            <div className="mt-8 lg:hidden">
              <StillHaveQuestions />
            </div>
          </div>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </section>
  );
}

function StillHaveQuestions() {
  return (
    <div className="rounded-2xl border border-[#1F447B] bg-white p-6 lg:p-7 shadow-lg text-center lg:text-left">
      <h3 className="text-lg lg:text-xl font-bold text-[#1F447B] mb-2">
        Still have questions?
      </h3>
      <p className="text-sm lg:text-base text-[#324A6D] leading-relaxed mb-5">
        Tell us what you ship and our team will get back to you with answers.
      </p>
      <Button
        asChild
        className="bg-[#EB993C] hover:bg-[#d88730] text-white font-semibold px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
      >
        <Link href="/contact">
          Contact Us <ArrowRight className="ml-1 h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}
