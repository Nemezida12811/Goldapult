import {PALMS, PEEL_FLIGHT, WIND_EVERY, freeFloor, type P3} from './layout'
import {CATS, type CatId} from './quiz'
import {aboutQuestions, shuffled, shuffleOptions, type AboutQuestion, type Question, type Ref} from './questions'

/** classic: івенти й питання про гравців; ranked: «Ймовірність», варіанти за місцями; traitor: ті самі питання й таємні зрадники. */
export type Mode = 'classic' | 'ranked' | 'traitor'
export type EventKind = 'crush' | 'monkeys' | 'winter' | 'gulls' | 'wind'
export const EVENTS: EventKind[] = ['crush', 'monkeys', 'winter', 'gulls', 'wind']
/** about — гравець потай відповідає на питання про себе. */
/** pick — черговий гравець вибирає категорію. vote — кого виключити, verdict — чим скінчилося голосування. */
export type Phase = 'lobby' | 'pick' | 'about' | 'question' | 'cut' | 'result' | 'vote' | 'verdict' | 'end'
export type Side = 'crew' | 'traitors'

export interface Player {
  id: string
  name: string
  color: number
  carry: number // злитків у руках
  ready: boolean
  bot: boolean
  out: boolean // виключений голосуванням або зайшов посеред гри зі зрадником: лише дивиться
}

/** Підсумок голосування. */
export interface Verdict {
  id: string | null // кого виключили
  name: string
  traitor: boolean
  tally: Record<string, number>
  skip: number // скільки утрималося
}

/** Те, що знає лише один гравець. Хост шле це йому особисто, а не в спільному стані. */
export interface Secret {
  traitor: boolean
  mates: string[] // імена інших зрадників
  round: number
  safe: [number, number] | null // правильна катапульта і та, що теж уціліє
}

/** Стан, який хост розсилає всім. Правильна відповідь з'являється лише у фазі cut. */
export interface GameState {
  phase: Phase
  round: number
  rounds: number
  question: string
  ref: Ref | null // щоб кожен побачив питання своєю мовою
  options: string[]
  correct: number | null
  order: number[] // у якій послідовності ріжуться мотузки
  left: number // мс до кінця фази
  start: number // скільки злитків було на старті
  gold: number // скільки лишилося в команди
  counts: number[] // скільки лежить на кожній катапульті
  players: Player[]
  mode: Mode
  second: number | null // друге місце: катапульта не спрацьовує
  bonus: number // скільки злитків додалося за найправильніший варіант
  event: EventKind | null
  crush: Record<string, string> // хто до кого відчуває симпатію
  peels: number[] // шкурки на підлозі: id, x, z, …
  about: {id: string; q: string; options: string[]; ref: Ref} | null
  author: string | null // про кого питання: спостерігає згори
  pick: {id: string; cats: CatId[]} | null // чия черга й три категорії, четвертий варіант випадковий
  cat: CatId | null
  level: number | null // складність 1..3, нема у власних питань
  tester: boolean
  paused: boolean
  voted: string[] // хто вже проголосував, без того, за кого
  verdict: Verdict | null
  traitorCount: number
  winner: Side | null
  exposed: {id: string; name: string}[] // зрадники, відомі всім лише наприкінці
}

export interface Settings {
  mode: Mode
  tester: boolean
  rounds: number
  seconds: number
  gold: number
  button: 'all' | 'any'
  eventEvery: number // івент кожен N-й раунд, 0 — ніколи
  aboutEvery: number // питання про гравця кожен N-й раунд, 0 — ніколи
}

export type Action =
  | {t: 'grab'; id: number}
  | {t: 'throw'; p: P3; d: P3; k: number}
  | {t: 'kick'; d: P3}
  | {t: 'press'}
  | {t: 'answer'; i: number}
  | {t: 'pick'; i: number}
  | {t: 'vote'; id: string | null} // null — утриматися
  | {t: 'slip'; id: number; x: number; z: number}

/** Разові події івентів, щоб усі показали їх водночас. */
export type Fx =
  | {t: 'peel'; id: number; m: number; x: number; z: number}
  | {t: 'poop'; g: number; id: string}
  | {t: 'wind'; a: number} // куди дме: (sin a, cos a)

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
  slip: boolean // ніхто не бив, сам послизнувся
}

