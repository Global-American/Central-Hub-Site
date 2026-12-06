"use client";

import Image from "next/image";
import { useId } from "react";
import type { CSSProperties } from "react";

// The round a slide's artwork can show: something going from station to
// station, in the order the work is done in. It runs on a ring on
// the ground under the artwork, so it leaves from under one station and
// comes in under the next, and each station lights up as it gets there.
//
// On the Fulfillment slide that is an order's whole life. The order leaves
// the phone it was placed on as a beam of light, comes out of the packing
// bench as a parcel, and goes on through the warehouse to the truck. The
// truck then drives off the picture with it, the parcel comes off the back
// of the truck as it goes and hops over to the phone and in behind it, the
// phone turns over to say PARCEL DELIVERED, and it all starts again.
//
// On the Returns slide it goes round the other way, and starts with a van
// (`collection`): a return is booked on the phone, the van that waits on the
// phone's pad drives off the picture with the parcel and throws it across to
// the warehouse as it goes, and the parcel lands on the warehouse's pad and
// goes in at its door. From there it is only the light (no `parcel`, no
// `delivery`), on round the stations and back to the phone, which turns over
// to say RETURN CONFIRMED (`receipt`). The van is back in its place long
// before then. The screen behind the returns desk says how far the return
// has got on the way (`progress`): PROCESSING over a bar that fills, and
// PROCESSED once the round is there and the bar is full.
//
// Every coordinate is in the artwork's own pixels, like the rest of the
// animation layer (hero-art-fx.tsx). The pictures are cut from the artwork
// by scripts/build-hero-fx.py (scripts/hero_delivery.py).

/** A piece of the artwork that is a picture of its own: its box there */
type ArtPart = { src: string; x: number; y: number; w: number; h: number };

export type ArtLoop = {
  /** The ring: a circle on the ground, by its middle and how far across it
      reaches either side of that */
  x: number;
  y: number;
  rx: number;
  /** The four stations, first to last, going round one way (clockwise or the
      other): the middle of the top of each one's pad. The ring should pass
      close to them. */
  stops: [number, number][];
  /** The pads, all alike: how far each reaches either side of its middle,
      and how thick it is */
  pad: [number, number];
  /** What goes round is a parcel (rather than a beam of light) from this
      station on: its picture, its size, and where in it the middle of its
      foot is */
  parcel?: { src: string; w: number; h: number; foot: [number, number]; from: number };
  /** The last station's truck sets off with it, and the parcel goes the rest
      of the way on its own, back to the first station, whose phone then says
      it has come (needs `parcel`, for its picture) */
  delivery?: {
    /** The truck in its place. It drives straight off the picture, the way
        it faces. */
    truck: ArtPart;
    /** What stands in front of the truck there, and stays when it goes */
    front?: ArtPart;
    /** Where the parcel lands when it comes off the back of the truck, on
        the truck's pad (the middle of its foot) */
    drop: [number, number];
    /** Where the parcel ends up, behind the phone, which hides it: it gets
        there in one hop, over the gap between the two pads */
    to: [number, number];
    /** The phone saying the order is placed, the same phone saying the
        parcel has come, and the upright line it turns about (how far across
        its picture, 0 to 1) */
    phone: ArtPart & { delivered: string; axis: number };
    /** What is in front of the phone and stays there while it turns */
    hand?: ArtPart;
  };
  /** Or, with no delivery: the light goes all the way round, and when it is
      back at the first station that station's phone turns over to say so
      (the phone as it is while the round is on, the same phone saying the
      round is done, the line it turns about, and what is in front of it) */
  receipt?: {
    phone: ArtPart & { delivered: string; axis: number };
    hand?: ArtPart;
  };
  /** The round starts with a van, in place of the light's first leg. It
      waits at the first station, drives straight off the picture the way it
      faces, and throws a parcel across to the second station as it goes
      (the light goes on from there). */
  collection?: {
    /** The van where it waits */
    truck: ArtPart;
    /** What stands in front of the van there, and stays when it goes */
    front?: ArtPart;
    /** The parcel: its picture, its size, and where in it the middle of its
        foot is */
    parcel: { src: string; w: number; h: number; foot: [number, number] };
    /** Where in the van's picture the parcel comes out of it */
    from: [number, number];
    /** Where the parcel lands on the second station's pad (the middle of
        its foot), and the door there it then goes in at */
    drop: [number, number];
    to: [number, number];
  };
  /** A screen at one of the stations says how far along the round is: a word
      over a bar, written on the screen (which stands along a pad's far right
      edge, so they lean with it). The bar fills a leg at a time, from when
      the round reaches the second station, and is full when it reaches the
      screen's own; the word changes then, until the round ends. */
  progress?: {
    /** Which station the screen is at (its place in `stops`) */
    stop: number;
    /** The middle of the word's foot, on the artwork */
    at: [number, number];
    /** How long the bar under it is, across the picture */
    wide: number;
    /** What it says while the bar fills, and once it is full */
    doing: string;
    done: string;
  };
};

