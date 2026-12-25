import type {P3} from './layout'
import {shuffled, shuffleOptions, type Question} from './questions'

export type Phase = 'lobby' | 'question' | 'cut' | 'result' | 'end'

export interface Player {
  id: string
  name: string
  color: number
  carry: number // злитків у руках
  ready: boolean
}

/** Стан, який хост розсилає всім. Правильна відповідь з'являється лише у фазі cut. */
export interface GameState {
  phase: Phase
  round: number
  rounds: number
  question: string
  options: string[]
  correct: number | null
  order: number[] // у якій послідовності ріжуться мотузки
  left: number // мс до кінця фази
  start: number // скільки злитків було на старті
  gold: number // скільки лишилося в команди
  counts: number[] // скільки лежить на кожній катапульті
  players: Player[]
}

export interface Settings {
  rounds: number
  seconds: number
  gold: number
  button: 'all' | 'any'
}

export type Action =
  | {t: 'grab'; id: number}
  | {t: 'throw'; p: P3; d: P3; k: number}
  | {t: 'kick'; d: P3}
  | {t: 'press'}

/** Удар ногою, про який дізнаються всі: хто, кого зачепив, куди. */
export interface Kick {
  by: string
  hit: string | null
  gold: boolean
  x: number
  z: number
  times: number // котре це падіння гравця hit за останні 30 секунд
  rage: boolean // hit розлютився: горить і не боїться пінків
  strong: boolean // удар розлюченого, уп'ятеро сильніший
  immune: string | null // хто встояв, бо горить
}

/** Те, що правилам треба від фізики. */
export interface Gold {
  total(): number
  counts(): number[]
  carried(id: string): number
  reset(n: number): void
  restack(): void
  burnExcept(only?: number): void
  fling(i: number): void
  grab(id: string, ingot: number): boolean
  throw(id: string, from: P3, dir: P3, k: number): boolean
  kick(id: string, dir: P3, withGold: boolean): {hit: string | null; gold: boolean}
  dropCarried(id: string, dir: P3): number
  loseCarried(id: string): number
  removePlayer(id: string): void
}

export const MAX_PLAYERS = 8
export const CUT_LOCK = 1100 // кинуті в останню мить злитки ще встигають упасти на лопату
export const CUT_FIRST = 2200 // пауза перед першим розрізом
export const CUT_STEP = 1700
export const CUT_SNAP = 480 // замах сокири
export const CUT_TOTAL = CUT_FIRST + CUT_STEP * 2 + 2800
export const RESULT_TIME = 6000
export const KICK_PAUSE = 550
export const DOWNS_WINDOW = 30_000
export const DOWNS_TO_RAGE = 6
export const RAGE_TIME = 10_000 // відлік від моменту, коли підвівся
export const STAND_UP = 2500 // скільки лежить після удару
const SAFE_AFTER_HIT = 3500 // встигнути підвестися й відійти, щоб гравця не можна було буцати без упину

/** Хід гри. Працює лише в браузері хоста, золото спільне для всіх. */
export class Game {
  phase: Phase = 'lobby'
  players = new Map<string, Player>()
  settings: Settings = {rounds: 8, seconds: 60, gold: 30, button: 'all'}
  private deck: Question[] = []
  private current: Question | null = null
  private round = 0
  private rounds = 0
  private order: number[] = []
  private endsAt = 0
  private startGold = 0
  private locked = false
  private flung = 0
  private seen = ''
  private kickAt = new Map<string, number>()
  private safeUntil = new Map<string, number>()
  private downs = new Map<string, number[]>()
  private rageUntil = new Map<string, number>()
  private charged = new Set<string>()
  onKick?: (k: Kick) => void
  dirty = true

  constructor(private gold: Gold, private now: () => number = () => performance.now()) {}

  join(id: string, name: string): boolean {
    const old = this.players.get(id)
    if (old) {
      old.name = cleanName(name)
      this.dirty = true
      return true
    }
    if (this.players.size >= MAX_PLAYERS) return false
    const used = new Set([...this.players.values()].map(p => p.color))
    let color = 0
    while (used.has(color)) color++
    this.players.set(id, {id, name: cleanName(name), color, carry: 0, ready: false})
    this.dirty = true
    return true
  }

  leave(id: string) {
    this.gold.removePlayer(id)
    for (const m of [this.downs, this.rageUntil, this.charged, this.safeUntil, this.kickAt]) m.delete(id)
    if (!this.players.delete(id)) return
    this.dirty = true
    if (this.phase === 'question') this.checkReady()
  }
  /** Гравець звалився з платформи. */
  fell(id: string) {
    if (this.gold.loseCarried(id)) this.dirty = true
  }

  start(questions: Question[], settings: Settings) {
    this.settings = settings
    this.deck = shuffled(questions).map(q => shuffleOptions(q))
    this.rounds = Math.min(settings.rounds, this.deck.length)
    if (!this.rounds) return
    this.round = 0
    this.startGold = settings.gold
    this.gold.reset(settings.gold)
    this.nextRound()
  }