/** Те, що правилам треба від фізики. */
export interface Gold {
  total(): number
  counts(): number[]
  carried(id: string): number
  reset(n: number): void
  restack(): void
  burnExcept(keep?: number[]): void
  addGold(plate: number, n: number, lay?: boolean): void
  arena(event: EventKind | null): void
  where(id: string): P3 | undefined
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
export const REVEAL = CUT_FIRST + CUT_STEP * 2 + 1100 // коли світиться правильна катапульта
export const RESULT_TIME = 6000
export const ABOUT_TIME = 25_000
export const PICK_TIME = 15_000
export const VOTE_TIME = 10_000
export const VERDICT_TIME = 5000
export const TRAITOR_MIN = 3 // менше гравців — зрадник одразу очевидний
/** Чверть гравців, щонайменше один. */
export const traitorsFor = (players: number) => Math.max(1, Math.floor(players / 4))
/** Складність за раундом: перша третина гри легка, друга середня, третя складна. */
export const levelOf = (round: number, rounds: number) => Math.min(3, 1 + Math.floor((3 * (round - 1)) / Math.max(1, rounds)))
/** Чи припадає на цей раунд те, що буває кожен every-й раз. */
export const isTurn = (round: number, every: number) => every > 0 && round % every === 0
export const POOP_EVERY = 5000
const PEEL_EVERY = 1700
const MAX_PEELS = 16
const MAX_GOLD = 160
export const KICK_PAUSE = 550
export const DOWNS_WINDOW = 30_000
export const DOWNS_TO_RAGE = 6
export const RAGE_TIME = 10_000 // відлік від моменту, коли підвівся
export const STAND_UP = 2500 // скільки лежить після удару
const SAFE_AFTER_HIT = 3500 // встигнути підвестися й відійти, щоб гравця не можна було буцати без упину

export type TestNote = 'tStart' | 'tCrush' | 'tAbout' | 'tWait' | 'tNothing' | 'tFull' | 'tMode'

/** Хід гри. Працює лише в браузері хоста, золото спільне для всіх. */
export class Game {
  phase: Phase = 'lobby'
  players = new Map<string, Player>()
  settings: Settings = {mode: 'classic', tester: false, rounds: 12, seconds: 90, gold: 20, button: 'all', eventEvery: 3, aboutEvery: 4}
  private source: Question[] = []
  private used = new Set<Question>() // не повторюємо, поки є нові
  private pick: {id: string; cats: CatId[]; at: number} | null = null
  private lastPicker = ''
  private aboutDeck: AboutQuestion[] = []
  private about: {id: string; item: AboutQuestion; at: number} | null = null
  private author: string | null = null
  private lastAuthor = ''
  event: EventKind | null = null
  private eventBag: EventKind[] = []
  private crush: Record<string, string> = {}
  private peels = new Map<number, {x: number; z: number; at: number}>()
  private nextPeel = 1
  private eventAt = 0 // коли наступна дія мавп або чайок
  private traitors = new Map<string, string>() // id та ім'я, бо зрадник може вийти
  private votes = new Map<string, string>() // хто за кого, '' — утримався
  private verdict: Verdict | null = null
  private winner: Side | null = null
  private bonus = 0
  private bonusGiven = false
  private pure = false // золото лежало лише на найправильнішій катапульті
  private saved = 0
  private pausedLeft: number | null = null
  onFx?: (f: Fx) => void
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

  join(id: string, name: string, bot = false): boolean {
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
    this.players.set(id, {id, name: cleanName(name), color, carry: 0, ready: false, bot, out: this.hunting && !bot})
    if (this.event === 'crush') this.pairUp()
    this.dirty = true
    return true
  }

  leave(id: string) {
    this.gold.removePlayer(id)
    for (const m of [this.downs, this.rageUntil, this.charged, this.safeUntil, this.kickAt]) m.delete(id)
    if (!this.players.delete(id)) return
    this.dirty = true
    this.votes.delete(id)
    for (const [who, whom] of this.votes) if (whom === id) this.votes.delete(who)
    if (this.hunting && this.settle()) return
    if (this.about?.id === id) this.skipAbout()
    if (this.pick?.id === id) this.choose(3)
    if (this.author === id) this.author = null
    if (this.event === 'crush') this.pairUp()
    if (this.phase === 'question') this.checkReady()
  }
  /** Гравець звалився з платформи. */
  fell(id: string) {
    if (this.gold.loseCarried(id)) this.dirty = true
  }

