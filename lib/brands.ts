// Shared by the homepage brand carousel and the /services page.

// Each brand's own site. Freight, Return and Fulfill itSmart currently show
// an under-maintenance page that sends visitors to our contact form. Also
// used by the footer and the Log In menu.
export const BRAND_URLS = {
  ship: "https://ship-it-smart.vercel.app/",
  freight: "https://freight-it-smart.vercel.app/",
  return: "https://return-it-smart.vercel.app/",
  fulfill: "https://fulfill-it-smart.vercel.app/",
} as const;

export const brands = [
  {
    id: 1,
    name: "Ship itSmart",
    // White logo for the coloured carousel cards
    logo: "/logos/ship-itsmart-card.png",
    // Full-colour logo for light backgrounds
    logoColor: "/logos/ship-itsmart.png",
    tagline: "Be Smart, Ship itSmart",
    summary:
      "Parcel shipping with discounted rates from global carriers, optimized routes and real-time tracking.",
    // (on the /services page; the homepage card has its own text, below)
    description:
      "Ship itSmart is the dedicated parcel division of Global American LLC. Our multi-carrier platform gives you instant access to top global carriers, including UPS, FedEx, and DHL, all in one place.",
    // Which of the company's two divisions this is, and how the division is
    // described: shown on the homepage card. Only Ship and Freight itSmart
    // are divisions; the other cards show `description`.
    division: "Parcel Division",
    divisionDescription:
      "Ship itSmart powers Global American’s parcel division. Our multi-carrier platform connects you to leading global carriers, including UPS, FedEx, and DHL, while integrating directly with major marketplaces and storefronts like Amazon, TikTok Shop, eBay, Temu, WooCommerce, and Shopify. Orders pull automatically into one dashboard, where our advanced quoting engine displays real-time pricing in seconds to secure the most competitive rates. With live tracking and automated shipping rules, Ship itSmart streamlines your parcel operations with unparalleled speed and precision. For smarter, more efficient domestic and international shipping solutions, choose Global American as your logistics partner.",
    // Colour of the division name on the homepage card
    divisionColor: "text-[#0F539A]",
    color: "bg-gradient-to-br from-[#EB993C] to-[#d88730]",
    textColor: "text-white",
    // Tagline colours, taken from the card logo: navy with a white "it" on
    // the orange cards, white with an orange "it" on the navy cards
    taglineColor: "text-[#0F539A]",
    taglineItColor: "text-white",
    image: "/card-thumbnails/ship-itsmart.png",
    // This picture is animated where it is shown (components/delivery-art.tsx,
    // which draws it from layers cut out of the file above)
    art: "delivery",
    // Detail copy for the /services page
    label: "Shipping",
    headline: "Smarter Parcel Shipping, Powered by Ship itSmart",
    // A feature is a line of text, or a title and what it means
    features: [
      {
        title: "Instant Rate Shopping",
        text: "Compare real-time pricing in seconds to lock in the most competitive rates for every package.",
      },
      {
        title: "Automated Precision",
        text: "Streamline your daily workflow with custom shipping rules and end-to-end real-time tracking.",
      },
      {
        title: "Seamless E-Commerce Integration",
        text: "Connect directly to shopping carts such as Amazon, TikTok Shop, eBay, Temu, WooCommerce, and Shopify to automatically import and fulfill your orders.",
      },
    ],
    // A last paragraph under the features
    closing:
      "Whether you are shipping across town or around the world, partner with Global American for faster, more cost-effective parcel logistics.",
    bestFor: "Small or large, loose cartons or pallets, domestic or international shipments",
    // Some of the shopping carts it connects to, shown under its picture:
    // each one's logo (from Wikimedia Commons) and its size. `tall` is how
    // high the logo is shown, in pixels, so that they all look as big as one
    // another; `after` is a word that goes beside the logo.
    integrations: [
      { name: "Shopify", logo: "/logos/integrations/shopify.svg", width: 612, height: 192, tall: 24 },
      { name: "TikTok Shop", logo: "/logos/integrations/tiktok.svg", width: 1000, height: 291, tall: 22, after: "Shop" },
      { name: "Amazon", logo: "/logos/integrations/amazon.svg", width: 603, height: 182, tall: 22 },
      { name: "eBay", logo: "/logos/integrations/ebay.svg", width: 1000, height: 401, tall: 22 },
      { name: "WooCommerce", logo: "/logos/integrations/woocommerce.svg", width: 184, height: 48, tall: 16 },
    ],
    url: BRAND_URLS.ship,
  },
  {
    id: 2,
    name: "Freight itSmart",
    logo: "/logos/freight-itsmart-card.png",
    logoColor: "/logos/freight-itsmart.png",
    tagline: "Be Smart, Freight itSmart",
    summary:
      "Air, ocean and heavy freight through a single integration, with smart routing and end-to-end visibility.",
    description:
      "Freight itSmart is the dedicated freight division of Global American LLC. As independent freight consultants, not traditional forwarders, we design smarter, unbiased air and ocean freight strategies tailored to your supply chain.",
    division: "Freight Division",
    divisionDescription:
      "Freight itSmart powers Global American’s freight division. We deliver consultative airfreight and ocean freight solutions built around your business. As independent freight consultants rather than traditional forwarders, we help you optimize routes, benchmark competitive rates, and track global cargo from origin to destination. For smarter, more transparent air and ocean shipping solutions, choose Global American as your logistics partner.",
    divisionColor: "text-[#FBA42C]",
    color: "bg-gradient-to-br from-[#14529f] to-[#0f3c75]",
    textColor: "text-white",
    taglineColor: "text-white",
    taglineItColor: "text-[#FBA42C]",
    image: "/card-thumbnails/freight-itsmart.png",
    // Animated where it is shown (components/freight-art.tsx, from layers
    // cut out of the file above)
    art: "freight",
    label: "Freight",
    headline: "Smarter Freight Shipping, Powered by Freight itSmart",
    features: [
      {
        title: "Air & Ocean Expertise",
        text: "Seamlessly manage time-critical airfreight and cost-effective ocean freight shipments across major global trade lanes.",
      },
      {
        title: "Consultative Rate & Route Optimization",
        text: "We analyze carrier networks and market rates on your behalf to secure competitive pricing and optimal transit times.",
      },
      {
        title: "End-to-End Visibility",
        text: "Streamline complex global logistics with real-time tracking, proactive milestone updates, and simplified documentation management.",
      },
      {
        title: "Customs Clearance",
        text: "Export and import customs clearance for your air and ocean shipments.",
      },
    ],
    bestFor: "Air and ocean commercial shipments, pallets, and full (FCL) and shared (LCL) container loads",
    url: BRAND_URLS.freight,
  },
  {
    id: 3,
    name: "Return itSmart",
    logo: "/logos/return-itsmart-card.png",
    logoColor: "/logos/return-itsmart.png",
    tagline: "Be Smart, Return itSmart",
    summary:
      "Reverse logistics that streamlines return authorization and routing and maximizes recovery value.",
    description:
      "Return itSmart transforms the returns process into a competitive advantage. Our intelligent reverse logistics platform streamlines return authorization, optimizes return routing, and maximizes recovery value, turning returns from a cost center into a customer satisfaction driver.",
    color: "bg-gradient-to-br from-[#EB993C] to-[#d88730]",
    textColor: "text-white",
    taglineColor: "text-[#0F539A]",
    taglineItColor: "text-white",
    // The card picture with the front of its truck's box filled in
    // (scripts/build-brand-fx.py, from /card-thumbnails/return-itsmart.png)
    image: "/card-thumbnails/fx/return-base.png",
    // Animated where it is shown (components/scene-art.tsx, from pieces cut
    // out of the file above)
    art: "return",
    label: "Returns",
    headline: "Returns that keep customers coming back",
    features: [
      "Prepaid return labels",
      "Simple return authorization",
      "Smart routing for every return",
      "Status updates that keep customers informed",
    ],
    bestFor: "Online retailers handling customer returns",
    url: BRAND_URLS.return,
  },
  {
    id: 4,
    name: "Fulfill itSmart",
    logo: "/logos/fulfill-itsmart-card.png",
    logoColor: "/logos/fulfill-itsmart.png",
    tagline: "Be Smart, Fulfill itSmart",
    summary:
      "Order processing, inventory management and distribution in one fulfillment platform that scales with you.",
    description:
      "Fulfill itSmart is the ultimate fulfillment solution, seamlessly integrating order processing, inventory management, and distribution. From order to delivery, our platform ensures accurate, fast, and cost-effective fulfillment that scales with your business growth.",
    color: "bg-gradient-to-br from-[#14529f] to-[#0f3c75]",
    textColor: "text-white",
    taglineColor: "text-white",
    taglineItColor: "text-[#FBA42C]",
    image: "/card-thumbnails/fulfill-itsmart.png",
    // Animated where it is shown (components/scene-art.tsx, from pieces cut
    // out of the file above)
    art: "fulfill",
    label: "Fulfillment",
    headline: "Orders stored, packed and shipped for you",
    features: [
      "Pick, pack and ship from one platform",
      "Inventory sync across your sales channels",
      "Automation rules and real-time rates",
      "Integrations with the channels you sell on",
    ],
    bestFor: "Growing brands selling across multiple channels",
    url: BRAND_URLS.fulfill,
  },
];
