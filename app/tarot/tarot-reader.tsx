"use client";

import { useEffect, useRef, useState } from "react";
import { CardBack, CardFace } from "./card-art";
import { DECK, SUIT_INFO, cardElement } from "./cards";

type Draw = { id: number; reversed: boolean; date: string };
type Phase = "intro" | "shuffling" | "pick" | "reveal";

const STORAGE_KEY = "yu-jou-tools:tarot-daily";
const FAN_SIZE = 22;
const SHUFFLE_MS = 1600;

function todayKey() {
  return new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD（當地時間）
}

function todayLabel() {
  return new Date().toLocaleDateString("zh-TW", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}

function randomDraw(): Draw {
  const r = crypto.getRandomValues(new Uint32Array(2));
  return { id: r[0] % DECK.length, reversed: r[1] % 2 === 1, date: todayKey() };
}

function loadToday(): Draw | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Draw | null;
    return saved && saved.date === todayKey() && DECK[saved.id] ? saved : null;
  } catch {
    return null;
  }
}

const goldButton =
  "rounded-full border border-[#c9a35c]/70 bg-gradient-to-b from-[#e8cf94] to-[#c9a35c] px-8 py-3 font-medium tracking-[0.25em] text-[#1d1a3d] shadow-[0_0_24px_-6px_rgba(232,207,148,0.7)] transition hover:brightness-110 active:scale-[0.97]";
const ghostButton =
  "rounded-full border border-[#c9a35c]/50 px-6 py-2.5 text-sm tracking-[0.2em] text-[#e8cf94] transition hover:bg-[#c9a35c]/10";