  start(questions: Question[], settings: Settings) {
    this.settings = settings
    this.source = questions
    this.rounds = Math.min(settings.rounds, questions.length)
    if (!this.rounds || (settings.mode === 'traitor' && this.players.size < TRAITOR_MIN)) return
    this.resetHunt()
    if (settings.mode === 'traitor') for (const id of shuffled([...this.players.keys()]).slice(0, traitorsFor(this.players.size))) this.traitors.set(id, this.players.get(id)!.name)
    this.round = 0
    this.startGold = settings.gold
    this.eventBag = []
    this.lastAuthor = this.lastPicker = ''
    this.pausedLeft = null
    this.gold.reset(settings.gold)
    this.nextRound()
  }

  toLobby() {
    this.phase = 'lobby'
    this.resetHunt()
    this.current = null
    this.author = this.about = this.pick = null
    this.setEvent(null)
    this.gold.reset(0)
    for (const p of this.players.values()) p.ready = false
    this.dirty = true
  }

  action(id: string, a: Action) {
    const p = this.players.get(id)
    if (!p || !a || p.out) return
    if (a.t === 'vote') return this.vote(id, a.id)
    if (a.t === 'answer') return this.answer(id, a.i)
    if (a.t === 'pick') {
      if (this.pick?.id === id && Number.isInteger(a.i) && a.i >= 0 && a.i < 4) this.choose(a.i)
      return
    }
    if (id === this.author) return // автор питання лише дивиться
    if (a.t === 'slip') return this.slip(id, a)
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
    const strong = !!hit && this.charged.delete(id)
    const {times, rage} = hit ? this.knock(hit, dir) : {times: 0, rage: false}
    this.onKick?.({by: id, hit, gold: r.gold, x: dir.x, z: dir.z, times, rage, strong, immune, slip: false})
  }
  /** Гравець падає на підлогу: губить золото, а падіння йде в лік до рейджу. */
  private knock(hit: string, dir: P3) {
    const now = this.now()
    this.safeUntil.set(hit, now + SAFE_AFTER_HIT)
    const burning = now < (this.rageUntil.get(hit) ?? 0)
    const recent = burning ? [] : [...(this.downs.get(hit) ?? []).filter(t => now - t < DOWNS_WINDOW), now]
    const times = recent.length
    const rage = times >= DOWNS_TO_RAGE
    this.downs.set(hit, rage ? [] : recent)
    if (rage) {
      this.rageUntil.set(hit, now + STAND_UP + RAGE_TIME)
      this.charged.add(hit)
    }
    if (this.gold.dropCarried(hit, dir)) this.dirty = true
    return {times, rage}
  }
  private slip(id: string, a: {id: number; x: number; z: number}) {
    const now = this.now()
    const peel = this.peels.get(a.id)
    if (!peel || now < peel.at - 250 || now < (this.safeUntil.get(id) ?? 0)) return
    const len = Math.hypot(a.x, a.z)
    const dir = len > 0.01 && Number.isFinite(len) ? {x: a.x / len, y: 0, z: a.z / len} : {x: 0, y: 0, z: 1}
    this.peels.delete(a.id)
    this.dirty = true
    this.onKick?.({by: '', hit: id, gold: false, x: dir.x, z: dir.z, ...this.knock(id, dir), strong: false, immune: null, slip: true})
  }

  // ---------- Зрадник ----------