// Height of a circle on the artwork's isometric ground plane, as a share of its width
const ISO = 0.58;
// The way the truck faces on the artwork's floor: down to the right
const AHEAD = [0.863, 0.506];

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

// --- when things happen, in seconds --------------------------------------

// From one station to the next: a short stop under the pad, then the trip
const STEP = 2.2;
const STOP = 0.4;
// The delivery, counted from when the parcel reaches the truck. The truck
// sets off and is gone off the picture (DRIVE). Its parcel comes off the back
// of it, has landed on the pad, sets off for the phone and is in behind it
// (DROP). Then the phone turns over (FLIP seconds) and shows the news until
// SHOWN, and turns back as the round ends, while the truck comes back to its
// place (HOME seconds).
const DRIVE = [0.2, 1.9];
const DROP = [0.9, 1.25, 1.5, 2.9];
const FLIP = 0.6;
const SHOWN = 5.0;
const HOME = 0.9;
const DELIVERY = SHOWN + FLIP;
// A receipt, counted from when the light is back at the first station: the
// phone starts to turn over (WAIT), and the round goes on for RECEIPT
// seconds, at the end of which it has turned back
const WAIT = 0.1;
const RECEIPT = 3.4;
// A collection, counted from the start of the round. The van sets off and is
// gone off the picture (COLLECT). Its parcel is in the air for THROW seconds
// and lands as the round reaches the second station (STEP seconds in), stays
// there for REST seconds and is in at the door INTO seconds after that. The
// van comes back to its place as the light sets off from the third station.
const COLLECT = [0.3, 2.1];
const THROW = 0.85;
const REST = 0.4;
const INTO = 0.45;
// How high the parcel is thrown, over the straight line to where it lands
const LOB = 160;
// A screen's progress: how big its word is written (its capitals are 0.73 of
// that), how far under the word's foot the bar is and how thick, and how long
// the word takes to change
const WORD = 16;
const BAR = [8.5, 9];
const SWAP = 0.2;
// How far the truck drives (artwork pixels: enough to be off the page, not
// only the picture), how high the parcel's hop to the phone takes it, how
// far it swings out to the right on the way, and how much bigger it is shown
// than on the ring (it is in front of the picture here, not under it)
const AWAY = 820;
const HOP = 64;
const SWING = 22;
const BIGGER = 1.25;

/** How long a round takes, and when the delivery starts in it */
function timing(loop: ArtLoop) {
  const legs = loop.delivery ? loop.stops.length - 1 : loop.stops.length;
  const handover = legs * STEP;
  const after = loop.delivery ? DELIVERY : loop.receipt ? RECEIPT : 0;
  return { legs, handover, round: handover + after };
}

/** The phone's turn: when it starts to turn over and when to turn back, and
    what the keyframes of its two faces are called (each slide's own, like
    the light's: --phone-order and --phone-delivered) */
function phoneTurn(loop: ArtLoop) {
  if (!loop.delivery && !loop.receipt) return null;
  const { handover, round } = timing(loop);
  // (after a delivery, once the parcel is in behind it)
  const over = handover + (loop.delivery ? DROP[3] + 0.1 : WAIT);
  const key = `${Math.round(over * 10)}-${Math.round(round * 10)}`;
  return {
    over,
    back: round - FLIP,
    order: `hero-loop-phone-order-${key}`,
    delivered: `hero-loop-phone-delivered-${key}`,
  };
}

