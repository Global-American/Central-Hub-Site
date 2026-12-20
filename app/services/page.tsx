import HeaderNav from "@/components/header-nav";
import ServicesSection from "@/components/services-section";
import FAQSection from "@/components/faq-section";

export const metadata = {
  title: "Services - Global American LLC",
  description:
    "Ship itSmart, Freight itSmart, Return itSmart and Fulfill itSmart: shipping, freight, returns and fulfillment platforms from Global American LLC.",
};

export default function ServicesPage() {
  return (
    <div className="flex flex-col min-h-screen text-foreground">
      <HeaderNav />
      {/* The section's own top padding clears the fixed header */}
      <main className="relative flex-1">
        <ServicesSection />
        {/* The same questions as on the homepage, as wide as the services
            above them and under a line like the ones between those */}
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="border-t border-[#1F447B]" />
        </div>
        <div className="pt-12 md:pt-16">
          <FAQSection widthClassName="max-w-6xl px-4 sm:px-6 lg:px-8" />
        </div>
      </main>
    </div>
  );
}
