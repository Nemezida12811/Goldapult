import ayUrl from './sounds/ay.mp3'
import downUrl from './sounds/down.mp3'
import rareUrl from './sounds/fall-rare.mp3'
import fallUrl from './sounds/fall.mp3'
import gullsUrl from './sounds/gulls.mp3'
import kickUrl from './sounds/kick.mp3'
import monkeysUrl from './sounds/monkeys.mp3'
import rageUrl from './sounds/rage.mp3'

/** Записи з src/sounds та їхня гучність. Решта звуків синтезується. */
const files = {
  kick: [kickUrl, 0.95], fall: [fallUrl, 0.6], rare: [rareUrl, 1.5], ay: [ayUrl, 0.6], down: [downUrl, 0.6], rage: [rageUrl, 2.4],
  gulls: [gullsUrl, 0.45], monkeys: [monkeysUrl, 0.7],
} as const
export type Clip = keyof typeof files
const clips: Partial<Record<Clip, AudioBuffer>> = {}
let ctx: AudioContext | null = null
let master: GainNode | null = null

/** volume 0..1; wild — випадкова висота кожного звуку від -90% до +90%. */
export const sound = {volume: 1, wild: false}
export function setVolume(v: number) {
  sound.volume = v
  if (master && ctx) master.gain.setTargetAtTime(v * v, ctx.currentTime, 0.015) // квадрат ближчий до слуху
}
/** У скільки разів змінити частоту наступного звуку. */
const newPitch = () => (sound.wild ? 0.1 + Math.random() * 1.8 : 1)

/** near: 1 — просто поруч, 0 — нечутно; pan: -1 ліворуч, 1 праворуч. */
export interface Place {near: number; pan: number}
export interface Voice {move(at: Place): void; stop(): void}
const silent: Voice = {move() {}, stop() {}}

async function load(url: string) {
  // Дрібні файли Vite вбудовує як data:, їх розбираємо самі, без мережі
  if (url.startsWith('data:')) return Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0)).buffer
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return r.arrayBuffer()
}

export function unlockAudio() {
  try {
    if (!ctx) {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.gain.value = sound.volume ** 2
      master.connect(ctx.destination)
      for (const k of Object.keys(files) as Clip[])
        load(files[k][0]).then(b => ctx!.decodeAudioData(b)).then(b => { clips[k] = b }).catch(e => console.warn('[звук]', k, e))
    }
    void ctx.resume()
  } catch { /* без звуку теж можна грати */ }
}

/**
 * Змінює висоту, не чіпаючи тривалості: короткі шматочки читаються з іншою швидкістю
 * й накладаються внапуск. Так падіння триває однаково за будь-якого тону.
 */
export function shiftPitch(src: Float32Array, k: number, rate: number): Float32Array {
  const size = Math.round(rate * 0.07)
  const hop = size >> 1
  const out = new Float32Array(src.length)
  for (let at = -hop; at < src.length; at += hop) {
    for (let i = 0; i < size; i++) {
      const o = at + i
      if (o < 0 || o >= out.length) continue
      const p = at + hop + (i - hop) * k // центр шматочка лишається на місці
      const j = Math.floor(p)
      if (j < 0 || j + 1 >= src.length) continue
      const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size)
      out[o] += (src[j] + (src[j + 1] - src[j]) * (p - j)) * w
    }
  }
  return out
}
function pitched(b: AudioBuffer, k: number) {
  if (Math.abs(k - 1) < 0.02) return b
  const n = ctx!.createBuffer(b.numberOfChannels, b.length, b.sampleRate)
  for (let c = 0; c < b.numberOfChannels; c++) n.copyToChannel(shiftPitch(b.getChannelData(c), k, b.sampleRate) as Float32Array<ArrayBuffer>, c)
  return n
}

function start(buffer: AudioBuffer, at: Place, vol: number, loop = false): Voice {
  const src = ctx!.createBufferSource()
  const g = ctx!.createGain()
  const p = ctx!.createStereoPanner()
  src.buffer = buffer
  src.loop = loop
  g.gain.value = vol * at.near
  p.pan.value = at.pan
  src.connect(g).connect(p).connect(master!)
  src.start()
  return {
    move(a) {
      g.gain.setTargetAtTime(vol * a.near, ctx!.currentTime, 0.08)
      p.pan.setTargetAtTime(a.pan, ctx!.currentTime, 0.08)
    },
    stop() {
      g.gain.setTargetAtTime(0, ctx!.currentTime, 0.05)
      src.stop(ctx!.currentTime + 0.3)
    },
  }
}
export function play(name: Clip, at: Place, loop = false): Voice {
  const b = clips[name]
  if (!ctx || !b) return silent
  return start(pitched(b, newPitch()), at, files[name][1], loop)
}
/** Довжини на випадок, якщо запис іще не завантажився. */
const LENGTH = {fall: 2.43, rare: 1.88}
export const fallTime = (rare: boolean) => clips[rare ? 'rare' : 'fall']?.duration ?? LENGTH[rare ? 'rare' : 'fall']

