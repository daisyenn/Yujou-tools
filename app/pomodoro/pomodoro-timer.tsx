"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Tomato } from "./crayon";
import TomatoClock, { CX, CY } from "./tomato-clock";
import { playChime, playPop, unlockAudio } from "./sounds";

type Mode = "focus" | "short" | "long";

// 色系參考水彩蘋果：朱紅、深紅、金黃、米白、咖啡
const PALETTE = {
  red: "#e2412a",
  deepRed: "#c22a1c",
  gold: "#e8b04a",
  cream: "#f6efc8",
  olive: "#8c9a4b",
  brown: "#8a5a3c",
  ink: "#3b2a22",
};

const MODES: Record<Mode, { label: string; color: string; hint: string }> = {
  focus: { label: "專注", color: PALETTE.red, hint: "專心做一件事吧！" },
  short: { label: "短休息", color: PALETTE.olive, hint: "起來伸個懶腰～" },
  long: { label: "長休息", color: PALETTE.brown, hint: "辛苦了，好好休息一下！" },
};
const MODE_ORDER: Mode[] = ["focus", "short", "long"];
const CYCLE = 4; // 每 4 顆番茄來一次長休息

const ms = (min: number) => min * 60 * 1000;

function formatTime(msLeft: number) {
  const total = Math.max(0, Math.ceil(msLeft / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const minuteAngle = (left: number) => Math.min(left / ms(60), 1) * 360;
const secondAngle = (total: number, left: number) => (((total - left) / 1000) % 60) * 6;

// 按鈕圖示
const Icon = {
  play: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  ),
  pause: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <rect x="6" y="5" width="4" height="14" rx="1.2" />
      <rect x="14" y="5" width="4" height="14" rx="1.2" />
    </svg>
  ),
  reset: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 12a8 8 0 1 0 2.4-5.7" />
      <path d="M4 4v4.5h4.5" />
    </svg>
  ),
  skip: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <path d="M5 6.2v11.6a.9.9 0 0 0 1.4.75L15 12.75a.9.9 0 0 0 0-1.5L6.4 5.45A.9.9 0 0 0 5 6.2Z" />
      <rect x="16.5" y="5" width="2.6" height="14" rx="1" />
    </svg>
  ),
};

