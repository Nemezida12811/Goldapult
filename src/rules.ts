import {shuffled, shuffleOptions, type Question} from './questions'

export type Phase = 'lobby' | 'question' | 'cut' | 'result' | 'end'

export interface Player {
  id: string
  name: string
  color: number
  gold: number // лежить у сховищі
  carry: number // у руках
  bets: number[] // на чотирьох катапультах
  ready: boolean
  lost: number // втрачено в останньому раунді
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
  players: Player[]
}

export interface Settings {
  rounds: number
  seconds: number
  button: 'all' | 'any'
}

export type Action = {t: 'take'} | {t: 'put'; c: number} | {t: 'back'; c: number} | {t: 'press'}

export const START_GOLD = 20
export const CARRY_MAX = 5
export const MAX_PLAYERS = 8
export const CUT_FIRST = 2200 // пауза перед першим розрізом
export const CUT_STEP = 1700
export const CUT_TOTAL = CUT_FIRST + CUT_STEP * 2 + 2800
export const RESULT_TIME = 6000

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
export const totalGold = (p: Player) => p.gold + p.carry + sum(p.bets)

/** Уся логіка гри. Працює лише в браузері хоста. */
export class Game {
  phase: Phase = 'lobby'
  players = new Map<string, Player>()
  settings: Settings = {rounds: 8, seconds: 45, button: 'all'}
  private deck: Question[] = []
  private current: Question | null = null
  private round = 0
  private rounds = 0
  private order: number[] = []
  private endsAt = 0
  dirty = true

  constructor(private now: () => number = () => performance.now()) {}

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
    // Хто зайшов посеред гри, дивиться як глядач до наступної партії
    this.players.set(id, {id, name: cleanName(name), color, gold: 0, carry: 0, bets: [0, 0, 0, 0], ready: false, lost: 0})
    this.dirty = true
    return true
  }

  leave(id: string) {
    if (!this.players.delete(id)) return
    this.dirty = true
    if (this.phase === 'question') this.checkReady()
  }

  start(questions: Question[], settings: Settings) {
    this.settings = settings
    this.deck = shuffled(questions).map(q => shuffleOptions(q))
    this.rounds = Math.min(settings.rounds, this.deck.length)
    if (!this.rounds) return
    this.round = 0
    for (const p of this.players.values()) Object.assign(p, {gold: START_GOLD, carry: 0, bets: [0, 0, 0, 0], ready: false, lost: 0})
    this.nextRound()
  }

  toLobby() {
    this.phase = 'lobby'
    this.current = null
    for (const p of this.players.values()) Object.assign(p, {gold: 0, carry: 0, bets: [0, 0, 0, 0], ready: false, lost: 0})
    this.dirty = true
  }

  action(id: string, a: Action) {
    const p = this.players.get(id)
    if (!p || this.phase !== 'question' || !a || totalGold(p) === 0) return
    if (a.t === 'press') {
      p.ready = !p.ready
      this.dirty = true
      if (p.ready && this.settings.button === 'any') this.startCut()
      else this.checkReady()
      return
    }
    if (a.t === 'take') {
      if (p.gold < 1 || p.carry >= CARRY_MAX) return
      p.gold--
      p.carry++
    } else if (a.t === 'put') {
      if (!validCatapult(a.c) || p.carry < 1) return
      p.carry--
      p.bets[a.c]++
    } else if (a.t === 'back') {
      if (!validCatapult(a.c) || p.bets[a.c] < 1 || p.carry >= CARRY_MAX) return
      p.bets[a.c]--
      p.carry++
    } else return
    p.ready = false // передумав — кнопку треба натиснути знову
    this.dirty = true
  }

  tick() {
    if (this.phase === 'lobby' || this.phase === 'end' || this.now() < this.endsAt) return
    if (this.phase === 'question') this.startCut()
    else if (this.phase === 'cut') this.settle()
    else this.afterResult()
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
      players: [...this.players.values()].map(p => ({...p, bets: [...p.bets]})),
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
    const active = [...this.players.values()].filter(p => totalGold(p) > 0)
    if (!active.length || active.every(p => p.ready)) this.startCut()
  }

  private startCut() {
    this.order = shuffled([0, 1, 2, 3].filter(i => i !== this.current!.correct))
    for (const p of this.players.values()) {
      // Усе, що не лежить на катапультах, згорає
      p.lost = p.gold + p.carry
      p.gold = p.carry = 0
      p.ready = false
    }
    this.phase = 'cut'
    this.endsAt = this.now() + CUT_TOTAL
    this.dirty = true
  }

  private settle() {
    const c = this.current!.correct
    for (const p of this.players.values()) {
      p.lost += sum(p.bets) - p.bets[c]
      p.bets = p.bets.map((n, i) => (i === c ? n : 0))
    }
    this.phase = 'result'
    this.endsAt = this.now() + RESULT_TIME
    this.dirty = true
  }

  private afterResult() {
    for (const p of this.players.values()) {
      p.gold = sum(p.bets)
      p.bets = [0, 0, 0, 0]
      p.lost = 0
    }
    const alive = [...this.players.values()].some(p => p.gold > 0)
    if (!alive || this.round >= this.rounds) {
      this.phase = 'end'
      this.dirty = true
    } else this.nextRound()
  }
}

const validCatapult = (c: unknown) => Number.isInteger(c) && (c as number) >= 0 && (c as number) < 4
export const cleanName = (n: unknown) => String(n ?? '').trim().slice(0, 14) || 'Гравець'