/** What the light's keyframes are called. They are written in % of a round,
    and every slide's are on the page at once, so rounds of different lengths
    each need their own (--light, for the rule in globals.css). */
const lightName = (round: number) => `hero-loop-light-${Math.round(round * 10)}`;

// --- where things are -----------------------------------------------------

// Slow away, quick, slow in: 0 to 1
const ease = (p: number) => p * p * (3 - 2 * p);
const STEPS = 24;

/** The trips round the ring, station to station: each as an SVG arc, its
    length, and the points along it. Where a station is on the ring (straight
    out from the ring's middle through it) and how long an arc is are worked
    out with nothing but + - * / and square roots, so the server and every
    browser write the very same text. */
function loopLegs(loop: ArtLoop) {
  const ry = loop.rx * ISO;
  // Each station as a point on a circle of radius 1
  const spots = loop.stops.map(([px, py]) => {
    const u = (px - loop.x) / loop.rx;
    const v = (py - loop.y) / ry;
    const far = Math.sqrt(u * u + v * v);
    return [u / far, v / far];
  });
  const place = ([u, v]: number[]) => [loop.x + u * loop.rx, loop.y + v * ry];
  return spots.map((from, i) => {
    const to = spots[(i + 1) % spots.length];
    // The arc between them, halved and halved again, measured along the
    // straight steps
    let points = [from, to];
    for (let halving = 0; halving < 5; halving++) {
      const finer = [points[0]];
      for (let k = 1; k < points.length; k++) {
        const [a, b] = [points[k - 1], points[k]];
        const far = Math.sqrt((a[0] + b[0]) ** 2 + (a[1] + b[1]) ** 2);
        finer.push([(a[0] + b[0]) / far, (a[1] + b[1]) / far], b);
      }
      points = finer;
    }
    const path = points.map(place);
    const far = [0];
    for (let k = 1; k < path.length; k++) {
      const dx = path[k][0] - path[k - 1][0];
      const dy = path[k][1] - path[k - 1][1];
      far.push(far[k - 1] + Math.sqrt(dx * dx + dy * dy));
    }
    const length = far[far.length - 1];
    /** The point this share of the way along (0 to 1) */
    const at = (share: number) => {
      const want = share * length;
      let k = 1;
      while (k < far.length - 1 && far[k] < want) k++;
      const part = (want - far[k - 1]) / (far[k] - far[k - 1] || 1);
      return [0, 1].map((n) => path[k - 1][n] + (path[k][n] - path[k - 1][n]) * part);
    };
    const [x0, y0] = path[0];
    const [x1, y1] = path[path.length - 1];
    // The arc turns the way the stations go round: clockwise, or the other
    const turn = from[0] * to[1] - from[1] * to[0] > 0 ? 1 : 0;
    return {
      d: `M${x0.toFixed(1)} ${y0.toFixed(1)}A${loop.rx} ${ry.toFixed(1)} 0 0 ${turn} ${x1.toFixed(1)} ${y1.toFixed(1)}`,
      length: Math.round(length),
      at,
    };
  });
}

/** The outline of a pad: a diamond with its corners rounded off */
function padOutline(x: number, y: number, rx: number, ry: number): string {
  const corners = [
    [x - rx, y],
    [x, y - ry],
    [x + rx, y],
    [x, y + ry],
  ];
  const cut = 0.24;
  const part = (from: number[], to: number[]) =>
    `${(from[0] + (to[0] - from[0]) * cut).toFixed(1)} ${(from[1] + (to[1] - from[1]) * cut).toFixed(1)}`;
  return (
    corners
      .map((c, i) => {
        const before = corners[(i + 3) % 4];
        const after = corners[(i + 1) % 4];
        return `${i ? "L" : "M"}${part(c, before)}Q${c[0]} ${c[1]} ${part(c, after)}`;
      })
      .join("") + "Z"
  );
}