/** Горіння: глухий гул і потріскування, по колу. */
let fire: AudioBuffer | null = null
export function burning(at: Place): Voice {
  if (!ctx) return silent
  if (!fire) {
    const r = ctx.sampleRate
    fire = ctx.createBuffer(1, r * 3, r)
    const d = fire.getChannelData(0)
    let low = 0
    let mid = 0
    for (let i = 0; i < d.length; i++) {
      const n = Math.random() * 2 - 1
      low += (n - low) * 0.02
      mid += (n - mid) * 0.12
      d[i] = low * 2.2 * (0.8 + 0.2 * Math.sin((i / d.length) * Math.PI * 14)) + mid * 0.18
    }
    for (let k = 0; k < 75; k++) {
      const s = Math.floor(Math.random() * (d.length - 1500))
      const len = 100 + Math.random() * 1200
      const v = 0.15 + Math.random() ** 3 * 0.7
      for (let i = 0; i < len; i++) d[s + i] += (Math.random() * 2 - 1) * v * Math.exp((-6 * i) / len)
    }
    // Плавний стик, щоб повтор не клацав
    const f = Math.floor(r * 0.05)
    for (let i = 0; i < f; i++) d[d.length - f + i] = d[d.length - f + i] * (1 - i / f) + d[i] * (i / f)
  }
  return start(pitched(fire, newPitch()), at, 0.8, true)
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.15, to = freq, delay = 0) {
  if (!ctx) return
  const t = ctx.currentTime + delay
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(Math.max(5, to), t + dur)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(master!)
  o.start(t)
  o.stop(t + dur)
}
function hiss(dur: number, freq: number, to: number, vol = 0.3, delay = 0) {
  if (!ctx) return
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
  s.connect(f).connect(g).connect(master!)
  s.start(t)
}

/** Порив вітру: наростає, виє й стихає. */
export function windGust() {
  if (!ctx) return
  const k = newPitch()
  const t = ctx.currentTime
  const len = 4.2
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const s = ctx.createBufferSource()
  s.buffer = b
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.001, t)
  g.gain.linearRampToValueAtTime(0.2, t + 1)
  g.gain.linearRampToValueAtTime(0.75, t + 1.4)
  g.gain.setValueAtTime(0.75, t + 3.3)
  g.gain.linearRampToValueAtTime(0.001, t + len)
  g.connect(master!)
  for (const [f, q, v] of [[320, 1.2, 0.6], [720, 7, 0.9]]) {
    const p = ctx.createBiquadFilter()
    p.type = 'bandpass'
    p.Q.value = q
    p.frequency.setValueAtTime(f * 0.7 * k, t)
    p.frequency.linearRampToValueAtTime(f * 1.25 * k, t + 1.6)
    p.frequency.linearRampToValueAtTime(f * 1.05 * k, t + 2.6)
    p.frequency.linearRampToValueAtTime(f * 0.6 * k, t + len)
    const m = ctx.createGain()
    m.gain.value = v
    s.connect(p).connect(m).connect(g)
  }
  s.start(t)
}

/** k — множник частоти, один на весь звук, щоб мелодія не розсипалась. */
const synth = {
  clink: (k: number) => { tone((1900 + Math.random() * 500) * k, 0.16, 'triangle', 0.12); tone(3100 * k, 0.1, 'sine', 0.05) },
  swing: (k: number) => hiss(0.14, 700 * k, 1900 * k, 0.16),
  toss: (k: number) => hiss(0.22, 500 * k, 1500 * k, 0.2),
  press: (k: number) => tone(220 * k, 0.18, 'square', 0.09, 120 * k),
  round: (k: number) => [523, 659, 784].forEach((f, i) => tone(f * k, 0.3, 'triangle', 0.14, f * k, i * 0.11)),
  drum: (k: number) => tone(95 * k, 0.22, 'sine', 0.4, 48 * k),
  chop: (k: number) => { hiss(0.12, 3200 * k, 700 * k, 0.6); tone(150 * k, 0.16, 'square', 0.12, 55 * k) },
  whoosh: (k: number) => hiss(0.8, 300 * k, 1700 * k, 0.45),
  win: (k: number) => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f * k, 0.45, 'triangle', 0.15, f * k, i * 0.09)),
  lose: (k: number) => [392, 330, 262].forEach((f, i) => tone(f * k, 0.4, 'sawtooth', 0.06, f * k * 0.94, i * 0.2)),
  tick: (k: number) => tone(880 * k, 0.06, 'square', 0.05),
  slip: (k: number) => tone(420 * k, 0.32, 'sine', 0.2, 1500 * k),
  snow: (k: number) => { hiss(0.16, 2600 * k, 900 * k, 0.4); tone(170 * k, 0.1, 'sine', 0.2, 70 * k) },
  splat: (k: number) => { hiss(0.2, 1100 * k, 300 * k, 0.5); tone(240 * k, 0.14, 'sine', 0.25, 80 * k) },
  shield: (k: number) => { tone(300 * k, 0.25, 'sawtooth', 0.08, 900 * k); hiss(0.2, 900 * k, 2600 * k, 0.25) },
}
export const sfx = Object.fromEntries(Object.entries(synth).map(([n, f]) => [n, () => f(newPitch())])) as Record<keyof typeof synth, () => void>
