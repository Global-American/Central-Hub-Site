import { Comfortaa } from "next/font/google";
import ItMark from "@/components/icons/it-mark";
import HangingLightBulb from "@/components/hanging-light-bulb";

// The brand logos are custom lettering with no font file; Comfortaa is the
// closest web font (round, geometric, rounded ends), and its bold strokes match
// the weight of the logo "it" at the size the tagline draws it.
const comfortaa = Comfortaa({ subsets: ["latin"], weight: "700", display: "swap" });

// A brand's tagline set like its logo, in the logo's colours: one colour for
// the text and another for the "it". Every tagline ends in "itSmart", and its
// "it" is drawn as the logo mark; screen readers still get the word "it".
// A light bulb ends it like a glyph, sized in em so it scales with the text.
// Its box is one line tall so it never changes the line height; the bulb hangs
// out of it, placed so the glass is centred on the text. The last word stays
// with it so the bulb never wraps onto a line of its own.
export default function BrandTagline({
  tagline,
  color,
  itColor,
  bulb,
  className = "",
}: {
  tagline: string;
  color: string;
  itColor: string;
  /** Which bulb: the one for the coloured cards, or for a pale page */
  bulb?: "card" | "page";
  /** Its size and the room round it */
  className?: string;
}) {
  const lastSpace = tagline.lastIndexOf(" ");

  return (
    <p className={`${comfortaa.className} ${color} leading-snug font-bold ${className}`}>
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
          <HangingLightBulb
            tone={bulb}
            className="absolute bottom-[-0.56em] left-0 h-[3.41em] w-[1.96em] overflow-visible"
          />
        </span>
      </span>
    </p>
  );
}
