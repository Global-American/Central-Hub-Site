"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
// Imported, not named by their path: an imported picture's address has a hash
// of its contents in it, so a redrawn one never comes back out of a cache as
// the old one.
import returnStones from "@/public/card-thumbnails/fx/return-stones.png";
import returnPad1 from "@/public/card-thumbnails/fx/return-pad-1.png";
import returnPad2 from "@/public/card-thumbnails/fx/return-pad-2.png";
import returnPad3 from "@/public/card-thumbnails/fx/return-pad-3.png";
import returnPad4 from "@/public/card-thumbnails/fx/return-pad-4.png";
import returnSign from "@/public/card-thumbnails/fx/return-sign.png";
import returnPin from "@/public/card-thumbnails/fx/return-pin.png";
import fulfillBase from "@/public/card-thumbnails/fx/fulfill-base.png";
import fulfillPad1 from "@/public/card-thumbnails/fx/fulfill-pad-1.png";
import fulfillPad2 from "@/public/card-thumbnails/fx/fulfill-pad-2.png";
import fulfillPad3 from "@/public/card-thumbnails/fx/fulfill-pad-3.png";
import fulfillTruck from "@/public/card-thumbnails/fx/fulfill-truck.png";
import fulfillTrolley from "@/public/card-thumbnails/fx/fulfill-trolley.png";

// The Return itSmart and Fulfill itSmart pictures (platforms joined by
// stepping stones), brought to life. When a picture comes on screen its
// platforms rise into place, and then a parcel goes round them in the order
// the work is done in: it hops from stone to stone, each stone rippling as
// it is stepped on, and the platform it lands on dips under it. All the
// while the platforms hover a little.
//
// On the Return itSmart picture the parcel goes from the scanner to the
// truck (whose map pin hops and throws it on), to the warehouse and to the
// desk, whose sign catches the light as it lands. On the Fulfill itSmart
// one an order leaves the ORDER PLACED screen as a spark of light, comes out
// of the warehouse as a parcel, and goes on by the pallets to the packing
// line; then the truck drives off with it and comes back for the next.
//
// The pictures were cut into pieces by scripts/build-brand-fx.py, which
// prints the pieces' boxes below. The paths were picked off the pictures by
// eye. Everything is in the picture's own pixels, so it all stays pinned to
// it at any size. Styles: "Return itSmart and Fulfill itSmart pictures" in
// app/globals.css.
const W = 1440;
const H = 1024;

// The timing, in seconds. One round takes LOOP; a hop takes HOP and the
// parcel then sits on its stone for REST. The keyframes in globals.css are
// written for these (a 13s round, hops of 4% of it and rests of 1%).
const LOOP = 13;
const HOP = 0.04 * LOOP;
const REST = 0.01 * LOOP;

type Point = [number, number];

type Piece = {
  name: string;
  src: StaticImageData;
  /** Its box in the picture: x, y, width, height */
  box: [number, number, number, number];
  /** How long after the picture comes on screen it rises into place */
  delay: number;
  /** How long one hover up and down takes. Without it, it stands still. */
  hover?: number;
  /** What it does instead of rising into place: the truck drives in, waits
      out the round and drives off with the parcel; the trolley is wheeled a
      little way along the floor and back */
  move?: "run" | "shuttle";
  /** A map pin over it, which hops to throw this leg's parcel: its picture,
      its box in the whole picture, and its tip */
  pin?: { src: StaticImageData; box: [number, number, number, number]; tip: Point; leg: number };
  /** It catches the light as this leg's parcel lands */
  gloss?: number;
};

type Leg = {
  /** What goes: a parcel, or an order (a spark of light) */
  kind: "parcel" | "order";
  /** When it sets off, after the picture comes on screen */
  at: number;
  /** Where it leaves from, each stone it steps on, and where it lands */
  path: Point[];
  /** The piece that dips as it lands */
  to?: string;
};

