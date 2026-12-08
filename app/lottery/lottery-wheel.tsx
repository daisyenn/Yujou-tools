"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { playTick, playWin, unlockAudio } from "./sounds";

// 聖誕配色：綠、紅、深紅交錯
const COLORS = ["#4f7d52", "#c4392f", "#8e1b22"];
const CREAM = "#fbf1dc";
const RIM = "#f4e7cc";
const DARK_RED = "#7a1c22";

const SIZE = 400;
const CENTER = SIZE / 2;
const RIM_RADIUS = 196;
const RADIUS = 168;
const BULBS = 24;
const SPIN_MS = 5000;
const CELEBRATE_MS = 2500;

const DEFAULT_NAMES = ["自助餐", "麵食", "便當", "便利商店", "自己煮", "泡麵"].join("\n");

function parseNames(text: string) {
  return text
    .split(/[\n,，、]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// 角度從正上方開始、順時針計算
function pointAt(angleDeg: number, r: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return [CENTER + r * Math.sin(rad), CENTER - r * Math.cos(rad)];
}

function slicePath(start: number, end: number) {
  const [x1, y1] = pointAt(start, RADIUS);
  const [x2, y2] = pointAt(end, RADIUS);
  const largeArc = end - start > 180 ? 1 : 0;
  return `M ${CENTER} ${CENTER} L ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

function sliceColor(i: number, count: number) {
  // 避免最後一塊跟第一塊同色
  if (count > 1 && i === count - 1 && i % COLORS.length === 0) {
    return COLORS[1];
  }
  return COLORS[i % COLORS.length];
}

function truncate(name: string, max: number) {
  return name.length > max ? name.slice(0, max - 1) + "…" : name;
}

export default function LotteryWheel() {
  const [input, setInput] = useState(DEFAULT_NAMES);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [removeWinner, setRemoveWinner] = useState(false);
  const [duration, setDuration] = useState(SPIN_MS);
  const [celebrating, setCelebrating] = useState(false);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const pendingIndex = useRef<number | null>(null);
  const wheelRef = useRef<SVGGElement>(null);
  const rafRef = useRef<number | null>(null);
  const celebrateTimer = useRef<number | null>(null);
  const mutedRef = useRef(muted);

  const names = useMemo(() => parseNames(input), [input]);
  const count = names.length;
  const seg = count > 0 ? 360 / count : 360;
  const fontSize = count > 24 ? 10 : count > 12 ? 13 : 16;
  const maxChars = count > 24 ? 6 : 8;
  const busy = spinning || celebrating;

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (celebrateTimer.current !== null) clearTimeout(celebrateTimer.current);
    };
  }, []);

  // 轉動時讀取轉盤目前角度，每經過一格就發出「喀」聲
  function startTicking(segment: number) {
    let lastSlice = -1;
    let lastTick = 0;
    const loop = (now: number) => {
      const el = wheelRef.current;
      if (el) {
        const m = getComputedStyle(el).transform.match(/matrix\(([^,]+),\s*([^,]+)/);
        if (m) {
          const deg = (Math.atan2(Number(m[2]), Number(m[1])) * 180) / Math.PI;
          const slice = Math.floor((((deg % 360) + 360) % 360) / segment);
          if (slice !== lastSlice) {
            if (lastSlice !== -1 && now - lastTick > 35 && !mutedRef.current) {
              playTick();
              lastTick = now;
            }
            lastSlice = slice;
          }
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  }

  function stopTicking() {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }

  function spin() {
    if (busy || count < 2) return;
    unlockAudio();

    const index = Math.floor(Math.random() * count);
    const center = (index + 0.5) * seg;
    const jitter = (Math.random() - 0.5) * seg * 0.7;
    const current = ((rotation % 360) + 360) % 360;
    // 讓得獎區塊中心轉到正上方的指針位置
    const delta = (((360 - center - current) % 360) + 360) % 360;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setDuration(reduced ? 300 : SPIN_MS);
    pendingIndex.current = index;
    setWinner(null);
    setWinnerIndex(null);
    setSpinning(true);
    setRotation(rotation + 360 * 6 + delta + jitter);
    startTicking(seg);
  }

  function handleSpinEnd() {
    const index = pendingIndex.current;
    if (index === null) return;
    pendingIndex.current = null;
    stopTicking();

    const name = names[index];
    setSpinning(false);
    setWinner(name);
    setWinnerIndex(index);
    setHistory((h) => [name, ...h]);
    setCelebrating(true);
    if (!mutedRef.current) playWin();

    // 慶祝燈光結束後，再依設定把得獎者移出名單
    celebrateTimer.current = window.setTimeout(() => {
      celebrateTimer.current = null;
      setCelebrating(false);
      if (removeWinner) {
        const next = [...names];
        next.splice(index, 1);
        setInput(next.join("\n"));
        setWinnerIndex(null);
      }
    }, CELEBRATE_MS);
  }

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_320px]">
      {/* 轉盤 */}
      <section className="flex flex-col items-center gap-6">
        <div className={`relative w-full max-w-[440px] rounded-full ${celebrating ? "wheel-glow" : ""}`}>
          {/* 指針 */}
          <svg
            aria-hidden
            viewBox="0 0 40 48"
            className="absolute left-1/2 top-0 z-10 w-[9%] -translate-x-1/2 -translate-y-[30%] drop-shadow-md"
          >
            <path d="M20 46 L4 14 A16 16 0 1 1 36 14 Z" fill={CREAM} stroke={DARK_RED} strokeWidth={3} strokeLinejoin="round" />
            <circle cx={20} cy={15} r={5} fill={COLORS[1]} />
          </svg>

          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="w-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.35)]"
            role="img"
            aria-label={`抽獎轉盤，共 ${count} 個名字`}
          >
            {/* 米白外框與燈泡 */}
            <circle cx={CENTER} cy={CENTER} r={RIM_RADIUS} fill={RIM} />
            {Array.from({ length: BULBS }, (_, i) => {
              const [x, y] = pointAt((i * 360) / BULBS, (RIM_RADIUS + RADIUS) / 2 + 2);
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={3.5}
                  fill={i % 2 === 0 ? "#e0a63a" : COLORS[1]}
                  className={
                    celebrating
                      ? "bulb-flash"
                      : spinning
                        ? `bulb-chase ${i % 2 ? "bulb-odd" : ""}`
                        : undefined
                  }
                />
              );
            })}
            <circle cx={CENTER} cy={CENTER} r={RADIUS + 3} fill={DARK_RED} />

            <g
              style={{
                transform: `rotate(${rotation}deg)`,
                transformOrigin: "50% 50%",
                transition: spinning
                  ? `transform ${duration}ms cubic-bezier(0.17, 0.67, 0.12, 0.99)`
                  : "none",
              }}
              ref={wheelRef}
              onTransitionEnd={handleSpinEnd}
            >
              {count === 0 && (
                <circle cx={CENTER} cy={CENTER} r={RADIUS} fill={COLORS[2]} />
              )}
              {count === 1 && (
                <circle cx={CENTER} cy={CENTER} r={RADIUS} fill={COLORS[0]} />
              )}
              {count > 1 &&
                names.map((_, i) => (
                  <path
                    key={i}
                    d={slicePath(i * seg, (i + 1) * seg)}
                    fill={sliceColor(i, count)}
                    stroke={RIM}
                    strokeOpacity={0.35}
                    strokeWidth={1.5}
                  />
                ))}
              {winnerIndex !== null && winnerIndex < count && (
                <path
                  d={
                    count > 1
                      ? slicePath(winnerIndex * seg, (winnerIndex + 1) * seg)
                      : `M ${CENTER} ${CENTER - RADIUS} A ${RADIUS} ${RADIUS} 0 1 1 ${CENTER - 0.01} ${CENTER - RADIUS} Z`
                  }
                  fill="#fff6c8"
                  opacity={celebrating ? 0.3 : 0.18}
                  className={celebrating ? "slice-shine" : undefined}
                  pointerEvents="none"
                />
              )}
              {names.map((name, i) => {
                const angle = (i + 0.5) * seg;
                const y = CENTER - RADIUS * 0.62;
                return (
                  <g key={i} transform={`rotate(${angle} ${CENTER} ${CENTER})`}>
                    <text
                      x={CENTER}
                      y={y}
                      transform={`rotate(-90 ${CENTER} ${y})`}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={fontSize}
                      fontWeight={800}
                      fill={CREAM}
                      stroke={DARK_RED}
                      strokeWidth={0.6}
                      paintOrder="stroke"
                      letterSpacing={1}
                    >
                      {truncate(name, maxChars)}
                    </text>
                  </g>
                );
              })}
            </g>

          </svg>

          {/* 中心按鈕：點我抽獎 */}
          <button
            type="button"
            onClick={spin}
            disabled={busy || count < 2}
            className="absolute left-1/2 top-1/2 flex aspect-square w-[26%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-[5px] bg-[#fbf1dc]/75 text-lg font-black leading-tight text-[#7a1c22] shadow-[0_4px_12px_rgba(0,0,0,0.35)] backdrop-blur-[2px] transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:hover:scale-100 sm:text-xl"
            style={{ borderColor: DARK_RED }}
          >
            {spinning ? (
              <span>抽獎中</span>
            ) : (
              <>
                <span>點我</span>
                <span>抽獎</span>
              </>
            )}
          </button>
        </div>

        <div className="flex min-h-16 items-center text-center" aria-live="polite">
          {winner && (
            <p className="rounded-full bg-[#fbf1dc] px-8 py-3 text-2xl font-black text-[#7a1c22] shadow-lg">
              🎉 恭喜 <span className="text-[#c4392f]">{winner}</span>！
            </p>
          )}
          {!winner && count < 2 && (
            <p className="text-[#f4e7cc]/80">請至少輸入 2 個名字</p>
          )}
        </div>
      </section>

      {/* 名單 */}
      <aside className="flex flex-col gap-4 self-start rounded-2xl bg-[#fbf1dc] p-5 text-[#7a1c22] shadow-xl">
        <label className="flex flex-col gap-2">
          <span className="text-lg font-black">抽獎名單（{count} 人）</span>
          <textarea
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setWinnerIndex(null);
            }}
            disabled={busy}
            rows={12}
            placeholder={"一行一個名字，\n也可以用逗號分隔"}
            className="resize-y rounded-lg border-2 border-[#e7d5b0] bg-white p-3 text-zinc-800 outline-none focus:border-[#c4392f] disabled:opacity-60"
          />
        </label>
        <p className="text-sm text-[#7a1c22]/70">一行一個名字，也可以用逗號或頓號分隔。</p>

        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={removeWinner}
            onChange={(e) => setRemoveWinner(e.target.checked)}
            disabled={busy}
            className="h-4 w-4 accent-[#c4392f]"
          />
          抽中後從名單移除
        </label>

        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={!muted}
            onChange={(e) => setMuted(!e.target.checked)}
            className="h-4 w-4 accent-[#c4392f]"
          />
          {muted ? "🔇" : "🔊"} 播放音效
        </label>

        {history.length > 0 && (
          <div className="rounded-lg border-2 border-[#e7d5b0] bg-white/70 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-black">得獎紀錄</span>
              <button
                type="button"
                onClick={() => setHistory([])}
                className="text-sm text-[#7a1c22]/70 hover:text-[#c4392f]"
              >
                清除
              </button>
            </div>
            <ol className="list-decimal space-y-1 pl-5 text-zinc-800">
              {[...history].reverse().map((name, i) => (
                <li key={i}>{name}</li>
              ))}
            </ol>
          </div>
        )}
      </aside>
    </div>
  );
}