  /** Чи триває гра зі зрадником. */
  private get hunting() { return this.settings.mode === 'traitor' && this.phase !== 'lobby' && this.phase !== 'end' }
  private resetHunt() {
    this.traitors.clear()
    this.votes.clear()
    this.verdict = this.winner = null
    for (const p of this.players.values()) p.out = false
  }
  /** Що таємно знає гравець. */
  secret(id: string): Secret | null {
    const p = this.players.get(id)
    if (!this.hunting || !p || p.out) return null
    const traitor = this.traitors.has(id)
    const q = this.phase === 'question' ? this.current : null
    return {
      traitor,
      mates: traitor ? [...this.traitors].filter(([o]) => o !== id && this.players.get(o)?.out === false).map(([, name]) => name) : [],
      round: this.round,
      safe: traitor && q?.second !== undefined ? [q.correct, q.second] : null,
    }
  }
  /** Одна зі сторін вибула повністю — гру закінчено. */
  private settle(): boolean {
    const left = this.active()
    const bad = left.filter(p => this.traitors.has(p.id)).length
    if (bad && bad < left.length) return false
    this.finish(bad ? 'traitors' : 'crew')
    return true
  }
  private startVote() {
    this.votes.clear()
    this.verdict = null
    this.phase = 'vote'
    this.endsAt = this.now() + VOTE_TIME
    this.dirty = true
  }
  /** До кінця голосування вибір можна змінити. */
  private vote(id: string, whom: unknown) {
    if (this.phase !== 'vote' || (whom !== null && (whom === id || this.players.get(whom as string)?.out !== false))) return
    this.votes.set(id, whom === null ? '' : (whom as string))
    this.dirty = true
  }
  /** Виключають того, хто набрав більше голосів за всіх інших і за тих, хто утримався. Нічия нікого не виключає. */
  private endVote() {
    const tally: Record<string, number> = {}
    for (const whom of this.votes.values()) if (whom) tally[whom] = (tally[whom] ?? 0) + 1
    // Хто не проголосував, той утримався
    const skip = this.active().length - Object.values(tally).reduce((a, b) => a + b, 0)
    const [first, next] = Object.entries(tally).sort((a, b) => b[1] - a[1])
    const p = first && first[1] > skip && first[1] > (next?.[1] ?? 0) ? this.players.get(first[0]) : undefined
    if (p) p.out = true
    this.verdict = {id: p?.id ?? null, name: p?.name ?? '', traitor: !!p && this.traitors.has(p.id), tally, skip}
    this.phase = 'verdict'
    this.endsAt = this.now() + VERDICT_TIME
    this.dirty = true
  }

  // ---------- Питання про гравця ----------

  private startAbout() {
    const all = [...this.players.keys()]
    const others = all.filter(id => id !== this.lastAuthor)
    const id = shuffled(others.length ? others : all)[0]
    if (!this.aboutDeck.length) this.aboutDeck = shuffled(aboutQuestions)
    const item = this.aboutDeck.pop()!
    this.lastAuthor = id
    this.author = this.current = this.pick = null
    this.about = {id, item: {...item, options: shuffled(item.options)}, at: this.now()}
    this.phase = 'about'
    this.endsAt = this.now() + ABOUT_TIME
    this.dirty = true
  }
  private answer(id: string, i: number) {
    const a = this.about
    if (this.phase !== 'about' || a?.id !== id || !Number.isInteger(i) || i < 0 || i > 3) return
    const name = this.players.get(id)!.name
    this.current = {q: a.item.other.replace('{name}', () => name), options: a.item.options, correct: i, ref: {b: 'about', i: a.item.i, name}}
    this.author = id
    this.about = null
    if (this.event === 'crush') this.pairUp()
    this.ask()
  }
  /** Гравець не відповів або вийшов: граємо звичайне питання. */
  private skipAbout() {
    this.about = null
    this.current = this.draw()
    this.ask()
  }

  // ---------- Івенти ----------

  private active() { return [...this.players.values()].filter(p => p.id !== this.author && !p.out) }

