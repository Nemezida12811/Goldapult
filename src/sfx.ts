/** Усі звуки синтезуються на льоту, аудіофайлів у проєкті немає. */
let ctx: AudioContext | null = null
export const sound = {on: true}

export function unlockAudio() {
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
  } catch { /* без звуку теж можна грати */ }
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.15, to = freq, delay = 0) {
  if (!ctx || !sound.on) return
  const t = ctx.currentTime + delay
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + dur)
}
function hiss(dur: number, freq: number, to: number, vol = 0.3, delay = 0) {
  if (!ctx || !sound.on) return
  const t = ctx.currentTime + delay
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const s = ctx.createBufferSource()
  s.buffer = b
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.setValueAtTime(freq, t)
  f.frequency.exponentialRampToValueAtTime(to, t + dur)
  const g = ctx.createGain()
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(f).connect(g).connect(ctx.destination)
  s.start(t)
}

export const sfx = {
  clink: () => { tone(1900 + Math.random() * 500, 0.16, 'triangle', 0.12); tone(3100, 0.1, 'sine', 0.05) },
  swing: () => hiss(0.14, 700, 1900, 0.16),
  kick: () => { tone(130, 0.16, 'sine', 0.45, 45); hiss(0.06, 1800, 500, 0.4) },
  toss: () => hiss(0.22, 500, 1500, 0.2),
  fall: () => tone(620, 1.1, 'sine', 0.12, 90),
  press: () => tone(220, 0.18, 'square', 0.09, 120),
  round: () => [523, 659, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.14, f, i * 0.11)),
  drum: () => tone(95, 0.22, 'sine', 0.4, 48),
  chop: () => { hiss(0.12, 3200, 700, 0.6); tone(150, 0.16, 'square', 0.12, 55) },
  whoosh: () => hiss(0.8, 300, 1700, 0.45),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.45, 'triangle', 0.15, f, i * 0.09)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'sawtooth', 0.06, f * 0.94, i * 0.2)),
  tick: () => tone(880, 0.06, 'square', 0.05),
}
