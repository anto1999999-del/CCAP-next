"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "@phosphor-icons/react/dist/ssr";

/**
 * "Back to top", parked beside the Podium chat bubble.
 *
 * Podium's launcher is an iframe pinned to the bottom-right corner. Closed it
 * shows a "Text us" pill; open it shrinks to a round X, and the iframe changes
 * size and clip-path to match. The button follows whatever the bubble is
 * doing, so the two always sit side by side instead of overlapping.
 *
 * The visible part of the bubble is read from the iframe's clip-path, which is
 * the only honest measure: the iframe itself is larger than what it paints,
 * and its contents are on another origin and cannot be inspected.
 *
 * Without the bubble (it loads late, only after the visitor interacts, and
 * only on the live domain) the button takes the corner itself.
 */

const GAP = 10;
const SIZE = 44;
const CORNER = { right: 20, bottom: 24 };

type Spot = { right: number; bottom: number };

/** The painted box of the bubble, in viewport pixels, or null. */
function bubbleBox(): DOMRect | null {
  const frame = document.getElementById("podium-bubble");
  if (!frame) return null;
  const rect = frame.getBoundingClientRect();
  if (rect.width === 0) return null;

  // Podium writes clip-path: path("M left top H right V bottom H left Z").
  const numbers = (frame.style.clipPath.match(/-?\d+(\.\d+)?/g) ?? []).map(
    Number,
  );
  if (numbers.length < 4) return rect;
  const [left, top, right, bottom] = numbers;
  return new DOMRect(
    rect.left + left,
    rect.top + top,
    right - left,
    bottom - top,
  );
}

function spotBeside(box: DOMRect | null): Spot {
  if (!box) return CORNER;
  const { clientWidth, clientHeight } = document.documentElement;
  const middle = box.top + box.height / 2;
  return {
    right: Math.round(clientWidth - box.left + GAP),
    bottom: Math.round(clientHeight - middle - SIZE / 2),
  };
}

export default function ScrollTopButton() {
  const [visible, setVisible] = useState(false);
  const [spot, setSpot] = useState<Spot>(CORNER);

  // Shown once the visitor is a screen or so down the page.
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Follows the bubble: when it appears, opens, closes, or the window resizes.
  useEffect(() => {
    // Only a real move updates state: the observer also fires for unrelated
    // style changes elsewhere on the page.
    const place = () => {
      const next = spotBeside(bubbleBox());
      setSpot((now) =>
        now.right === next.right && now.bottom === next.bottom ? now : next,
      );
    };
    place();

    const watcher = new MutationObserver(place);
    watcher.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style"],
    });
    window.addEventListener("resize", place);
    return () => {
      watcher.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  const toTop = () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      style={{ right: spot.right, bottom: spot.bottom }}
      // Above Podium's own layer (2147482997), or the open chat would cover it.
      className={`border-night-line bg-night-raised fixed z-[2147483000] flex h-11 w-11 items-center justify-center rounded-full border text-white shadow-[0_10px_30px_-10px_rgb(0_0_0/0.6)]  transition-[opacity,transform,right,bottom] duration-300 hover:bg-white hover:text-black ${
        visible ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <ArrowUp size={18} weight="bold" aria-hidden="true" />
    </button>
  );
}