  private pickEvent(): EventKind {
    if (!this.eventBag.length) this.eventBag = shuffled(EVENTS)
    // Симпатія має сенс щонайменше для двох
    const i = this.eventBag.findIndex(e => e !== 'crush' || this.players.size - (isTurn(this.round, this.settings.aboutEvery) ? 1 : 0) >= 2)
    if (i < 0) { this.eventBag = []; return 'winter' }
    return this.eventBag.splice(i, 1)[0]
  }
  setEvent(e: EventKind | null) {
    this.event = e
    this.peels.clear()
    this.crush = {}
    this.eventAt = this.now() + 2500
    this.gold.arena(e)
    if (e === 'crush') this.pairUp()
    this.dirty = true
  }
  /** Коло симпатій: кожен закоханий рівно в одного, і в кожного закоханий рівно один. */
  private pairUp() {
    const ids = shuffled(this.active().map(p => p.id))
    this.crush = ids.length < 2 ? {} : Object.fromEntries(ids.map((id, i) => [id, ids[(i + 1) % ids.length]]))
    this.dirty = true
  }
  private runEvent() {
    const now = this.now()
    if (now < this.eventAt) return
    if (this.event === 'monkeys') {
      this.eventAt = now + PEEL_EVERY * (0.7 + Math.random() * 0.6)
      this.throwPeel()
    } else if (this.event === 'wind') {
      this.eventAt = now + WIND_EVERY
      this.onFx?.({t: 'wind', a: Math.round(Math.random() * Math.PI * 200) / 100})
    } else if (this.event === 'gulls') {
      this.eventAt = now + POOP_EVERY
      const who = shuffled(this.active())[0]
      if (who) this.onFx?.({t: 'poop', g: Math.floor(Math.random() * 2), id: who.id})
    }
  }
  private throwPeel() {
    const near = this.gold.where(shuffled(this.active())[0]?.id ?? '')
    for (let k = 0; k < 14; k++) {
      const aimed = near && Math.random() < 0.65
      const a = Math.random() * Math.PI * 2
      const d = aimed ? Math.random() * 3 : Math.sqrt(Math.random()) * 14
      const x = (aimed ? near.x : 0) + Math.cos(a) * d
      const z = (aimed ? near.z : 0) + Math.sin(a) * d
      if (!freeFloor(x, z)) continue
      const id = this.nextPeel++
      if (this.peels.size >= MAX_PEELS) this.peels.delete(this.peels.keys().next().value!)
      this.peels.set(id, {x, z, at: this.now() + PEEL_FLIGHT})
      this.dirty = true
      // Кидає найближча мавпа
      const m = PALMS.map((p, i) => ({i, d: Math.hypot(p.x - x, p.z - z)})).sort((p, q) => p.d - q.d)[Math.random() < 0.7 ? 0 : 1].i
      this.onFx?.({t: 'peel', id, m, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100})
      return
    }
  }

  // ---------- Режим тестера ----------

  /** Команди з панелі тестера. Повертає ключ пояснення, якщо виконати не можна. */
  test(cmd: string, me = ''): TestNote | null {
    const live = this.phase !== 'lobby' && this.phase !== 'end'
    if (!this.settings.tester || !live) return 'tStart'
    if (cmd === 'none' || EVENTS.includes(cmd as EventKind)) {
      if (cmd === 'crush' && this.active().length < 2) return 'tCrush'
      this.setEvent(cmd === 'none' ? null : (cmd as EventKind))
      this.eventAt = this.now() + 800
    } else if (cmd === 'role') {
      // Помінятися роллю: хост стає зрадником замість когось або навпаки
      if (this.settings.mode !== 'traitor' || !this.players.has(me)) return 'tMode'
      const other = shuffled(this.active().filter(p => p.id !== me && this.traitors.has(p.id) !== this.traitors.has(me)))[0]
      if (!other || this.players.get(me)!.out) return 'tNothing'
      const [from, to] = this.traitors.has(me) ? [me, other.id] : [other.id, me]
      this.traitors.delete(from)
      this.traitors.set(to, this.players.get(to)!.name)
      this.dirty = true
    } else if (cmd === 'about') {
      if (this.settings.mode === 'traitor') return 'tMode'
      if (this.players.size < 2) return 'tAbout'
      if (this.phase !== 'question') return 'tWait'
      this.gold.restack()
      this.startAbout()
    } else if (cmd === 'cut') {
      if (this.phase !== 'question') return 'tNothing'
      this.startCut()
    } else if (cmd === 'next') {
      if (this.gold.total() === 0) this.gold.reset(this.startGold)
      else this.gold.restack()
      this.rounds = Math.max(this.rounds, this.round + 1)
      this.nextRound()
    } else if (cmd === 'pause') {
      this.pausedLeft = this.pausedLeft === null ? Math.max(0, this.endsAt - this.now()) : null
      this.dirty = true
    }
    return null
  }

