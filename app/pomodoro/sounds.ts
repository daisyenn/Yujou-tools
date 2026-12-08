// 用 Web Audio API 即時合成音效，不需要額外的音檔

let ctx: AudioContext | null = null;

// 需要在使用者點擊時呼叫一次，瀏覽器才允許播放聲音
export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
}

function bell(freq: number, start: number, length: number, volume: number) {
  if (!ctx) return;
  // 基音 + 泛音，聽起來像小鈴鐺
  [
    [1, 1],
    [2.76, 0.35],
    [5.4, 0.12],
  ].forEach(([mult, vol]) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * mult, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume * vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length / mult);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(start);
    osc.stop(start + length + 0.05);
  });
}

// 按下開始 / 暫停時的「啵」聲
export function playPop() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(520, t);
  osc.frequency.exponentialRampToValueAtTime(880, t + 0.08);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.15, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.15);
}

// 時間到：叮～叮～叮～
export function playChime() {
  if (!ctx) return;
  const t = ctx.currentTime + 0.02;
  for (let round = 0; round < 3; round++) {
    const base = t + round * 0.9;
    bell(1318.5, base, 1.2, 0.22);
    bell(1046.5, base + 0.18, 1.2, 0.2);
    bell(1568, base + 0.36, 1.5, 0.18);
  }
}