export default function TarotReader() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [draw, setDraw] = useState<Draw | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [alreadyToday, setAlreadyToday] = useState(false);
  const [dateLabel, setDateLabel] = useState("");
  const [picked, setPicked] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  // 讀取今天是否已經抽過
  useEffect(() => {
    const saved = loadToday();
    const label = todayLabel();
    const id = window.setTimeout(() => {
      setDateLabel(label);
      if (saved) {
        setDraw(saved);
        setAlreadyToday(true);
        setFlipped(true);
        setPhase("reveal");
      }
    }, 0);
    const pending = timers.current;
    return () => {
      clearTimeout(id);
      pending.forEach(clearTimeout);
    };
  }, []);

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  function shuffle() {
    setPhase("shuffling");
    setFlipped(false);
    setPicked(null);
    setAlreadyToday(false);
    later(() => setPhase("pick"), SHUFFLE_MS);
  }

  function pick(index: number) {
    if (picked !== null) return;
    const result = randomDraw();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    setPicked(index);
    setDraw(result);
    later(() => setPhase("reveal"), 600);
    later(() => setFlipped(true), 900);
  }

  const card = draw ? DECK[draw.id] : null;
  const reading = card && draw ? (draw.reversed ? card.reversed : card.upright) : null;

  return (
    <div className="flex w-full max-w-4xl flex-col items-center">
      <p className="mb-8 h-5 text-sm tracking-[0.3em] text-[#e8cf94]/70">{dateLabel}</p>

      {/* 1. 開始 */}
      {phase === "intro" && (
        <div className="flex flex-col items-center gap-10">
          <div className="relative h-72 w-44 drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)]">
            {/* 疊成一副牌 */}
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="absolute inset-0"
                style={{ transform: `translate(${i * -2}px, ${i * -2}px) rotate(${(i - 1.5) * 1.5}deg)` }}
              >
                <CardBack className="h-full w-full" />
              </div>
            ))}
          </div>
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="tracking-widest text-[#f5ecd7]/80">靜下心，想著今天想問的事</p>
            <button type="button" onClick={shuffle} className={goldButton}>
              洗牌
            </button>
          </div>
        </div>
      )}

      {/* 2. 洗牌中 */}
      {phase === "shuffling" && (
        <div className="flex flex-col items-center gap-10">
          <div className="relative h-72 w-44">
            {Array.from({ length: 8 }, (_, i) => (
              <div
                key={i}
                className={`absolute inset-0 ${i % 2 ? "tarot-shuffle-b" : "tarot-shuffle-a"}`}
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <CardBack className="h-full w-full drop-shadow-[0_8px_20px_rgba(0,0,0,0.5)]" />
              </div>
            ))}
          </div>
          <p className="animate-pulse tracking-[0.3em] text-[#e8cf94]">洗牌中…</p>
        </div>
      )}

      {/* 3. 選一張牌 */}
      {phase === "pick" && (
        <div className="flex w-full flex-col items-center gap-2 overflow-x-clip">
          <p className="tracking-widest text-[#f5ecd7]/85">憑直覺，選一張牌</p>
          {/* 小螢幕時整個扇形縮小，避免超出畫面 */}
          <div className="relative h-[170px] w-full max-w-3xl origin-top scale-[0.45] sm:h-[250px] sm:scale-75 md:h-[260px] md:scale-100">
            {Array.from({ length: FAN_SIZE }, (_, i) => {
              const angle = -40 + (80 * i) / (FAN_SIZE - 1);
              const chosen = picked === i;
              const faded = picked !== null && !chosen;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`第 ${i + 1} 張牌`}
                  onClick={() => pick(i)}
                  disabled={picked !== null}
                  className="group absolute bottom-0 left-1/2 w-20 -ml-10 transition-all duration-500 sm:w-24 sm:-ml-12"
                  style={{
                    transform: `rotate(${angle}deg) translateY(${chosen ? -60 : 0}px)`,
                    transformOrigin: "50% 330%",
                    opacity: faded ? 0 : 1,
                    zIndex: chosen ? 50 : i,
                  }}
                >
                  <CardBack className="w-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.5)] transition-transform duration-200 group-enabled:group-hover:-translate-y-5" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. 翻牌與解讀 */}
      {phase === "reveal" && card && draw && reading && (
        <div className="grid w-full items-center gap-10 md:grid-cols-[auto_1fr]">
          <div className="mx-auto w-56 [perspective:1400px] sm:w-64">
            <div
              className="relative aspect-[200/340] transition-transform duration-[1000ms] ease-out [transform-style:preserve-3d]"
              style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
            >
              <div className="absolute inset-0 [backface-visibility:hidden]">
                <CardBack className="h-full w-full drop-shadow-[0_12px_30px_rgba(0,0,0,0.6)]" />
              </div>
              <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <div className={`h-full w-full ${draw.reversed ? "rotate-180" : ""}`}>
                  <CardFace
                    card={card}
                    className="h-full w-full drop-shadow-[0_0_40px_rgba(232,207,148,0.35)]"
                  />
                </div>
              </div>
            </div>
          </div>

          <section
            className="flex flex-col gap-5 text-[#f5ecd7] transition-all delay-300 duration-700"
            style={{ opacity: flipped ? 1 : 0, transform: flipped ? "none" : "translateY(12px)" }}
            aria-live="polite"
          >
            {alreadyToday && (
              <p className="text-sm tracking-widest text-[#e8cf94]/70">✦ 這是你今天抽到的牌</p>
            )}
            <div>
              <p className="text-xs tracking-[0.35em] text-[#e8cf94]/70" style={{ fontFamily: "var(--font-cinzel)" }}>
                {card.nameEn.toUpperCase()}
              </p>
              <h2 className="mt-1 flex flex-wrap items-center gap-3 text-4xl font-semibold tracking-widest">
                {card.name}
                <span
                  className={`rounded-full border px-3 py-1 text-sm font-normal tracking-[0.2em] ${
                    draw.reversed
                      ? "border-[#a9a3d6]/60 text-[#c9c3f0]"
                      : "border-[#e8cf94]/70 text-[#e8cf94]"
                  }`}
                >
                  {draw.reversed ? "逆位" : "正位"}
                </span>
              </h2>
              <p className="mt-2 text-sm tracking-wider text-[#f5ecd7]/60">
                {SUIT_INFO[card.suit].name}
                {cardElement(card) && ` ・ ${cardElement(card)}元素`}
                {card.suit !== "major" && ` ・ ${SUIT_INFO[card.suit].area}`}
              </p>
            </div>

            <ul className="flex flex-wrap gap-2">
              {reading.keywords.map((k) => (
                <li key={k} className="rounded-full bg-[#c9a35c]/15 px-3 py-1 text-sm tracking-wider text-[#e8cf94]">
                  {k}
                </li>
              ))}
            </ul>

            <div className="rounded-2xl border border-[#c9a35c]/30 bg-[#f5ecd7]/[0.04] p-5">
              <h3 className="mb-2 text-sm tracking-[0.3em] text-[#e8cf94]">今日運勢</h3>
              <p className="leading-8 tracking-wide text-[#f5ecd7]/90">{reading.fortune}</p>
            </div>

            <div className="rounded-2xl border border-[#c9a35c]/30 bg-[#f5ecd7]/[0.04] p-5">
              <h3 className="mb-2 text-sm tracking-[0.3em] text-[#e8cf94]">今日建議</h3>
              <p className="leading-8 tracking-wide text-[#f5ecd7]/90">{reading.advice}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={shuffle} className={ghostButton}>
                重新抽牌
              </button>
              <p className="text-xs tracking-wider text-[#f5ecd7]/40">塔羅僅供參考，今天也要好好過 ✦</p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