  tick() {
    // Злитки рухаються самі, тож стан оновлюємо, коли змінився рахунок
    const seen = `${this.gold.total()}|${this.gold.counts()}`
    if (seen !== this.seen) {
      this.seen = seen
      this.dirty = true
    }
    if (this.phase === 'lobby' || this.phase === 'end') return
    if (this.pausedLeft !== null) this.endsAt = this.now() + this.pausedLeft
    const left = this.endsAt - this.now()
    if (this.phase === 'pick') {
      const k = this.pick!
      if (this.players.get(k.id)?.bot ? this.now() - k.at > 2000 : left <= 0) this.choose(this.players.get(k.id)?.bot ? Math.floor(Math.random() * 4) : 3)
    } else if (this.phase === 'about') {
      const a = this.about!
      if (this.players.get(a.id)?.bot && this.now() - a.at > 2500) this.answer(a.id, Math.floor(Math.random() * 4))
      else if (left <= 0) this.skipAbout()
    } else if (this.phase === 'question') {
      this.runEvent()
      if (this.gold.total() === 0) this.finish()
      else if (left <= 0) this.startCut()
    } else if (this.phase === 'cut') {
      const t = CUT_TOTAL - left
      if (!this.locked && t >= CUT_LOCK) {
        this.locked = true
        this.gold.burnExcept()
        this.pure = this.gold.counts().every((n, i) => i === this.current!.correct || !n)
        this.dirty = true
      }
      while (this.flung < this.order.length && t >= CUT_FIRST + CUT_STEP * this.flung + CUT_SNAP) this.gold.fling(this.order[this.flung++])
      const q = this.current!
      if (!this.bonusGiven && t >= REVEAL) {
        this.bonusGiven = true
        const n = this.gold.counts()[q.correct]
        // +10% із заокругленням униз, але щонайменше один злиток
        if (this.settings.mode === 'ranked' && q.second !== undefined && this.pure && n > 0) this.bonus = Math.max(0, Math.min(MAX_GOLD - this.gold.total(), Math.max(1, Math.floor(n / 10))))
        if (this.bonus) this.gold.addGold(q.correct, this.bonus)
        this.saved = this.gold.total()
        this.dirty = true
      }
      if (left <= 0) {
        this.gold.burnExcept(q.second === undefined ? [q.correct] : [q.correct, q.second])
        // Бонус не має пропасти, якщо злиток зіскочив із лопати
        if (this.bonus) this.gold.addGold(q.correct, Math.max(0, Math.min(this.bonus, this.saved - this.gold.total())), true)
        this.phase = 'result'
        this.endsAt = this.now() + RESULT_TIME
        this.dirty = true
      }
    } else if (this.phase === 'vote' && left > 0) {
      // Боти голосують навмання, трохи згодом
      const all = this.active()
      for (const p of all) {
        if (!p.bot || this.votes.has(p.id) || left > VOTE_TIME - 2500 || Math.random() > 0.02) continue
        this.vote(p.id, Math.random() < 0.5 ? null : shuffled(all.filter(o => o !== p))[0]?.id ?? null)
      }
    } else if (left <= 0) {
      if (this.phase === 'vote') this.endVote()
      else if (this.phase === 'verdict' && this.settle()) return
      else if (this.gold.total() === 0 || this.round >= this.rounds) this.finish()
      else if (this.phase === 'result' && this.hunting) this.startVote()
      else {
        this.gold.restack()
        this.nextRound()
      }
    }
  }

