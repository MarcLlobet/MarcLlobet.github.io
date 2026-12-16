import localFont from "next/font/local";

/*
 * next/font self-hosts, preloads with the correct `crossorigin`, and —
 * unlike a hand-written @font-face — computes a fallback font sized to
 * match this font's own metrics, so the page doesn't reflow once the real
 * font swaps in.
 */
/*
 * Both fonts are cut down to what the site uses (see the README's
 * Typography section for how): Basic Latin, Latin-1 and the few symbols on
 * the page, weights 400 to 500 only, and no OpenType features beyond
 * kerning, marks and case. Bricolage keeps its optical-size axis, so
 * headings get the tighter display cut and running text the sturdier one;
 * its width axis is pinned to normal.
 */
export const bricolageGrotesque = localFont({
  src: "./public/fonts/bricolage-grotesque/BricolageGrotesque-Variable.woff2",
  weight: "400 500",
  variable: "--font-sans",
  display: "swap",
});

export const jetbrainsMono = localFont({
  src: "./public/fonts/jetbrains-mono/JetBrainsMono-Variable.woff2",
  weight: "400 500",
  variable: "--font-mono",
  display: "swap",
});