// --- the keyframes --------------------------------------------------------
// Written out by the component, since they depend on how long the round is
// and where the ring and the truck's bend lie. All in % of a round.

function loopKeyframes(loop: ArtLoop, W: number): string {
  const { legs, handover, round } = timing(loop);
  const at = (seconds: number) => `${Math.min(100, (100 * seconds) / round).toFixed(2)}%`;
  const cqw = (v: number) => `${((100 * v) / W).toFixed(2)}cqw`;
  const out: string[] = [];

  // A leg's light: its head goes from the start of the leg to the end, in
  // step with the parcel (--from and --len are each dash's own), and what is
  // left of its tail fades as it gets there
  const dash = (share: number) =>
    `stroke-dashoffset:calc((var(--from) - var(--len) * ${share.toFixed(4)}) * 1px)`;
  const light = [`0%,${at(STOP)}{${dash(0)};opacity:1}`];
  for (let k = 1; k <= STEPS; k++) {
    light.push(`${at(STOP + ((STEP - STOP) * k) / STEPS)}{${dash(ease(k / STEPS))};opacity:1}`);
  }
  light.push(`${at(STEP + 0.3)},100%{${dash(1)};opacity:0}`);
  out.push(`@keyframes ${lightName(round)}{${light.join("")}}`);

  // The parcel: under the pad it starts from until its first leg, then along
  // each leg in turn, and out of sight again once it is under the last pad
  if (loop.parcel) {
    const { foot, from } = loop.parcel;
    const trips = loopLegs(loop);
    const spot = ([x, y]: number[], shown: number) =>
      `{opacity:${shown};transform:translate(${cqw(x - foot[0])},${cqw(y - foot[1])})}`;
    const start = from * STEP + STOP;
    const frames = [`0%,${at(start - 0.02)}${spot(trips[from].at(0), 0)}`];
    for (let leg = from; leg < legs; leg++) {
      const t = leg * STEP + STOP;
      frames.push(`${at(t)}${spot(trips[leg].at(0), 1)}`);
      for (let k = 1; k <= STEPS; k++) {
        frames.push(
          `${at(t + ((STEP - STOP) * k) / STEPS)}${spot(trips[leg].at(ease(k / STEPS)), 1)}`
        );
      }
    }
    const end = trips[legs - 1].at(1);
    frames.push(`${at(legs * STEP + 0.02)},100%${spot(end, 0)}`);
    out.push(`@keyframes hero-loop-parcel{${frames.join("")}}`);
  }

  // A truck: straight off the picture the way it faces, gathering speed, and
  // out of sight by the end of it (from `sets` to `off`). Then it comes back
  // to its place from behind, along the way it faces (from `back`).
  const drive = (name: string, sets: number, off: number, back: number) => {
    const steps = 16;
    const move = [`0%,${at(sets)}{opacity:1;transform:translate(0,0)}`];
    for (let step = 1; step <= steps; step++) {
      const share = step / steps;
      const far = AWAY * share * share;
      const shown = share > 0.8 ? (1 - share) / 0.2 : 1;
      move.push(
        `${at(sets + (off - sets) * share)}{opacity:${shown.toFixed(2)};` +
          `transform:translate(${cqw(far * AHEAD[0])},${cqw(far * AHEAD[1])})}`
      );
    }
    const behind = `transform:translate(${cqw(-70 * AHEAD[0])},${cqw(-70 * AHEAD[1])})`;
    move.push(
      `${at(off + 0.1)},${at(back)}{opacity:0;${behind};animation-timing-function:cubic-bezier(0.16,1,0.3,1)}`,
      `${at(back + HOME)},100%{opacity:1;transform:translate(0,0)}`
    );
    out.push(`@keyframes ${name}{${move.join("")}}`);
  };

  if (loop.delivery && loop.parcel) {
    const { drop, to } = loop.delivery;
    const [sets, off] = [handover + DRIVE[0], handover + DRIVE[1]];
    drive("hero-loop-truck", sets, off, round - HOME);

    // The parcel it was carrying: tossed off the back of the truck as it
    // pulls away, down on to the pad with a small bounce, then over to the
    // phone in one hop and in behind it (out of sight by then, as the phone
    // is about to turn)
    const foot = loop.parcel.foot.map((v) => v * BIGGER);
    const spot = ([x, y]: number[], shown: number, size = 1, how = "") =>
      `{opacity:${shown};transform:translate(${cqw(x - foot[0])},${cqw(y - foot[1])}) scale(${size});${how}}`;
    const [thrown, landed, leaves, gone] = DROP.map((t) => handover + t);
    const falling = "animation-timing-function:cubic-bezier(0.5,0,0.9,0.5)";
    const rising = "animation-timing-function:cubic-bezier(0.1,0.6,0.4,1)";
    const air = [drop[0] - 20, drop[1] - 36];
    const hop = [`0%,${at(thrown)}${spot(air, 0, 0.5)}`];
    hop.push(
      `${at(thrown + 0.12)}${spot([air[0] + 6, air[1] - 8], 1, 1, falling)}`,
      `${at(landed)}${spot(drop, 1, 1, rising)}`,
      `${at(landed + 0.09)}${spot([drop[0] + 2, drop[1] - 8], 1, 1, falling)}`,
      `${at(landed + 0.18)},${at(leaves)}${spot(drop, 1)}`
    );
    const arrives = gone - 0.15;
    for (let k = 1; k <= STEPS; k++) {
      const share = k / STEPS;
      // Steady across, and up and then faster and faster down
      const up = 4 * share * (1 - share);
      hop.push(
        `${at(leaves + (arrives - leaves) * share)}` +
          spot(
            [
              drop[0] + (to[0] - drop[0]) * share + SWING * up,
              drop[1] + (to[1] - drop[1]) * share * share - HOP * up,
            ],
            1
          )
      );
    }
    hop.push(`${at(gone)},100%${spot(to, 0)}`);
    out.push(`@keyframes hero-loop-drop{${hop.join("")}}`);
  }

  if (loop.collection) {
    const { truck, parcel, from, drop, to } = loop.collection;
    const [sets, off] = COLLECT;
    drive("hero-loop-van", sets, off, 2 * STEP);

    // The parcel it throws: out of the van as it goes (wherever the van has
    // got to by then), up and over to the pad at a steady pace across, a
    // small bounce there, and then in at the door, smaller as it goes
    const foot = parcel.foot.map((v) => v * BIGGER);
    const spot = ([x, y]: number[], shown: number, size = 1, how = "") =>
      `{opacity:${shown};transform:translate(${cqw(x - foot[0])},${cqw(y - foot[1])}) scale(${size.toFixed(2)});${how}}`;
    const [thrown, landed] = [STEP - THROW, STEP];
    const gone = AWAY * ((thrown - sets) / (off - sets)) ** 2;
    const hand = [truck.x + from[0] + gone * AHEAD[0], truck.y + from[1] + gone * AHEAD[1]];
    const toss = [`0%,${at(thrown)}${spot(hand, 0, 0.6)}`];
    for (let k = 1; k <= STEPS; k++) {
      const share = k / STEPS;
      toss.push(
        `${at(thrown + THROW * share)}` +
          spot(
            [
              hand[0] + (drop[0] - hand[0]) * share,
              hand[1] + (drop[1] - hand[1]) * share - LOB * 4 * share * (1 - share),
            ],
            1,
            0.6 + 0.4 * Math.min(1, 2 * share),
            k === STEPS ? "animation-timing-function:cubic-bezier(0.1,0.6,0.4,1)" : ""
          )
      );
    }
    const leaves = landed + 0.18 + REST;
    toss.push(
      `${at(landed + 0.09)}${spot([drop[0] + 3, drop[1] - 9], 1, 1, "animation-timing-function:cubic-bezier(0.5,0,0.9,0.5)")}`,
      `${at(landed + 0.18)},${at(leaves)}${spot(drop, 1, 1, "animation-timing-function:ease-in-out")}`,
      `${at(leaves + INTO * 0.8)}${spot([to[0], to[1]], 1, 0.62)}`,
      `${at(leaves + INTO)},100%${spot(to, 0, 0.55)}`
    );
    out.push(`@keyframes hero-loop-toss{${toss.join("")}}`);
  }

  // A screen's bar: a share more of it with each leg that ends, full when the
  // round is at the screen's station, and gone as the round ends (it starts
  // empty again). The word over it changes when it is full, and back then.
  if (loop.progress) {
    const full = loop.progress.stop * STEP;
    const shares = Math.max(1, loop.progress.stop - 1);
    const gentle = "animation-timing-function:ease-in-out";
    const bar = [`0%,${at(full - shares * STEP)}{opacity:1;transform:scaleX(0);${gentle}}`];
    for (let k = 1; k <= shares; k++) {
      bar.push(
        `${at(full - (shares - k) * STEP)}{opacity:1;transform:scaleX(${(k / shares).toFixed(3)});${gentle}}`
      );
    }
    bar.push(
      `${at(round - FLIP)}{opacity:1;transform:scaleX(1)}`,
      `${at(round - SWAP)}{opacity:0;transform:scaleX(1)}`,
      `100%{opacity:0;transform:scaleX(0)}`
    );
    out.push(
      `@keyframes hero-loop-bar{${bar.join("")}}`,
      `@keyframes hero-loop-doing{0%,${at(full)}{opacity:1}${at(full + SWAP)},${at(round - SWAP)}{opacity:0}100%{opacity:1}}`,
      `@keyframes hero-loop-done{0%,${at(full)}{opacity:0}${at(full + SWAP)},${at(round - FLIP)}{opacity:1}${at(round - SWAP)},100%{opacity:0}}`
    );
  }

  // The phone turns over once the parcel is in (or the light is back), and
  // back as the round ends: one face closes edge-on, then the other opens
  const turn = phoneTurn(loop);
  if (turn) {
    const { over, back: turns } = turn;
    const closing = "animation-timing-function:cubic-bezier(0.5,0,0.9,0.4)";
    const opening = "animation-timing-function:cubic-bezier(0.1,0.6,0.4,1)";
    out.push(
      `@keyframes ${turn.order}{0%{transform:scaleX(1)}${at(over)}{transform:scaleX(1);${closing}}` +
        `${at(over + FLIP / 2)}{transform:scaleX(0)}${at(turns + FLIP / 2)}{transform:scaleX(0);${opening}}` +
        `100%{transform:scaleX(1)}}`,
      `@keyframes ${turn.delivered}{0%{transform:scaleX(0)}${at(over + FLIP / 2)}{transform:scaleX(0);${opening}}` +
        `${at(over + FLIP)}{transform:scaleX(1)}${at(turns)}{transform:scaleX(1);${closing}}` +
        `${at(turns + FLIP / 2)},100%{transform:scaleX(0)}}`
    );
  }
  return out.join("");
}