  snapshot(): GameState {
    const revealed = ['cut', 'result', 'vote', 'verdict'].includes(this.phase)
    return {
      phase: this.phase,
      round: this.round,
      rounds: this.rounds,
      question: this.current?.q ?? '',
      ref: this.current?.ref ?? null,
      options: this.current?.options ?? [],
      correct: revealed && this.current ? this.current.correct : null,
      second: revealed ? this.current?.second ?? null : null,
      bonus: this.bonus,
      order: revealed ? this.order : [],
      mode: this.settings.mode,
      event: this.event,
      crush: this.crush,
      peels: [...this.peels].flatMap(([id, p]) => [id, Math.round(p.x * 100) / 100, Math.round(p.z * 100) / 100]),
      about: this.about && {id: this.about.id, q: this.about.item.self, options: this.about.item.options, ref: {b: 'about', i: this.about.item.i}},
      author: this.author,
      pick: this.pick && {id: this.pick.id, cats: this.pick.cats},
      cat: this.current?.cat ?? null,
      level: this.phase === 'pick' ? this.level : this.current?.level ?? null,
      tester: this.settings.tester,
      paused: this.pausedLeft !== null,
      voted: this.phase === 'vote' ? [...this.votes.keys()] : [],
      verdict: this.phase === 'verdict' ? this.verdict : null,
      traitorCount: this.traitors.size,
      winner: this.winner,
      exposed: this.phase === 'end' ? [...this.traitors].map(([id, name]) => ({id, name})) : [],
      left: Math.max(0, Math.round(this.endsAt - this.now())),
      start: this.startGold,
      gold: this.gold.total(),
      counts: this.gold.counts(),
      players: [...this.players.values()].map(p => ({...p, carry: this.gold.carried(p.id)})),
    }
  }

  private get level() { return this.settings.mode === 'traitor' ? 3 : levelOf(this.round, this.rounds) }
  /** Питання потрібної складності (й категорії), спершу ті, яких ще не було. */
  private draw(cat?: CatId) {
    let pool = this.source.filter(q => (q.level ?? this.level) === this.level && (!cat || q.cat === cat))
    if (!pool.length) pool = this.source
    let fresh = pool.filter(q => !this.used.has(q))
    if (!fresh.length) {
      pool.forEach(q => this.used.delete(q))
      fresh = pool
    }
    const q = shuffled(fresh)[0]
    this.used.add(q)
    return shuffleOptions(q)
  }
  /** Черга йде в порядку входу до кімнати. */
  private startPick() {
    const ids = [...this.players.keys()]
    const id = ids[(ids.indexOf(this.lastPicker) + 1) % ids.length]
    this.lastPicker = id
    this.pick = {id, cats: shuffled(Object.keys(CATS) as CatId[]).slice(0, 3), at: this.now()}
    this.phase = 'pick'
    this.endsAt = this.now() + PICK_TIME
    this.dirty = true
  }
  /** 0..2 — запропоновані категорії, 3 — випадкова з решти. */
  private choose(i: number) {
    const {cats} = this.pick!
    this.pick = null
    this.current = this.draw(cats[i] ?? shuffled((Object.keys(CATS) as CatId[]).filter(c => !cats.includes(c)))[0])
    this.ask()
  }
  private nextRound() {
    this.round++
    this.author = this.about = this.pick = this.current = null
    this.bonus = 0
    this.pausedLeft = null
    const classic = this.settings.mode === 'classic'
    this.setEvent(classic && isTurn(this.round, this.settings.eventEvery) ? this.pickEvent() : null)
    if (classic && isTurn(this.round, this.settings.aboutEvery) && this.players.size >= 2) this.startAbout()
    else if (this.source[0].cat && this.players.size) this.startPick()
    else {
      this.current = this.draw()
      this.ask()
    }
  }
  private ask() {
    this.phase = 'question'
    for (const p of this.players.values()) p.ready = false
    this.endsAt = this.now() + this.settings.seconds * 1000
    this.eventAt = this.now() + 2500
    this.dirty = true
  }
  private checkReady() {
    const all = this.active().filter(p => !p.bot)
    if (all.length && all.every(p => p.ready)) this.startCut()
  }
  private startCut() {
    this.order = shuffled([0, 1, 2, 3].filter(i => i !== this.current!.correct && i !== this.current!.second))
    for (const p of this.players.values()) p.ready = false
    this.locked = false
    this.flung = 0
    this.bonus = 0
    this.bonusGiven = this.pure = false
    this.pausedLeft = null
    this.phase = 'cut'
    this.endsAt = this.now() + CUT_TOTAL
    this.dirty = true
  }
  private finish(winner: Side = this.gold.total() ? 'crew' : 'traitors') {
    if (this.settings.mode === 'traitor') this.winner = winner
    this.pausedLeft = null
    this.phase = 'end'
    this.author = this.about = this.pick = null
    this.setEvent(null)
    this.dirty = true
  }
}

export const cleanName = (n: unknown) => String(n ?? '').trim().slice(0, 14) || 'Player'