const SCENES: Record<"return" | "fulfill", { base: StaticImageData; pieces: Piece[]; legs: Leg[] }> = {
  return: {
    base: returnStones,
    // (back to front)
    pieces: [
      { name: "scanner", src: returnPad1, box: [103, 346, 299, 232], delay: 0.1, hover: 5.2 },
      { name: "warehouse", src: returnPad3, box: [584, 248, 565, 382], delay: 0.4, hover: 6.6 },
      {
        name: "truck",
        src: returnPad2,
        box: [374, 565, 299, 226],
        delay: 0.25,
        hover: 5.8,
        pin: { src: returnPin, box: [519, 557, 29, 45], tip: [535, 600], leg: 1 },
      },
      { name: "desk", src: returnPad4, box: [1067, 596, 299, 184], delay: 0.55, hover: 6.1 },
      { name: "sign", src: returnSign, box: [1218, 502, 95, 126], delay: 0.7, hover: 4.4, gloss: 2 },
    ],
    legs: [
      // From the boxes by the scanner onto the truck's trolley
      { kind: "parcel", at: 1.5, to: "truck", path: [[270, 546], [352, 554], [383, 583], [417, 616], [478, 668]] },
      // From under the truck's pin onto the warehouse's pallet
      { kind: "parcel", at: 4.7, to: "warehouse", path: [[535, 600], [621, 607], [656, 576], [686, 548], [740, 478]] },
      // Off the end of the warehouse's conveyor onto the desk
      { kind: "parcel", at: 7.9, to: "desk", path: [[1032, 452], [1044, 551], [1073, 578], [1105, 610], [1242, 628]] },
    ],
  },
  fulfill: {
    base: fulfillBase,
    pieces: [
      { name: "pallets", src: fulfillPad2, box: [821, 208, 239, 167], delay: 0.35, hover: 5.4 },
      { name: "packing", src: fulfillPad3, box: [1021, 221, 300, 330], delay: 0.5, hover: 6.4 },
      { name: "order", src: fulfillPad1, box: [893, 545, 218, 207], delay: 0.15, hover: 5.9 },
      { name: "trolley", src: fulfillTrolley, box: [844, 726, 63, 60], delay: 0.6, move: "shuttle" },
      { name: "truck", src: fulfillTruck, box: [424, 749, 171, 161], delay: 0.3, move: "run" },
    ],
    legs: [
      // The order, from the ORDER PLACED screen to the warehouse's trucks
      { kind: "order", at: 1, path: [[1045, 612], [923, 620], [872, 584], [827, 546], [786, 505]] },
      // The parcel, from the warehouse onto a pallet
      { kind: "parcel", at: 3.9, to: "pallets", path: [[800, 446], [820, 388], [866, 345], [900, 268]] },
      // ... and off the end of the pallets' conveyor onto the packing line's
      { kind: "parcel", at: 5.9, to: "packing", path: [[1020, 266], [1015, 341], [1044, 363], [1078, 386], [1118, 425]] },
    ],
  },
};

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const cqw = (v: number) => `${((v / W) * 100).toFixed(2)}cqw`;

/** When a leg's parcel lands */
const landing = (leg: Leg) => {
  const hops = leg.path.length - 1;
  return leg.at + hops * HOP + (hops - 1) * REST;
};

const mask = (src: string): CSSProperties => ({
  maskImage: `url(${src})`,
  WebkitMaskImage: `url(${src})`,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
});

/** A parcel like the ones in the pictures: a taped card box, seen from the
    same side */
function Parcel() {
  return (
    <svg viewBox="0 0 40 44" className="block h-auto w-full">
      <path d="M2 11 20 20v22L2 33z" fill="#e5b67e" />
      <path d="M38 11 20 20v22l18-9z" fill="#cc9660" />
      <path d="M20 2 38 11 20 20 2 11z" fill="#fcdec0" />
      <path d="M13.2 5.4 31.2 14.4l-4.4 2.2L8.8 7.6z" fill="#d89c84" />
      <path d="M31.2 14.4v8l-4.4 2.2v-8z" fill="#c67e60" />
    </svg>
  );
}