  toLobby() {
    this.phase = 'lobby'
    this.current = null
    this.gold.reset(0)
    for (const p of this.players.values()) p.ready = false
    this.dirty = true
  }

  action(id: string, a: Action) {
    const p = this.players.get(id)
    if (!p || !a) return
    if (a.t === 'kick') return this.kick(id, a.d) // бешкетувати можна й у лобі
    if (this.phase !== 'question') return
    if (a.t === 'press') {
      p.ready = !p.ready
      this.dirty = true
      if (p.ready && this.settings.button === 'any') this.startCut()
      else this.checkReady()
      return
    }
    const done = a.t === 'grab' ? this.gold.grab(id, a.id) : a.t === 'throw' && a.p && a.d ? this.gold.throw(id, a.p, a.d, a.k) : false
    if (!done) return
    p.ready = false // передумав — кнопку треба натиснути знову
    this.dirty = true
  }

  private kick(id: string, d: P3) {
    const now = this.now()
    const len = Math.hypot(d?.x, d?.z)
    if (!(len > 0.01) || !Number.isFinite(len) || now - (this.kickAt.get(id) ?? -Infinity) < KICK_PAUSE * 0.8) return
    this.kickAt.set(id, now)
    const dir = {x: d.x / len, y: 0, z: d.z / len}
    const r = this.gold.kick(id, dir, this.phase === 'question')
    let {hit} = r
    const immune = hit && now < (this.rageUntil.get(hit) ?? 0) ? hit : null
    if (hit && (immune || now < (this.safeUntil.get(hit) ?? 0))) hit = null
    let times = 0
    let rage = false
    const strong = !!hit && this.charged.delete(id)
    if (hit) {
      this.safeUntil.set(hit, now + SAFE_AFTER_HIT)
      const recent = [...(this.downs.get(hit) ?? []).filter(t => now - t < DOWNS_WINDOW), now]
      times = recent.length
      rage = times >= DOWNS_TO_RAGE
      this.downs.set(hit, rage ? [] : recent)
      if (rage) {
        this.rageUntil.set(hit, now + STAND_UP + RAGE_TIME)
        this.charged.add(hit)
      }
      if (this.gold.dropCarried(hit, dir)) this.dirty = true
    }
    this.onKick?.({by: id, hit, gold: r.gold, x: dir.x, z: dir.z, times, rage, strong, immune})
  }

  tick() {
    // Злитки рухаються самі, тож стан оновлюємо, коли змінився рахунок
    const seen = `${this.gold.total()}|${this.gold.counts()}`
    if (seen !== this.seen) {
      this.seen = seen
      this.dirty = true
    }
    if (this.phase === 'lobby' || this.phase === 'end') return
    const left = this.endsAt - this.now()
    if (this.phase === 'question') {
      if (this.gold.total() === 0) this.finish()
      else if (left <= 0) this.startCut()
    } else if (this.phase === 'cut') {
      const t = CUT_TOTAL - left
      if (!this.locked && t >= CUT_LOCK) {
        this.locked = true
        this.gold.burnExcept()
        this.dirty = true
      }
      while (this.flung < 3 && t >= CUT_FIRST + CUT_STEP * this.flung + CUT_SNAP) this.gold.fling(this.order[this.flung++])
      if (left <= 0) {
        this.gold.burnExcept(this.current!.correct)
        this.phase = 'result'
        this.endsAt = this.now() + RESULT_TIME
        this.dirty = true
      }
    } else if (left <= 0) {
      if (this.gold.total() === 0 || this.round >= this.rounds) this.finish()
      else {
        this.gold.restack()
        this.nextRound()
      }
    }
  }

  snapshot(): GameState {
    const revealed = this.phase === 'cut' || this.phase === 'result'
    return {
      phase: this.phase,
      round: this.round,
      rounds: this.rounds,
      question: this.current?.q ?? '',
      options: this.current?.options ?? [],
      correct: revealed && this.current ? this.current.correct : null,
      order: revealed ? this.order : [],
      left: Math.max(0, Math.round(this.endsAt - this.now())),
      start: this.startGold,
      gold: this.gold.total(),
      counts: this.gold.counts(),
      players: [...this.players.values()].map(p => ({...p, carry: this.gold.carried(p.id)})),
    }
  }

  private nextRound() {
    this.current = this.deck[this.round]
    this.round++
    this.phase = 'question'
    this.endsAt = this.now() + this.settings.seconds * 1000
    this.dirty = true
  }
  private checkReady() {
    const all = [...this.players.values()]
    if (all.length && all.every(p => p.ready)) this.startCut()
  }
  private startCut() {
    this.order = shuffled([0, 1, 2, 3].filter(i => i !== this.current!.correct))
    for (const p of this.players.values()) p.ready = false
    this.locked = false
    this.flung = 0
    this.phase = 'cut'
    this.endsAt = this.now() + CUT_TOTAL
    this.dirty = true
  }
  private finish() {
    this.phase = 'end'
    this.dirty = true
  }
}

export const cleanName = (n: unknown) => String(n ?? '').trim().slice(0, 14) || 'Гравець'
