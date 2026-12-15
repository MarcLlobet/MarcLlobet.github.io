import localFont from "next/font/local";

/*
 * next/font self-hosts, preloads with the correct `crossorigin`, and —
 * unlike a hand-written @font-face — computes a fallback font sized to
 * match this font's own metrics, so the page doesn't reflow once the real
 * font swaps in.
 */
/*
 * Bricolage Grotesque, subset to Latin and Latin Extended-A (Catalan included)
 * and pinned to its normal width; the optical-size axis stays, so headings
 * get the tighter display cut and running text the sturdier small one.
 */
export const bricolageGrotesque = localFont({
  src: "./public/fonts/bricolage-grotesque/BricolageGrotesque-Variable.woff2",
  weight: "200 800",
  variable: "--font-sans",
  display: "swap",
});

export const jetbrainsMono = localFont({
  src: "./public/fonts/jetbrains-mono/JetBrainsMono-Variable.woff2",
  weight: "100 800",
  variable: "--font-mono",
  display: "swap",
});