export default function SceneArt({
  scene,
  alt,
  className = "",
  baseClassName = "",
  sizes,
  shown = 540,
  priority,
}: {
  /** Which picture */
  scene: "return" | "fulfill";
  alt: string;
  /** Extra classes for the picture's box (which fits itself inside its
      parent, like object-contain: the parent must be a size container) */
  className?: string;
  /** Extra classes for the base picture and for each piece's own picture
      (a drop shadow, say: on the box itself, or on a piece's moving box, it
      would be redrawn on every frame) */
  baseClassName?: string;
  /** How wide the whole picture is shown, for the browser to pick a file */
  sizes: string;
  /** How wide the whole picture is shown on wide screens (from 1024px), in
      pixels: its pieces' files are picked to suit */
  shown?: number;
  priority?: boolean;
}) {
  const { base, pieces, legs } = SCENES[scene];
  const ref = useRef<HTMLDivElement>(null);
  // Not set until the page is running: without scripts the pieces simply
  // stand in their places
  const [active, setActive] = useState<boolean>();

  // It all starts each time the picture comes on screen, and the pieces are
  // taken away again while it is off it
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // A piece is as wide as its share of the picture: of `shown` on wide
  // screens, and of the window's width on narrow ones, where the picture
  // has the page to itself
  const pieceSizes = (w: number) =>
    `(min-width: 1024px) ${Math.ceil((w / W) * shown)}px, ${Math.ceil((w / W) * 100)}vw`;

  return (
    <div ref={ref} data-active={active} className={`scene-art ${className}`}>
      <Image
        src={base}
        alt={alt}
        sizes={sizes}
        priority={priority}
        className={`relative block h-auto w-full ${baseClassName}`}
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {pieces.map(({ name, src, box: [x, y, w, h], delay, hover, move, pin, gloss }, i) => {
          const lands = legs.find((leg) => leg.to === name);
          return (
            <div
              key={name}
              className="scene-piece"
              data-move={move}
              data-dips={lands ? true : undefined}
              style={
                {
                  left: pct(x, W),
                  top: pct(y, H),
                  width: pct(w, W),
                  "--delay": `${delay}s`,
                  "--at": lands ? `${landing(lands)}s` : undefined,
                } as CSSProperties
              }
            >
              <div
                className="scene-piece-body"
                data-hovers={hover ? true : undefined}
                style={
                  hover
                    ? ({
                        "--hover": `${hover}s`,
                        // (out of step with one another)
                        "--phase": `${-((i * 1.7) % hover).toFixed(2)}s`,
                      } as CSSProperties)
                    : undefined
                }
              >
                <Image
                  src={src}
                  alt=""
                  sizes={pieceSizes(w)}
                  className={`block h-auto w-full ${baseClassName}`}
                />

                {gloss !== undefined && (
                  <div className="scene-gloss" style={mask(src.src)}>
                    <div
                      className="scene-gloss-beam"
                      style={{ "--at": `${landing(legs[gloss])}s` } as CSSProperties}
                    />
                  </div>
                )}

                {pin && (
                  <div
                    className="scene-pin"
                    style={
                      {
                        left: pct(pin.box[0] - x, w),
                        top: pct(pin.box[1] - y, h),
                        width: pct(pin.box[2], w),
                        transformOrigin: `${pct(pin.tip[0] - pin.box[0], pin.box[2])} ${pct(
                          pin.tip[1] - pin.box[1],
                          pin.box[3]
                        )}`,
                        // It comes back down as the parcel leaves: 4.1% of
                        // the round after it crouches
                        "--at": `${legs[pin.leg].at - 0.041 * LOOP}s`,
                      } as CSSProperties
                    }
                  >
                    <Image src={pin.src} alt="" sizes="32px" className="block h-auto w-full" />
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {legs.map((leg, l) => {
          const hops = leg.path.length - 1;
          const end = leg.path[hops];
          return (
            <div key={l}>
              {/* A ripple on each stone as it is stepped on */}
              {leg.path.slice(1, -1).map(([x, y], k) => (
                <div
                  key={k}
                  className="scene-ripple"
                  style={
                    {
                      left: pct(x, W),
                      top: pct(y, H),
                      "--at": `${leg.at + k * (HOP + REST) + HOP}s`,
                    } as CSSProperties
                  }
                />
              ))}

              {/* The parcel, one hop at a time: each is there from when it
                  leaves its stone until the next one takes over */}
              {leg.path.slice(1).map((to, k) => {
                const from = leg.path[k];
                const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
                return (
                  <div
                    key={k}
                    className="scene-hop"
                    data-kind={leg.kind}
                    data-last={k === hops - 1 ? true : undefined}
                    style={
                      {
                        left: pct(from[0], W),
                        top: pct(from[1], H),
                        "--to-x": cqw(to[0] - from[0]),
                        "--to-y": cqw(to[1] - from[1]),
                        "--up": `${(1.8 + (far / W) * 22).toFixed(2)}cqw`,
                        // Small as it comes out, and as it drops in
                        "--s0": k === 0 ? 0.35 : 1,
                        "--s1": k === hops - 1 ? 0.55 : 1,
                        "--at": `${(leg.at + k * (HOP + REST)).toFixed(2)}s`,
                      } as CSSProperties
                    }
                  >
                    <div className="scene-hop-arc">
                      {leg.kind === "parcel" ? <Parcel /> : <div className="scene-order" />}
                    </div>
                  </div>
                );
              })}

              {/* A twinkle where it lands */}
              <svg
                className="scene-spark"
                viewBox="0 0 24 24"
                style={
                  {
                    left: pct(end[0], W),
                    top: pct(end[1], H),
                    "--at": `${landing(leg)}s`,
                  } as CSSProperties
                }
              >
                <path
                  fill="currentColor"
                  d="M12 0c.7 6.3 5.7 11.3 12 12-6.3.7-11.3 5.7-12 12-.7-6.3-5.7-11.3-12-12C6.3 11.3 11.3 6.3 12 0z"
                />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}
