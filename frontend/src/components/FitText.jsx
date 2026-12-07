import { useLayoutEffect, useRef, useState } from "react";
import SevenSeg from "@/components/SevenSeg";

/**
 * FitText — renders `text` as large as possible inside its parent box.
 * Uses a hidden measurer + binary-search style scale to fit width AND height.
 */
export default function FitText({ text, className = "", maxFontPx = 800, segment = false }) {
  // segment: draw seven-segment digits (SVG, sized in em) instead of font glyphs.
  // Every digit sits in a fixed-width cell (--digit-w, set by skins whose font lacks tabular
  // figures, e.g. Solari's Anton), so the clock never changes width while it runs.
  const cells = (t) =>
    Array.from(t).map((ch, i) => (/\d/.test(ch) ? <span key={i} className="digit">{ch}</span> : ch));
  const content = segment ? <SevenSeg text={text} /> : cells(text);
  // The size is measured on the text's shape (all digits as "0"), not its value:
  // it changes when the layout changes (e.g. a decimal place), not on every tick.
  const shape = text.replace(/\d/g, "0");
  const measured = segment ? <SevenSeg text={shape} /> : cells(shape);
  const wrapRef = useRef(null);
  const measureRef = useRef(null);
  const [fontPx, setFontPx] = useState(64);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const measure = measureRef.current;
    if (!wrap || !measure) return;

    let raf;

    const fit = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (!w || !h) return;

      // Start with reasonable guess based on height, then scale down by width
      let size = Math.min(maxFontPx, h * 0.95);
      measure.style.fontSize = size + "px";
      let mw = measure.scrollWidth;
      let mh = measure.scrollHeight;

      if (mw > w * 0.96) {
        size = size * ((w * 0.96) / mw);
      }
      if (mh > h * 0.98) {
        size = size * ((h * 0.98) / mh);
      }
      // 2nd pass refine
      measure.style.fontSize = size + "px";
      mw = measure.scrollWidth;
      mh = measure.scrollHeight;
      if (mw > w * 0.96) size *= (w * 0.96) / mw;
      if (mh > h * 0.98) size *= (h * 0.98) / mh;

      setFontPx(Math.max(12, Math.floor(size)));
    };

    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fit);
    };

    schedule();
    const ro = new ResizeObserver(schedule);
    ro.observe(wrap);
    window.addEventListener("orientationchange", schedule);
    window.addEventListener("resize", schedule);

    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(raf);
    };
  }, [shape, maxFontPx, segment]);

  return (
    <div
      ref={wrapRef}
      className="fit-wrap"
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {/* hidden measurer keeps same font/letter spacing as visible */}
      <span
        ref={measureRef}
        aria-hidden
        className={`clock-text ${className}`}
        style={{
          position: "absolute",
          visibility: "hidden",
          fontSize: 100,
          whiteSpace: "nowrap",
        }}
      >
        {measured}
      </span>
      <span
        className={`clock-text ${className}`}
        style={{ fontSize: fontPx + "px" }}
        data-testid="clock-display"
      >
        {content}
      </span>
    </div>
  );
}