// --- under the artwork ----------------------------------------------------

// The light on a leg: a comet with a tail, made of dashes drawn over one
// another with their heads together. Each is [length, width, opacity] in
// artwork pixels. A beam has all of them (the last is the bright bead at
// its head); behind a parcel there is only the tail.
const LIGHT: [number, number, number][] = [
  [320, 6, 0.26],
  [180, 8, 0.55],
  [72, 10, 1],
  [1, 19, 1],
];
const TAIL = 2;

/** The part of the round that lies on the ground under the artwork: the
    ring, the light on it, the parcel, and the light under each pad. It goes
    before the picture (and before the globe, which floats over the ground),
    so the picture's own stations hide it where they stand. */
export function HeroArtUnder({
  loop,
  width: W,
  height: H,
}: {
  loop: ArtLoop;
  /** The artwork's pixel size */
  width: number;
  height: number;
}) {
  const [padRx, padDeep] = loop.pad;
  const padRy = padRx * ISO;
  const { legs, handover, round } = timing(loop);
  const trips = loopLegs(loop).slice(0, legs);
  const vars = { "--round": `${round}s`, "--light": lightName(round) } as CSSProperties;
  const frame = {
    viewBox: `0 0 ${W} ${H}`,
    preserveAspectRatio: "none",
  };
  // When each pad lights up: as the round reaches it, and the first once
  // more when the parcel has got to it from the truck (or the light is back)
  const lit = loop.stops.map((stop, i) => ({ stop, when: i * STEP }));
  if (loop.delivery) lit.push({ stop: loop.stops[0], when: handover + DROP[3] });
  else if (loop.receipt) lit.push({ stop: loop.stops[0], when: handover });
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={vars}>
      <style dangerouslySetInnerHTML={{ __html: loopKeyframes(loop, W) }} />
      {/* Light spilling out from under each pad as the round reaches it */}
      <svg className="hero-docks absolute inset-0 h-full w-full" {...frame}>
        {lit.map(({ stop: [x, y], when }, i) => (
          <path
            key={i}
            className="hero-dock"
            style={{ animationDelay: `${when}s` }}
            d={padOutline(x, y + padDeep / 2, padRx + 12, padRy + padDeep / 2 + 9)}
          />
        ))}
      </svg>
      <svg className="hero-loop absolute inset-0 h-full w-full" {...frame}>
        <ellipse className="hero-loop-track" cx={loop.x} cy={loop.y} rx={loop.rx} ry={loop.rx * ISO} />
        {/* ... and a ripple going out from it over the ground */}
        {lit.map(({ stop: [x, y], when }, i) => (
          <path
            key={i}
            className="hero-dock-ring"
            style={{
              transformOrigin: `${x}px ${y + padDeep / 2}px`,
              animationDelay: `${when}s`,
            }}
            d={padOutline(x, y + padDeep / 2, padRx, padRy + padDeep / 2)}
          />
        ))}
        {/* The light on each leg, one leg at a time (the first is the van's,
            where there is one) */}
        {trips.map((leg, i) => {
          if (loop.collection && i === 0) return null;
          const parcel = loop.parcel && i >= loop.parcel.from;
          return (
            <g key={i} className="hero-loop-light">
              {LIGHT.slice(0, parcel ? TAIL : LIGHT.length).map(([length, width, opacity], k) => (
                <path
                  key={k}
                  d={leg.d}
                  pathLength={leg.length}
                  strokeWidth={width}
                  strokeOpacity={opacity}
                  strokeDasharray={`${length} ${2 * leg.length + length}`}
                  style={
                    {
                      "--from": length,
                      "--len": leg.length,
                      animationDelay: `${i * STEP}s`,
                    } as CSSProperties
                  }
                />
              ))}
            </g>
          );
        })}
      </svg>
      {loop.parcel && (
        <div className="hero-parcel" style={{ width: pct(loop.parcel.w, W) }}>
          <Image
            src={loop.parcel.src}
            alt=""
            width={loop.parcel.w}
            height={loop.parcel.h}
            sizes={`${Math.ceil((100 * loop.parcel.w) / W)}vw`}
            loading="eager"
            className="block h-auto w-full"
          />
        </div>
      )}
    </div>
  );
}

