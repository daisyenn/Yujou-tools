import type { Metadata } from "next";
import { Great_Vibes } from "next/font/google";
import LotteryWheel from "./lottery-wheel";

const script = Great_Vibes({ weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "抽獎轉盤 | 芋圓的小工具箱",
  description: "輸入名單，轉動轉盤抽出得獎者",
};

// 背景的光暈圓點（參考聖誕吊飾的散景效果）
const BOKEH = [
  { className: "-left-16 top-24 h-48 w-48 bg-[#3f8f8a]", opacity: 0.55 },
  { className: "-right-10 top-10 h-40 w-40 bg-[#4f7d52]", opacity: 0.6 },
  { className: "right-24 top-64 h-16 w-16 bg-[#e0a63a]", opacity: 0.5 },
  { className: "left-1/4 top-6 h-10 w-10 bg-[#f1d27a]", opacity: 0.45 },
  { className: "-left-10 bottom-10 h-56 w-56 bg-[#c4392f]", opacity: 0.45 },
  { className: "-right-16 bottom-24 h-52 w-52 bg-[#3f8f8a]", opacity: 0.45 },
  { className: "left-1/3 bottom-6 h-12 w-12 bg-[#e0a63a]", opacity: 0.4 },
  { className: "right-1/3 bottom-40 h-8 w-8 bg-[#f4e7cc]", opacity: 0.35 },
];

export default function LotteryPage() {
  return (
    <main className="relative flex flex-1 flex-col items-center overflow-hidden bg-[#7a2a2f] px-4 py-10">
      {BOKEH.map((b, i) => (
        <span
          key={i}
          aria-hidden
          className={`pointer-events-none absolute rounded-full ${b.className}`}
          style={{ opacity: b.opacity }}
        />
      ))}

      <header className="relative mb-8 text-center">
        <p className={`${script.className} text-5xl text-[#fbf1dc] sm:text-6xl`}>
          Lucky Draw
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-[0.2em] text-[#f1c27d] sm:text-4xl">
          抽獎轉轉樂
        </h1>
      </header>

      <div className="relative w-full max-w-5xl">
        <LotteryWheel />
      </div>
    </main>
  );
}