export default function PomodoroTimer() {
  const [mode, setMode] = useState<Mode>("focus");
  const [minutes, setMinutes] = useState<Record<Mode, number>>({
    focus: 25,
    short: 5,
    long: 15,
  });
  const [remaining, setRemaining] = useState(ms(25));
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [sound, setSound] = useState(true);
  const endAt = useRef(0);
  const minuteHand = useRef<SVGGElement>(null);
  const secondHand = useRef<SVGGElement>(null);

  const total = ms(minutes[mode]);

  // 直接更新指針角度（不經過 React 重新渲染，動起來比較順）
  const setHands = useCallback(
    (left: number) => {
      minuteHand.current?.setAttribute("transform", `rotate(${minuteAngle(left)} ${CX} ${CY})`);
      secondHand.current?.setAttribute("transform", `rotate(${secondAngle(total, left)} ${CX} ${CY})`);
    },
    [total],
  );

  // 停止時：指針對齊目前的剩餘時間
  useLayoutEffect(() => {
    if (!running) setHands(remaining);
  }, [running, remaining, setHands]);

  // 計時中：每一格畫面都轉動指針，秒針平順掃過
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const loop = () => {
      setHands(Math.max(0, endAt.current - Date.now()));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, setHands]);

  // 計時：用「結束時間」計算，切到別的分頁也不會跑慢
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const left = endAt.current - Date.now();
      if (left > 0) {
        setRemaining(left);
        return;
      }
      setRunning(false);
      if (sound) playChime();
      let next: Mode = "focus";
      if (mode === "focus") {
        const count = completed + 1;
        setCompleted(count);
        next = count % CYCLE === 0 ? "long" : "short";
      }
      setMode(next);
      setRemaining(ms(minutes[next]));
    }, 200);
    return () => clearInterval(id);
  }, [running, mode, completed, minutes, sound]);

  // 分頁標題顯示倒數
  useEffect(() => {
    const original = document.title;
    if (running) document.title = `${formatTime(remaining)} ${MODES[mode].label}中 | 番茄鐘`;
    return () => {
      document.title = original;
    };
  }, [running, remaining, mode]);

  function toggle() {
    unlockAudio();
    if (sound) playPop();
    if (running) {
      setRemaining(Math.max(0, endAt.current - Date.now()));
      setRunning(false);
    } else {
      endAt.current = Date.now() + remaining;
      setRunning(true);
    }
  }

  function switchMode(next: Mode) {
    setRunning(false);
    setMode(next);
    setRemaining(ms(minutes[next]));
  }

  function reset() {
    setRunning(false);
    setRemaining(total);
  }

  function skip() {
    const next: Mode =
      mode === "focus" ? ((completed + 1) % CYCLE === 0 ? "long" : "short") : "focus";
    switchMode(next);
  }

  function changeMinutes(m: Mode, value: number) {
    const v = Math.min(60, Math.max(1, Math.round(value) || 1));
    setMinutes((prev) => ({ ...prev, [m]: v }));
    if (m === mode && !running) setRemaining(ms(v));
  }

  const color = MODES[mode].color;
  const inCycle = completed % CYCLE;
  const sectorAngle = minuteAngle(remaining);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-7">
      {/* 模式切換：分段控制 */}
      <div
        role="tablist"
        aria-label="模式"
        className="flex rounded-full border border-[#3b2a22]/15 bg-[#fffaf0]/70 p-1 font-sans shadow-[0_1px_2px_rgba(59,42,34,0.08)] backdrop-blur-sm"
      >
        {MODE_ORDER.map((m) => {
          const active = m === mode;
          return (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchMode(m)}
              className={`rounded-full px-5 py-2 text-sm font-medium tracking-[0.15em] transition-colors duration-200 ${
                active
                  ? "bg-[#3b2a22] text-[#f6efc8] shadow-sm"
                  : "text-[#3b2a22]/60 hover:text-[#3b2a22]"
              }`}
            >
              {MODES[m].label}
            </button>
          );
        })}
      </div>

      {/* 番茄時鐘 */}
      <TomatoClock
        sectorAngle={sectorAngle}
        sectorColor={color}
        showDeepCore={mode === "focus"}
        label={`${MODES[mode].label}，剩下 ${formatTime(remaining)}`}
        minuteHandRef={minuteHand}
        secondHandRef={secondHand}
      />

      {/* 數字倒數 */}
      <div className="-mt-3 text-center">
        <p
          role="timer"
          className="text-7xl font-bold tabular-nums tracking-wider"
          style={{ fontFamily: "var(--font-gaegu)", color: PALETTE.ink }}
        >
          {formatTime(remaining)}
        </p>
        <p className="mt-1 text-lg" style={{ color }}>
          {MODES[mode].hint}
        </p>
      </div>

      {/* 控制按鈕 */}
      <div className="flex items-center gap-5 font-sans">
        <button
          type="button"
          onClick={reset}
          aria-label="重來"
          title="重來"
          className="grid h-12 w-12 place-items-center rounded-full border border-[#3b2a22]/20 bg-[#fffaf0]/70 text-[#3b2a22]/75 transition hover:border-[#3b2a22]/40 hover:text-[#3b2a22] active:scale-95"
        >
          {Icon.reset}
        </button>
        <button
          type="button"
          onClick={toggle}
          className="flex h-14 min-w-40 items-center justify-center gap-2.5 rounded-full px-8 text-base font-medium tracking-[0.3em] text-[#fffaf0] shadow-[0_10px_24px_-10px_var(--btn-shadow)] transition hover:brightness-105 active:scale-[0.97]"
          style={{ background: color, ["--btn-shadow" as string]: color }}
        >
          {running ? Icon.pause : Icon.play}
          <span className="pl-[0.3em]">{running ? "暫停" : remaining < total ? "繼續" : "開始"}</span>
        </button>
        <button
          type="button"
          onClick={skip}
          aria-label="跳過"
          title="跳過"
          className="grid h-12 w-12 place-items-center rounded-full border border-[#3b2a22]/20 bg-[#fffaf0]/70 text-[#3b2a22]/75 transition hover:border-[#3b2a22]/40 hover:text-[#3b2a22] active:scale-95"
        >
          {Icon.skip}
        </button>
      </div>

      {/* 番茄進度 */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="flex gap-2" aria-label={`這一輪完成 ${inCycle} / ${CYCLE} 顆番茄`}>
          {Array.from({ length: CYCLE }, (_, i) => (
            <Tomato key={i} done={i < inCycle} />
          ))}
        </div>
        <p className="font-sans text-sm tracking-wider text-[#3b2a22]/60">
          今天已完成 <span className="font-semibold text-[#c22a1c]">{completed}</span> 顆番茄
        </p>
      </div>

      {/* 設定 */}
      <details className="group w-full max-w-sm rounded-2xl border border-[#3b2a22]/15 bg-[#fffaf0]/70 font-sans shadow-[0_1px_2px_rgba(59,42,34,0.06)] backdrop-blur-sm">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 text-sm font-medium tracking-[0.15em] text-[#3b2a22]/80 [&::-webkit-details-marker]:hidden">
          設定
          <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <div className="flex flex-col gap-3 border-t border-[#3b2a22]/10 px-5 py-4 text-sm text-[#3b2a22]">
          {MODE_ORDER.map((m) => (
            <label key={m} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: MODES[m].color }} />
                {MODES[m].label}
              </span>
              <span className="flex items-center gap-2 text-[#3b2a22]/50">
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={minutes[m]}
                  onChange={(e) => changeMinutes(m, Number(e.target.value))}
                  className="w-16 rounded-lg border border-[#3b2a22]/20 bg-white/80 px-2 py-1.5 text-center tabular-nums text-[#3b2a22] outline-none focus:border-[#3b2a22]/50"
                />
                分鐘
              </span>
            </label>
          ))}
          <label className="mt-1 flex cursor-pointer items-center justify-between">
            時間到播放鈴聲
            <input
              type="checkbox"
              role="switch"
              checked={sound}
              onChange={(e) => setSound(e.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="relative h-6 w-11 rounded-full bg-[#3b2a22]/20 transition peer-checked:bg-[#3b2a22] peer-focus-visible:ring-2 peer-focus-visible:ring-[#3b2a22]/40 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-[#fffaf0] after:shadow after:transition peer-checked:after:translate-x-5"
            />
          </label>
        </div>
      </details>
    </div>
  );
}
