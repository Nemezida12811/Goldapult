import {connect, offline, type MsgType, type Net} from './net'
import type {GoldPacket, GoldSim} from './physics'
import type {Question} from './questions'
import {Game, type Action, type GameState, type Kick, type Settings} from './rules'

export type Pos = [number, number, number, number] // x, y, z, поворот

interface Events {
  state(s: GameState): void
  pos(id: string, p: Pos): void
  gold(d: GoldPacket): void
  kick(k: Kick): void
  fall(id: string, rare: boolean): void
  gone(id: string): void
  hostLost(): void
  full(): void
  error(text: string): void
}

/**
 * Одна кімната. Хост рахує гру й розсилає стан, решта надсилає лише дії.
 * Кожен сам розсилає позицію свого персонажа, а злитки рухає фізика хоста.
 */
export class Session {
  net!: Net
  hostId: string | null = null
  private game: Game | null = null
  private sim: GoldSim | null = null
  private lastTick = performance.now()
  private wasDown = new Set<string>()
  private timer = 0
  private lastState = 0
  private lastHello = 0
  private gotState = false

  private constructor(private name: string, private on: Events) {}

  static async open(mode: 'host' | 'guest' | 'solo', code: string, name: string, on: Events) {
    const s = new Session(name, on)
    if (mode !== 'guest') {
      // Фізика потрібна лише хосту, гості її не завантажують
      const {GoldSim} = await import('./physics')
      s.sim = await GoldSim.create()
      s.game = new Game(s.sim)
      s.game.onKick = k => {
        s.net.send('kick', k)
        on.kick(k)
      }
    }
    s.net = mode === 'solo' ? offline() : await connect(code, {
      onMessage: (t, d, from) => s.receive(t, d, from),
      onJoin: id => { if (!s.game) s.net?.send('hello', name, id) },
      onLeave: id => s.left(id),
      onError: text => on.error(text),
    })
    if (s.game) {
      s.hostId = s.net.selfId
      s.game.join(s.net.selfId, name)
    }
    // setInterval, а не кадри: хост має рахувати час і у фоновій вкладці
    s.timer = window.setInterval(() => s.tick(), 33)
    s.tick()
    return s
  }

  get isHost() { return !!this.game }
  get connected() { return this.isHost || this.gotState }

  act(a: Action) {
    if (this.game) this.game.action(this.net.selfId, a)
    else if (this.hostId) this.net.send('act', a, this.hostId)
  }
  start(q: Question[], s: Settings) { this.game?.start(q, s) }
  toLobby() { this.game?.toLobby() }
  sendPos(p: Pos) {
    this.net.send('pos', p.map(v => Math.round(v * 100) / 100))
    this.walk(this.net.selfId, p)
  }
  /** Той, хто падає, сам вибирає крик, щоб усі почули однаковий. */
  sendFall(rare: boolean) { this.net.send('fall', rare) }
  /** Хост рухає капсулу гравця у фізиці й помічає падіння. */
  private walk(id: string, p: Pos) {
    if (!this.game?.players.has(id)) return
    const c = (v: number, m: number) => Math.min(m, Math.max(-m, v))
    this.sim!.setPlayer(id, {x: c(p[0], 40), y: c(p[1], 40), z: c(p[2], 40)})
    if (p[1] > -1) this.wasDown.delete(id)
    else if (p[1] < -5 && !this.wasDown.has(id)) {
      this.wasDown.add(id)
      this.game.fell(id)
    }
  }
  close() {
    clearInterval(this.timer)
    this.net.leave()
    this.sim?.free()
    this.sim = null
  }

  private tick() {
    const now = performance.now()
    if (this.game) {
      this.sim!.step((now - this.lastTick) / 1000)
      this.game.tick()
      const gold = this.sim!.packet((now - this.lastTick) / 1000)
      this.lastTick = now
      if (gold) {
        this.net.send('gold', gold)
        this.on.gold(gold)
      }
      if (!this.game.dirty && now - this.lastState < 1000) return
      this.game.dirty = false
      this.lastState = now
      const s = this.game.snapshot()
      this.net.send('state', s)
      this.on.state(s)
    } else if (!this.gotState && now - this.lastHello > 2000) {
      this.lastHello = now
      this.net.send('hello', this.name)
    }
  }

  private left(id: string) {
    this.game?.leave(id)
    this.on.gone(id)
    if (!this.game && id === this.hostId) {
      this.hostId = null
      this.gotState = false // якщо хост перезавантажить сторінку, привітаємось знову
      this.on.hostLost()
    }
  }

  private receive(type: MsgType, data: any, from: string) {
    if (type === 'pos') {
      if (!Array.isArray(data) || data.length !== 4 || !data.every(Number.isFinite)) return
      this.on.pos(from, data as Pos)
      this.walk(from, data as Pos)
    } else if (type === 'fall') this.on.fall(from, data === true)
    else if (this.game) {
      if (type === 'hello' && !this.game.join(from, data)) this.net.send('full', 0, from)
      else if (type === 'act') this.game.action(from, data)
    } else if (type === 'state' && (!this.hostId || this.hostId === from) && Array.isArray(data?.players)) {
      this.hostId = from
      if (data.players.some((p: {id: string}) => p.id === this.net.selfId)) this.gotState = true
      this.on.state(data as GameState)
    } else if (type === 'gold' && from === this.hostId && Array.isArray(data?.a)) this.on.gold(data as GoldPacket)
    else if (type === 'kick' && from === this.hostId && Number.isFinite(data?.x) && Number.isFinite(data?.z)) this.on.kick(data as Kick)
    else if (type === 'full') this.on.full()
  }
}