// --- over the artwork -----------------------------------------------------

function Part({
  part,
  of,
  src,
  className,
}: {
  part: ArtPart;
  /** The artwork's width */
  of: number;
  src?: string;
  className?: string;
}) {
  return (
    <Image
      src={src ?? part.src}
      alt=""
      width={part.w}
      height={part.h}
      sizes={`(min-width: 1024px) ${Math.ceil((54 * part.w) / of)}vw, ${Math.ceil((100 * part.w) / of)}vw`}
      loading="eager"
      className={className}
    />
  );
}

/** What a station's screen says of the round (`progress`): the two words, one
    over the other, and the bar under them, all leaning with the screen (a
    wall that runs down to the right, the way the truck faces) */
function Progress({
  progress,
  width: W,
  height: H,
}: {
  progress: NonNullable<ArtLoop["progress"]>;
  width: number;
  height: number;
}) {
  const clip = useId();
  const { at, wide, doing, done } = progress;
  const [gap, thick] = BAR;
  const bar = { x: -wide / 2, y: gap, width: wide, height: thick };
  const word = {
    textAnchor: "middle" as const,
    fontSize: WORD,
    fontWeight: 800,
    letterSpacing: 0.5,
    fill: "#fff",
  };
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
    >
      <g transform={`matrix(1 ${(AHEAD[1] / AHEAD[0]).toFixed(4)} 0 1 ${at[0]} ${at[1]})`}>
        <text className="hero-progress-doing" {...word}>
          {doing}
        </text>
        <text className="hero-progress-done" {...word}>
          {done}
        </text>
        <clipPath id={clip}>
          <rect {...bar} rx={thick / 2} />
        </clipPath>
        <rect {...bar} rx={thick / 2} fill="rgb(10 88 152)" />
        <g clipPath={`url(#${clip})`}>
          <rect className="hero-progress-bar" {...bar} fill="rgb(247 159 49)" />
        </g>
      </g>
    </svg>
  );
}

