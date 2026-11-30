import HeaderNav from "@/components/header-nav";
import Footer from "@/components/Footer";
import AboutPageContent from "@/components/about-page-content";

export const metadata = {
  title: "About Us - Global American LLC",
  description:
    "Global American LLC combines multi-carrier parcel technology with independent freight consulting, giving modern businesses one unified platform to manage every shipment.",
};

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen text-foreground">
      <HeaderNav />
      <main className="relative flex-1">
        <AboutPageContent />
      </main>
    </div>
  );
}
