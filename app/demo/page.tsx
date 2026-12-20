import HeaderNav from "@/components/header-nav";
import DemoPageContent from "@/components/demo-page-content";

export const metadata = {
  title: "Demo - Global American LLC",
  description:
    "Take a guided tour of the Ship itSmart platform: import orders, compare carrier rates and generate labels. Book a live demo with the Global American team.",
};

export default function DemoPage() {
  return (
    <div className="flex flex-col min-h-screen text-foreground">
      <HeaderNav />
      {/* The section's own top padding clears the fixed header */}
      <main className="relative flex-1">
        <DemoPageContent />
      </main>
    </div>
  );
}