/** The delivery's own pictures, over the artwork: the truck and what stands
    in front of it, the parcel that comes off the truck (which goes in behind
    the phone, so it comes before it), the phone's two faces, and what is in
    front of the phone. With a receipt and no delivery, only the phone; with
    a collection, its van and what stands in front of that (both behind the
    phone) and the parcel the van throws (in front of everything). And what
    a screen says of the round, where one does. */
export function HeroArtDelivery({
  loop,
  width: W,
  height: H,
}: {
  loop: ArtLoop;
  width: number;
  height: number;
}) {
  const turn = phoneTurn(loop);
  const turning = loop.delivery ?? loop.receipt;
  if (!turn || !turning) return null;
  const { phone, hand } = turning;
  const { truck, front } = loop.delivery ?? {};
  const parcel = loop.delivery && loop.parcel;
  const { truck: van, front: before, parcel: thrown } = loop.collection ?? {};
  const box = (part: ArtPart): CSSProperties => ({
    left: pct(part.x, W),
    top: pct(part.y, H),
    width: pct(part.w, W),
  });
  const vars = {
    "--round": `${timing(loop).round}s`,
    "--phone-order": turn.order,
    "--phone-delivered": turn.delivered,
  } as CSSProperties;
  return (
    <div className="absolute inset-0" style={vars}>
      {loop.progress && <Progress progress={loop.progress} width={W} height={H} />}
      {truck && (
        <div className="hero-truck absolute" style={box(truck)}>
          <Part of={W} part={truck} className="block h-auto w-full" />
        </div>
      )}
      {van && (
        <div className="hero-van absolute" style={box(van)}>
          <Part of={W} part={van} className="block h-auto w-full" />
        </div>
      )}
      {before && (
        <div className="absolute" style={box(before)}>
          <Part of={W} part={before} className="block h-auto w-full" />
        </div>
      )}
      {front && (
        <div className="absolute" style={box(front)}>
          <Part of={W} part={front} className="block h-auto w-full" />
        </div>
      )}
      {parcel && (
        <div className="hero-drop" style={{ width: pct(parcel.w * BIGGER, W) }}>
          <Image
            src={parcel.src}
            alt=""
            width={parcel.w}
            height={parcel.h}
            sizes={`${Math.ceil((100 * parcel.w * BIGGER) / W)}vw`}
            loading="eager"
            className="block h-auto w-full"
          />
        </div>
      )}
      <div
        className="hero-phone absolute"
        style={{ ...box(phone), "--axis": `${phone.axis * 100}%` } as CSSProperties}
      >
        <Part of={W} part={phone} className="hero-phone-order block h-auto w-full" />
        <Part of={W} part={phone} src={phone.delivered} className="hero-phone-delivered absolute inset-0 h-full w-full" />
      </div>
      {hand && (
        <div className="absolute" style={box(hand)}>
          <Part of={W} part={hand} className="block h-auto w-full" />
        </div>
      )}
      {thrown && (
        <div className="hero-toss" style={{ width: pct(thrown.w * BIGGER, W) }}>
          <Image
            src={thrown.src}
            alt=""
            width={thrown.w}
            height={thrown.h}
            sizes={`${Math.ceil((100 * thrown.w * BIGGER) / W)}vw`}
            loading="eager"
            className="block h-auto w-full"
          />
        </div>
      )}
    </div>
  );
}
