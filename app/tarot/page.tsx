import type { Metadata } from "next";
import { Cinzel, Noto_Serif_TC } from "next/font/google";
import TarotReader from "./tarot-reader";

const cinzel = Cinzel({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-cinzel",
});
const notoSerif = Noto_Serif_TC({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-noto-serif-tc",
  preload: false,
});

export const metadata: Metadata = {
  title: "每日塔羅 | 芋圓的小工具箱",
  description: "參考偉特塔羅，隨機抽出今天的運勢牌",
};

// 夜空：漸層 + 點點星光
const SKY = [
  "radial-gradient(1.2px 1.2px at 12% 18%, #f5ecd7cc 50%, transparent 51%)",
  "radial-gradient(1px 1px at 78% 12%, #f5ecd7aa 50%, transparent 51%)",
  "radial-gradient(1.4px 1.4px at 88% 46%, #e8cf94cc 50%, transparent 51%)",
  "radial-gradient(1px 1px at 22% 62%, #f5ecd799 50%, transparent 51%)",
  "radial-gradient(1.2px 1.2px at 64% 82%, #f5ecd7aa 50%, transparent 51%)",
  "radial-gradient(1px 1px at 40% 30%, #e8cf9499 50%, transparent 51%)",
  "radial-gradient(1px 1px at 6% 88%, #f5ecd788 50%, transparent 51%)",
  "radial-gradient(1.3px 1.3px at 94% 90%, #e8cf94aa 50%, transparent 51%)",
  "radial-gradient(ellipse at 50% 0%, #3a3175 0%, #1d1a3d 45%, #100e22 100%)",
].join(", ");

export default function TarotPage() {
  return (
    <main
      className={`${cinzel.variable} ${notoSerif.variable} flex flex-1 flex-col items-center px-4 py-12`}
      style={{ background: SKY, fontFamily: "var(--font-noto-serif-tc), serif" }}
    >
      <header className="mb-4 text-center">
        <p className="text-sm tracking-[0.5em] text-[#c9a35c]" style={{ fontFamily: "var(--font-cinzel)" }}>
          ✦ DAILY TAROT ✦
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[0.3em] text-[#f5ecd7]">每日塔羅</h1>
      </header>

      <TarotReader />
    </main>
  );
}
