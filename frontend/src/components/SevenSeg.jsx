/**
 * SevenSeg — draws a time string as seven-segment digits (SVG), for the "segment" skin.
 * Every glyph is sized in `em`, so FitText scales it exactly like text.
 * Unlit segments stay faintly visible ("ghost" segments), like a real display.
 */

const W = 60; // digit box, in SVG units
const H = 100;
const T = 13; // segment thickness
const G = 2.2; // gap between segments
const M = H / 2;

const mirror = (pts) => pts.map(([x, y]) => [W - x, y]);
const SEGMENTS = {
  a: [[G, 0], [W - G, 0], [W - G - T, T], [G + T, T]],
  d: [[G, H], [W - G, H], [W - G - T, H - T], [G + T, H - T]],
  g: [[G, M], [G + T / 2, M - T / 2], [W - G - T / 2, M - T / 2], [W - G, M], [W - G - T / 2, M + T / 2], [G + T / 2, M + T / 2]],
  f: [[0, G], [T, G + T], [T, M - T / 2 - G], [0, M - G]],
  e: [[0, M + G], [T, M + T / 2 + G], [T, H - T - G], [0, H - G]],
};
SEGMENTS.b = mirror(SEGMENTS.f);
SEGMENTS.c = mirror(SEGMENTS.e);
const ORDER = ["a", "b", "c", "d", "e", "f", "g"];
const POINTS = Object.fromEntries(
  ORDER.map((k) => [k, SEGMENTS[k].map((p) => p.join(",")).join(" ")]),
);

const LIT = {
  0: "abcdef", 1: "bc", 2: "abdeg", 3: "abcdg", 4: "bcfg",
  5: "acdfg", 6: "acdefg", 7: "abc", 8: "abcdefg", 9: "abcdfg",
  "-": "g", " ": "",
};

function Digit({ on }) {
  return (
    <svg className="seg-digit" viewBox={`-2 -2 ${W + 4} ${H + 4}`} aria-hidden>
      {ORDER.map((k) => (
        <polygon key={k} points={POINTS[k]} className={on.includes(k) ? "seg on" : "seg"} />
      ))}
    </svg>
  );
}

export default function SevenSeg({ text }) {
  return (
    <span className="seg-row" role="img" aria-label={text}>
      {Array.from(text).map((ch, i) => {
        if (ch in LIT) return <Digit key={i} on={LIT[ch]} />;
        if (ch === ":")
          return (
            <svg key={i} className="seg-colon" viewBox="0 0 20 104" aria-hidden>
              <circle cx="10" cy="33" r="7" className="seg on" />
              <circle cx="10" cy="71" r="7" className="seg on" />
            </svg>
          );
        if (ch === ".")
          return (
            <svg key={i} className="seg-colon" viewBox="0 0 20 104" aria-hidden>
              <circle cx="10" cy="95" r="7" className="seg on" />
            </svg>
          );
        return <span key={i}>{ch}</span>;
      })}
    </span>
  );
}
