"use client";

import { useEffect, useRef, useState } from "react";

// The Ship itSmart "it" mark (public/shipItSmartIcon.svg) drawn inline so each
// part can move on its own: it rolls in when scrolled into view, the dot on
// the "i" keeps hopping onto the stem (which gives a little, while the "t"
// wobbles and a ripple pulses out), and the badge flips like a coin on hover
// or tap. Styles live in globals.css under "Footer it badge". Parts are
// wrapped in <g> because a CSS transform would replace a path's own transform.
export default function AnimatedItBadge({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`it-badge ${flipping ? "is-flipping" : ""} ${className}`}
      data-visible={visible}
      onClick={() => setFlipping(true)}
    >
      <div className="it-badge-float">
        <span className="it-badge-ripple" aria-hidden="true" />
        <svg
          className="it-badge-coin"
          viewBox="0 0 2048 2048"
          role="img"
          aria-label="Ship itSmart icon"
          onAnimationEnd={(e) => {
            if (e.animationName === "it-coin-flip") setFlipping(false);
          }}
        >
          <path transform="translate(1e3 5)" d="m0 0h26l50 2 39 3 42 5 50 8 34 7 44 11 27 8 32 10 43 16 41 17 30 14 34 17 18 10 21 12 20 12 25 16 16 11 17 12 19 14 17 13 22 18 28 24 16 15 10 9 36 36 7 8 12 13 7 8 12 14 11 13 11 14 14 18 10 14 12 17 15 22 15 23 14 24 13 23 12 23 10 19 13 28 11 25 16 41 12 34 15 50 9 36 8 37 6 35 5 37 4 36 3 48v82l-3 46-5 46-7 47-7 35-11 46-11 38-12 36-11 31-16 39-15 33-19 38-26 46-15 24-22 33-13 19-14 18-12 16-11 13-8 10-12 14-10 11-7 8-12 13-46 46-8 7-12 11-11 9-10 9-14 11-12 10-38 28-23 16-22 14-28 17-21 12-24 13-17 9-23 11-34 15-27 11-44 16-34 11-44 12-35 8-50 9-41 6-41 4-34 2-28 1h-32l-55-2-45-4-40-5-51-9-41-9-48-13-43-14-45-17-42-18-28-13-38-20-23-13-25-15-25-16-16-11-17-12-19-14-17-13-17-14-11-9-15-13-12-11-13-12-15-14-23-23-7-8-9-9-7-8-10-11-9-11-12-14-8-10-14-18-14-19-14-20-9-13-13-20-17-28-13-23-13-24-21-42-15-35-15-38-12-34-8-25-12-43-7-30-8-40-6-37-6-50-3-29v-138l4-35 5-40 6-36 7-36 9-38 8-29 11-35 12-35 14-35 13-30 12-26 10-20 12-22 8-14 6-11 19-32 12-18 13-19 13-18 14-19 10-13 11-13 11-14 11-12 9-11 8-8 7-8 9-9 2-3h2l2-4 16-16 8-7 13-13 8-7 11-10 11-9 10-9 10-8 16-13 18-13 16-12 20-14 23-15 19-12 26-15 16-9 14-8 16-8 21-10 16-8 43-18 40-15 49-16 50-13 36-8 47-8 36-5 42-4 32-2z" fill="#075796" />
          <g className="it-badge-t">
            <path transform="translate(725,530)" d="m0 0h65l63 1 1 4-1 400 813 1 2 5-1 123-808 1-11 1v84l3 49 3 25 8 49 6 28 5 19 9 27 12 28 10 19 10 15 10 13 14 15 10 9 13 9 14 8 19 8 21 6 25 4 8 1h37l28-3 30-5 34-8 41-12 35-12 28-11 35-16 33-15 19-10 14-7 4-3-2-4-14-18-8-12-10-13-13-18-11-16-7-12-4-11-1-5v-18l4-11 6-11 10-13 11-9 11-5 13-3h69l144 3h85l5-4 9 1 28 9 11 3 9 11 11 15 7 11v10l-3 7-1 18-7 29-11 36-9 28-9 30-10 31-12 39-6 20-9 28-9 30-5 18-8 19-10 13-7 7-9 6-12 5-9 2h-12l-14-3-12-5-9-6-7-7-13-17-12-17-14-19-13-18-10-14-12-17-8-11-6-9-3-1-10 6-32 17-27 13-36 16-28 12-30 12-37 13-38 12-31 8-37 8-34 5-21 2h-42l-39-3-26-4-27-7-25-9-26-12-17-10-20-14-13-11-11-9-12-12-7-8-12-15-10-14-10-16-9-16-13-25-8-19-13-37-8-27-8-37-8-43-4-30-3-33-3-55-1-39v-19l1-61 1-490z" fill="#F99E36" />
            <path transform="translate(1400,1554)" d="m0 0 4 1-3 3-21 10-19 8-5 1v-3l33-15z" fill="#F9A03C" />
          </g>
          <g className="it-badge-stem">
            <path transform="translate(509,666)" d="m0 0h110l17 1v926l-1 1-14 1h-113v-928z" fill="#F99E36" />
          </g>
          <g className="it-badge-dot">
            <path transform="translate(566,348)" d="m0 0 18 1 16 4 16 7 12 9 6 5 11 14 8 15 4 13 2 14v9l-2 16-5 15-7 13-12 14-9 8-14 9-12 5-16 4h-18l-17-4-13-5-11-6-10-8-8-8-9-13-7-16-3-11-1-7v-22l4-17 8-16 9-12 9-10 10-7 12-6 15-5z" fill="#F99E36" />
          </g>
        </svg>
      </div>
    </div>
  );
}
