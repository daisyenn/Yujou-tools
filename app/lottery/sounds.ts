// 用 Web Audio API 即時合成音效，不需要額外的音檔

let ctx: AudioContext | null = null;

// 需要在使用者點擊時呼叫一次，瀏覽器才允許播放聲音
export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
}

function tone(
  freq: number,
  start: number,
  length: number,
  type: OscillatorType,
  volume: number,
) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

// 轉盤經過每一格時的「喀」聲
export function playTick() {
  if (!ctx) return;
  const t = ctx.currentTime;
  tone(1400, t, 0.04, "square", 0.05);
  tone(700, t, 0.03, "triangle", 0.08);
}

// 抽出得獎者時的小號角 + 鈴聲
export function playWin() {
  if (!ctx) return;
  const t = ctx.currentTime + 0.02;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => tone(f, t + i * 0.11, 0.25, "triangle", 0.18));
  // 最後一個和弦拉長
  [523.25, 659.25, 783.99, 1046.5].forEach((f) =>
    tone(f, t + 0.48, 0.9, "triangle", 0.08),
  );
  // 叮叮的鈴聲點綴
  [2093, 2637, 3136, 2637, 3520].forEach((f, i) =>
    tone(f, t + 0.5 + i * 0.09, 0.3, "sine", 0.05),
  );
}
