import {describe, expect, it} from 'vitest'
import {PLATE, VAULT, WIND_WARN, windSpeed, toLocal, toWorld} from './layout'
import {CARRY_MAX, GoldSim} from './physics'
import {ukBank, aboutQuestions, defaultQuestions, parseQuestions, rankedQuestions, shuffleOptions} from './questions'
import {CUT_TOTAL, Game, PICK_TIME, RESULT_TIME, VERDICT_TIME, VOTE_TIME, levelOf, traitorsFor, type Fx, type Kick, type Mode} from './rules'
import {shiftPitch} from './sfx'
import {ui} from './lang/ui'
import {banks, guessLang} from './i18n'
import {CATS, quiz, type CatId} from './quiz'

/** Без категорій раунд починається одразу з питання. */
const plain = defaultQuestions.map(({cat: _, level: _l, ...q}) => q)

async function setup(names = ['a', 'b'], button: 'all' | 'any' = 'all', gold = 30, mode: Mode = 'classic', rounds = 3, withCats = false, eventEvery = 3, aboutEvery = 4) {
  let t = 0
  const sim = await GoldSim.create()
  const g = new Game(sim, () => t)
  names.forEach(n => { g.join(n, n); sim.setPlayer(n, {x: 0, y: 0, z: 9}) })
  g.start(mode !== 'classic' ? rankedQuestions : withCats ? defaultQuestions : plain, {mode, tester: true, rounds, seconds: 60, gold, button, eventEvery, aboutEvery})
  const pass = (ms: number) => {
    for (let i = 0; i < ms; i += 50) { t += 50; sim.step(0.05); g.tick() }
  }
  const ids = () => { const p: number[] = []; sim['full'] = 0; const a = sim.packet(0)!.a; for (let i = 0; i < a.length; i += 8) p.push(a[i]); return p }
  /** Підійти, взяти злиток із купи й кинути його на лопату. */
  const deliver = (who: string, c: number, n: number) => {
    for (let k = 0; k < n; k++) {
      sim.setPlayer(who, {x: 2, y: 0, z: 6.5})
      const pile = ids().filter(id => Math.hypot(sim['ingots'].get(id)!.body.translation().x - VAULT.x, sim['ingots'].get(id)!.body.translation().z - VAULT.z) < 1.5)
      g.action(who, {t: 'grab', id: pile.at(-1)!})
      const from = toWorld(c, ((k % 2) - 0.5) * 0.8, 1.45, PLATE.z + 1.6)
      sim.setPlayer(who, {...toWorld(c, 0, 0, PLATE.z + 2.6), y: 0})
      const to = toWorld(c, 0, 0, 0)
      const base = toWorld(c, 0, 0, 1)
      g.action(who, {t: 'throw', p: from, d: {x: to.x - base.x, y: 0.1, z: to.z - base.z}, k: 0})
      pass(700)
    }
  }
  /** Акуратно покласти n злитків, без випадкових відскоків. */
  const lay = (c: number, n: number) => {
    const spots = [[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.6], [0.6, 0.6]]
    const free = [...sim['ingots'].values()].filter(o => sim['plateOf'](o) < 0)
    for (let k = 0; k < n; k++) sim['place'](free[k], toWorld(c, spots[k][0], PLATE.y + 0.25, PLATE.z + spots[k][1]), 0)
    pass(50)
  }
  return {g, sim, pass, deliver, lay}
}

describe('фізика золота', () => {
  it('купа стоїть на піддоні й не розсипається', async () => {
    const {sim, pass} = await setup(['a'], 'all', 40)
    pass(4000)
    expect(sim.total()).toBe(40)
    for (const o of sim['ingots'].values()) {
      const p = o.body.translation()
      expect(Math.hypot(p.x - VAULT.x, p.z - VAULT.z)).toBeLessThan(1.4)
      expect(p.y).toBeGreaterThan(0.35)
    }
  })
  it('кинуті злитки лягають на лопату без бортиків', async () => {
    const {sim, pass, deliver} = await setup()
    for (let c = 0; c < 4; c++) deliver('a', c, 1)
    pass(1500)
    expect(sim.counts()).toEqual([1, 1, 1, 1])
    expect(sim.total()).toBe(30)
  })
  it('золото, викинуте з платформи, зникає', async () => {
    const {g, sim, pass} = await setup()
    const id = [...sim['ingots'].keys()].at(-1)!
    sim.setPlayer('a', {x: 2, y: 0, z: 6.5})
    g.action('a', {t: 'grab', id})
    sim.setPlayer('a', {x: 0, y: 0, z: 16})
    g.action('a', {t: 'throw', p: {x: 0, y: 1.5, z: 16.4}, d: {x: 0, y: 0, z: 1}, k: 1})
    pass(4000)
    expect(sim.total()).toBe(29)
  })
  it('ліміт у руках, дальність і втрата при падінні', async () => {
    const {g, sim} = await setup()
    const ids = [...sim['ingots'].keys()].reverse()
    sim.setPlayer('a', {x: 0, y: 0, z: -9})
    g.action('a', {t: 'grab', id: ids[0]})
    expect(sim.carried('a')).toBe(0)
    sim.setPlayer('a', {x: 2, y: 0, z: 6.5})
    ids.slice(0, 8).forEach(id => g.action('a', {t: 'grab', id}))
    expect(sim.carried('a')).toBe(CARRY_MAX)
    g.action('b', {t: 'grab', id: ids[0]}) // уже в чужих руках
    expect(sim.carried('b')).toBe(0)
    g.fell('a')
    expect(sim.carried('a')).toBe(0)
    expect(sim.total()).toBe(30 - CARRY_MAX)
  })
  it('пінок штовхає злиток уперед, а не назад', async () => {
    const {g, sim, pass} = await setup()
    const o = [...sim['ingots'].values()].at(-1)!
    sim['place'](o, {x: 5, y: 0.13, z: 5}, 0)
    sim.setPlayer('a', {x: 5, y: 0, z: 6.2})
    pass(100)
    g.action('a', {t: 'kick', d: {x: 0, y: 0, z: 1}}) // відвернувся: промах
    pass(600)
    expect(o.body.translation().z).toBeCloseTo(5, 1)
    g.action('a', {t: 'kick', d: {x: 0, y: 0, z: -1}})
    pass(1500)
    expect(o.body.translation().z).toBeLessThan(3)
    expect(sim.total()).toBe(30)
  })
  it('у вдареного гравця все золото випадає з рук', async () => {
    const {g, sim, pass} = await setup()
    const kicks: unknown[] = []
    g.onKick = k => kicks.push(k.hit)
    sim.setPlayer('a', {x: 2, y: 0, z: 6.5})
    ;[...sim['ingots'].keys()].slice(-4).forEach(id => g.action('a', {t: 'grab', id}))
    sim.setPlayer('a', {x: 6, y: 0, z: 6})
    sim.setPlayer('b', {x: 6, y: 0, z: 7.4})
    expect(sim.carried('a')).toBe(4)
    g.action('b', {t: 'kick', d: {x: 0, y: 0, z: -1}})
    expect(sim.carried('a')).toBe(0)
    pass(700)
    g.action('b', {t: 'kick', d: {x: 0, y: 0, z: -1}}) // щойно вдарений недоторканний
    expect(kicks).toEqual(['a', null])
    pass(1500)
    expect(sim.total()).toBe(30)
  })
  it('шосте падіння за 30 секунд вмикає рейдж, а наступний пінок уп’ятеро сильніший', async () => {
    const {g, sim, pass} = await setup()
    const log: Kick[] = []
    g.onKick = k => log.push(k)
    sim.setPlayer('a', {x: 6, y: 0, z: 6})
    sim.setPlayer('b', {x: 6, y: 0, z: 7.4})
    const hit = () => g.action('b', {t: 'kick', d: {x: 0, y: 0, z: -1}})
    for (let i = 0; i < 6; i++) { hit(); pass(3600) }
    expect(log.map(k => k.times)).toEqual([1, 2, 3, 4, 5, 6])
    expect(log.map(k => k.rage)).toEqual([false, false, false, false, false, true])
    hit() // горить: не падає
    expect(log.at(-1)).toMatchObject({hit: null, immune: 'a'})
    g.action('a', {t: 'kick', d: {x: 0, y: 0, z: 1}})
    expect(log.at(-1)).toMatchObject({hit: 'b', strong: true, times: 1})
    pass(9200) // імунітет минув, відлік падінь почався знову
    hit()
    expect(log.at(-1)).toMatchObject({hit: 'a', times: 1, rage: false})
    pass(3600)
    g.action('a', {t: 'kick', d: {x: 0, y: 0, z: 1}})
    expect(log.at(-1)).toMatchObject({hit: 'b', strong: false})
  })
  it('старі падіння за межами 30 секунд не рахуються', async () => {
    const {g, sim, pass} = await setup()
    const n: number[] = []
    g.onKick = k => n.push(k.times)
    sim.setPlayer('a', {x: 6, y: 0, z: 6})
    sim.setPlayer('b', {x: 6, y: 0, z: 7.4})
    for (const wait of [16_000, 16_000, 0]) { g.action('b', {t: 'kick', d: {x: 0, y: 0, z: -1}}); pass(wait) }
    expect(n).toEqual([1, 2, 2])
  })
  it('зміна тону не змінює тривалості', () => {
    const r = 8000
    const src = Float32Array.from({length: r}, (_, i) => Math.sin((2 * Math.PI * 200 * i) / r))
    const crossings = (a: Float32Array) => a.reduce((n, v, i) => n + (i && v >= 0 !== a[i - 1] >= 0 ? 1 : 0), 0)
    for (const k of [0.5, 1.9]) {
      const out = shiftPitch(src, k, r)
      expect(out.length).toBe(r)
      expect(crossings(out) / crossings(src)).toBeGreaterThan(k * 0.8)
      expect(crossings(out) / crossings(src)).toBeLessThan(k * 1.2)
    }
  })
  it('золото того, хто вийшов, лишається на платформі', async () => {
    const {g, sim, pass} = await setup()
    sim.setPlayer('a', {x: 2, y: 0, z: 6.5})
    ;[...sim['ingots'].keys()].slice(-3).forEach(id => g.action('a', {t: 'grab', id}))
    g.leave('a')
    pass(1500)
    expect(sim.total()).toBe(30)
  })
})

describe('раунд', () => {
  it('лишається тільки золото з правильної катапульти, і воно вертається на піддон', async () => {
    const {g, sim, pass, lay} = await setup()
    for (let c = 0; c < 4; c++) lay(c, c + 1)
    pass(1000)
    expect(sim.counts()).toEqual([1, 2, 3, 4])
    expect(g.snapshot().correct).toBeNull()
    g.action('a', {t: 'press'})
    expect(g.phase).toBe('question') // b ще не натиснув
    g.action('b', {t: 'press'})
    expect(g.phase).toBe('cut')
    const {correct, order} = g.snapshot()
    expect(order).toHaveLength(3)
    expect(order).not.toContain(correct)
    pass(CUT_TOTAL)
    expect(g.phase).toBe('result')
    expect(g.snapshot().gold).toBe(correct! + 1)
    pass(RESULT_TIME)
    expect(g.phase).toBe('question')
    pass(500)
    expect(sim.total()).toBe(correct! + 1)
    expect(toLocal(correct!, [...sim['ingots'].values()][0].body.translation()).z).toBeGreaterThan(5)
  })
  it('режим «будь-хто» та вихід гравця завершують раунд', async () => {
    const any = await setup(['a', 'b'], 'any')
    any.g.action('b', {t: 'press'})
    expect(any.g.phase).toBe('cut')
    const all = await setup()
    all.g.action('a', {t: 'press'})
    all.g.leave('b')
    expect(all.g.phase).toBe('cut')
  })
  it('без золота гра закінчується', async () => {
    const {g, pass} = await setup()
    pass(60_000 + CUT_TOTAL + RESULT_TIME + 200)
    expect(g.phase).toBe('end')
  })
})

describe('питання', () => {
  it('перемішування не губить правильну відповідь', () => {
    for (const q of defaultQuestions) {
      const s = shuffleOptions(q)
      expect(s.options[s.correct]).toBe(q.options[q.correct])
      expect(new Set(q.options).size).toBe(4)
    }
  })
  it('розбирає власні питання', () => {
    const r = parseQuestions('2+2? | 3 | 4 | 5 | 6 | 2\nпогано | 1\n')
    expect(r.questions).toEqual([{q: '2+2?', options: ['3', '4', '5', '6'], correct: 1}])
    expect(r.badLines).toEqual([2])
  })
})

describe('режим «Ймовірність»', () => {
  it('перше й друге місця лишаються, решта летить, розкладене золото бонусу не дає', async () => {
    for (const [n, bonus] of [[4, 0], [1, 0]]) {
      const {g, sim, pass, lay} = await setup(['a', 'b'], 'all', 30, 'ranked')
      for (let c = 0; c < 4; c++) lay(c, n)
      g.test('cut')
      const {correct, second, order} = g.snapshot()
      expect(order).toHaveLength(2)
      expect(order).not.toContain(correct)
      expect(order).not.toContain(second)
      pass(CUT_TOTAL)
      expect(g.phase).toBe('result')
      expect(g.snapshot().bonus).toBe(bonus)
      expect(sim.total()).toBe(n * 2 + bonus)
    }
  })
  it('бонус дає лише золото, покладене тільки на перше місце', async () => {
    // скільки лежить на першому, на другому й на неправильній
    for (const [a, b, c, bonus] of [[4, 0, 0, 1], [1, 0, 0, 1], [4, 1, 0, 0], [4, 0, 1, 0]]) {
      const {g, sim, pass, lay} = await setup(['a', 'b'], 'all', 30, 'ranked')
      const {correct, second} = g['current']!
      lay(correct, a)
      if (b) lay(second!, b)
      if (c) lay([0, 1, 2, 3].find(i => i !== correct && i !== second)!, c)
      g.test('cut')
      pass(CUT_TOTAL)
      expect(g.snapshot().bonus).toBe(bonus)
      expect(sim.total()).toBe(a + b + bonus)
    }
  })
  it('без золота на першому місці бонусу нема', async () => {
    const {g, sim, pass, lay} = await setup(['a'], 'all', 30, 'ranked')
    g.test('pause')
    lay(g['current']!.second!, 3)
    g.test('cut')
    pass(CUT_TOTAL)
    expect(sim.total()).toBe(3)
    expect(g.snapshot().bonus).toBe(0)
  })
  it('велика купа вміщується й не розсипається', async () => {
    const {sim, pass} = await setup(['a'], 'all', 150)
    pass(3000)
    expect(sim.total()).toBe(150)
    for (const o of sim['ingots'].values()) expect(o.body.translation().y).toBeLessThan(2.4)
  })
})

describe('режим «Зрадник»', () => {
  const five = ['a', 'b', 'c', 'd', 'e']
  const hunt = async (names = five, rounds = 5) => {
    const r = await setup(names, 'all', 30, 'traitor', rounds)
    const bad = names.filter(n => r.g.secret(n)!.traitor)
    /** Дограти раунд: a злитків на правильній катапульті. */
    const round = (a: number) => { if (a) r.lay(r.g['current']!.correct, a); r.g.test('cut'); r.pass(CUT_TOTAL + 50); r.pass(RESULT_TIME) }
    const vote = (v: Record<string, string | null>) => { for (const [who, id] of Object.entries(v)) r.g.action(who, {t: 'vote', id}); r.pass(VOTE_TIME) }
    return {...r, bad, good: names.filter(n => !bad.includes(n)), round, vote}
  }
  it('чверть гравців, щонайменше один', async () => {
    expect([3, 4, 5, 6, 7, 8].map(traitorsFor)).toEqual([1, 1, 1, 1, 1, 2])
    expect((await hunt(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'])).bad).toHaveLength(2)
    const few = await setup(['a', 'b'], 'all', 30, 'traitor')
    expect(few.g.phase).toBe('lobby')
  })
  it('відповідь знає лише зрадник, у спільному стані її нема', async () => {
    const {g, bad, good} = await hunt()
    const q = g['current']!
    expect(q.level).toBe(3)
    expect(g.secret(bad[0])!.safe).toEqual([q.correct, q.second])
    for (const id of good) expect(g.secret(id)).toMatchObject({traitor: false, mates: [], safe: null})
    const s = g.snapshot()
    expect(s).toMatchObject({correct: null, second: null, exposed: []})
  })
  it('бонусу +10% нема', async () => {
    const {g, sim, round} = await hunt()
    round(4)
    expect(g.snapshot().bonus).toBe(0)
    expect(sim.total()).toBe(4)
  })
  it('двоє зрадників знають одне одного', async () => {
    const {g, bad} = await hunt(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'])
    expect(g.secret(bad[0])!.mates).toEqual([bad[1]])
  })
  it('зрадника виключено — перемогли чесні', async () => {
    const {g, bad, good, round, vote, pass} = await hunt()
    round(4)
    expect(g.phase).toBe('vote')
    vote({[good[0]]: bad[0], [good[1]]: bad[0], [good[2]]: bad[0], [bad[0]]: good[0], [good[3]]: null})
    expect(g.snapshot().verdict).toMatchObject({id: bad[0], traitor: true, skip: 1})
    pass(VERDICT_TIME)
    expect(g.snapshot()).toMatchObject({phase: 'end', winner: 'crew', exposed: [{id: bad[0], name: bad[0]}]})
  })
  it('чесного виключено — гра триває без нього', async () => {
    const {g, bad, good, round, vote, pass} = await hunt()
    round(4)
    vote({[good[1]]: good[0], [good[2]]: good[0], [bad[0]]: good[0]})
    expect(g.snapshot().verdict).toMatchObject({id: good[0], traitor: false})
    pass(VERDICT_TIME)
    expect(g.snapshot()).toMatchObject({phase: 'question', round: 2})
    g.action(good[0], {t: 'press'})
    expect(g.players.get(good[0])!.ready).toBe(false)
    for (const id of [...good.slice(1), ...bad]) g.action(id, {t: 'press'})
    expect(g.phase).toBe('cut') // вибулого не чекають
  })
  it('нічия, перевага тих, хто утримався, і хибні голоси нікого не виключають', async () => {
    const {g, bad: [t], good: [a, b, c, d], round, vote, pass} = await hunt()
    round(4)
    vote({[a]: t, [b]: t, [c]: a, [d]: a, [t]: null})
    expect(g.snapshot().verdict!.id).toBeNull()
    pass(VERDICT_TIME)
    round(3)
    vote({[a]: t, [b]: t}) // троє промовчали
    expect(g.snapshot().verdict).toMatchObject({id: null, skip: 3})
    pass(VERDICT_TIME)
    round(2)
    vote({[a]: a, [b]: 'нема', [c]: null, [d]: t})
    expect(g.snapshot().verdict!.id).toBeNull()
  })
  it('золота не стало — перемогли зрадники, лишилося після п’яти раундів — чесні', async () => {
    const lost = await hunt()
    lost.round(0)
    expect(lost.g.snapshot()).toMatchObject({phase: 'end', winner: 'traitors'})
    const kept = await hunt()
    for (let i = 1; i <= 5; i++) {
      kept.round(4)
      if (i < 5) { expect(kept.g.phase).toBe('vote'); kept.pass(VOTE_TIME + VERDICT_TIME) }
    }
    expect(kept.g.snapshot()).toMatchObject({phase: 'end', winner: 'crew', round: 5})
  })
  it('вихід зрадника завершує гру, а новий гравець лише дивиться', async () => {
    const {g, bad} = await hunt()
    g.join('z', 'z')
    expect(g.players.get('z')!.out).toBe(true)
    expect(g.secret('z')).toBeNull()
    g.leave(bad[0])
    expect(g.snapshot()).toMatchObject({phase: 'end', winner: 'crew'})
    g.toLobby()
    expect(g.players.get('z')!.out).toBe(false)
  })
})

describe('класичний режим', () => {
  it('кожен третій раунд — івент, кожен четвертий — питання про гравця', async () => {
    const {g} = await setup(['a', 'b', 'c'], 'all', 30, 'classic', 13)
    const plan: string[] = []
    for (let i = 1; i <= 12; i++) {
      plan.push(`${g.event ? 'E' : ''}${g.phase === 'about' ? 'A' : ''}`)
      g.test('next')
    }
    expect(plan).toEqual(['', '', 'E', 'A', '', 'E', '', 'A', 'E', '', '', 'EA'])
  })
  it('автор відповідає потай, решта вгадує без нього', async () => {
    const {g} = await setup(['a', 'b', 'c'])
    expect(g.test('about')).toBeNull()
    const s = g.snapshot()
    expect(s.phase).toBe('about')
    const who = s.about!.id
    const [x, y] = ['a', 'b', 'c'].filter(i => i !== who)
    g.action(x, {t: 'answer', i: 1}) // чужа відповідь не рахується
    expect(g.phase).toBe('about')
    g.action(who, {t: 'answer', i: 2})
    const q = g.snapshot()
    expect(q).toMatchObject({phase: 'question', author: who, correct: null, about: null})
    expect(q.question).toContain(who)
    expect(g['current']!.correct).toBe(2)
    g.action(who, {t: 'press'})
    g.action(x, {t: 'press'})
    expect(g.phase).toBe('question')
    g.action(y, {t: 'press'})
    expect(g.phase).toBe('cut')
  })
  it('якщо автор вийшов, буде звичайне питання', async () => {
    const {g} = await setup(['a', 'b', 'c'])
    g.test('about')
    g.leave(g.snapshot().about!.id)
    expect(g.snapshot()).toMatchObject({phase: 'question', author: null})
  })
})

describe('івенти', () => {
  it('симпатії утворюють коло: кожен любить одного, і кожного люблять', async () => {
    for (const names of [['a', 'b'], ['a', 'b', 'c', 'd', 'e']]) {
      const {g} = await setup(names)
      g.test('crush')
      const c = g.snapshot().crush
      expect(Object.keys(c).sort()).toEqual(names)
      expect(Object.values(c).sort()).toEqual(names)
      for (const [k, v] of Object.entries(c)) expect(k).not.toBe(v)
    }
    const solo = await setup(['a'])
    expect(solo.g.test('crush')).toBe('tCrush')
  })
  it('мавпи кидають шкурки, на яких падають і гублять золото', async () => {
    const {g, sim, pass} = await setup()
    const fx: Fx[] = []
    const downs: Kick[] = []
    g.onFx = f => fx.push(f)
    g.onKick = k => downs.push(k)
    g.test('monkeys')
    pass(6000)
    const f = fx[0]
    if (f.t !== 'peel') throw new Error('очікували шкурку')
    sim.setPlayer('a', {x: 2, y: 0, z: 6.5})
    ;[...sim['ingots'].keys()].slice(-3).forEach(id => g.action('a', {t: 'grab', id}))
    expect(sim.carried('a')).toBe(3)
    g.action('a', {t: 'slip', id: f.id, x: 1, z: 0})
    g.action('b', {t: 'slip', id: f.id, x: 1, z: 0}) // шкурки вже нема
    expect(downs.map(k => [k.hit, k.slip, k.times])).toEqual([['a', true, 1]])
    expect(sim.carried('a')).toBe(0)
  })
  it('чайки мітять когось кожні 5 секунд', async () => {
    const {g, pass} = await setup()
    const fx: Fx[] = []
    g.onFx = f => fx.push(f)
    g.test('gulls')
    pass(21_000)
    expect(fx.filter(f => f.t === 'poop')).toHaveLength(5)
  })
  it('на льоду злиток ковзає далі', async () => {
    const run = async (event: string) => {
      const {g, sim, pass} = await setup()
      g.test(event)
      const o = [...sim['ingots'].values()].at(-1)!
      sim['place'](o, {x: 2, y: 0.13, z: 11}, 0)
      sim.setPlayer('a', {x: 3.2, y: 0, z: 11})
      g.action('a', {t: 'kick', d: {x: -1, y: 0, z: 0}})
      pass(900)
      return 2 - o.body.translation().x
    }
    expect(await run('winter')).toBeGreaterThan((await run('none')) + 0.8)
  })
  it('питання про гравців мають місце для імені', () => {
    for (const q of aboutQuestions) {
      expect(q.other).toContain('{name}')
      expect(new Set(q.options).size).toBe(4)
    }
  })
})

describe('переклади', () => {
  it('кожне питання має переклад із тими самими варіантами', () => {
    for (const bank of [banks.en, banks.ru]) for (const b of ['classic', 'ranked', 'about'] as const) {
      expect(bank[b]).toHaveLength(ukBank[b].length)
      const skip = b === 'about' ? 2 : 1
      bank[b].forEach((row, i) => {
        expect(row).toHaveLength(skip + 4)
        expect(new Set(row.slice(skip)).size).toBe(4)
        if (b === 'about') expect(row[1]).toContain('{name}')
        // Числа мають стояти на тих самих місцях
        row.forEach((s, k) => { if (/^\d+$/.test(ukBank[b][i][k])) expect(s).toBe(ukBank[b][i][k]) })
      })
    }
  })
  it('підстановки в інтерфейсі однакові в усіх мовах', () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join()
    for (const row of Object.values(ui)) {
      expect(row.every(s => s.length > 0)).toBe(true)
      expect(new Set(row.map(holes)).size).toBe(1)
    }
  })
  it('мова береться зі збереженої, потім із браузера, інакше англійська', () => {
    expect(guessLang('ru', ['uk-UA'])).toBe('ru')
    expect(guessLang(null, ['sk-SK', 'uk-UA', 'en'])).toBe('uk')
    expect(guessLang(null, ['de'])).toBe('en')
  })
})

describe('категорії й складність', () => {
  it('у кожній категорії щонайменше три питання кожного рівня', () => {
    for (const cat of Object.keys(CATS) as CatId[]) for (const level of [1, 2, 3])
      expect(quiz.filter(q => q.cat === cat && q.level === level).length, `${cat} ${level}`).toBeGreaterThanOrEqual(5)
    expect(new Set(quiz.map(q => q.rows[0][0])).size).toBe(quiz.length)
    for (const list of [rankedQuestions, aboutQuestions.map(q => ({q: q.self}))]) expect(new Set(list.map(q => q.q)).size).toBe(list.length)
    for (const l of [1, 2, 3]) expect(rankedQuestions.filter(q => q.level === l).length).toBeGreaterThanOrEqual(7)
  })
  it('складність росте протягом гри', () => {
    expect(Array.from({length: 8}, (_, i) => levelOf(i + 1, 8))).toEqual([1, 1, 1, 2, 2, 2, 3, 3])
    expect(Array.from({length: 5}, (_, i) => levelOf(i + 1, 5))).toEqual([1, 1, 2, 2, 3])
    expect(levelOf(30, 8)).toBe(3)
  })
  it('гравці вибирають по черзі, питання відповідає вибору й рівню', async () => {
    const {g} = await setup(['a', 'b', 'c'], 'all', 30, 'classic', 9, true)
    const turns: string[] = []
    const seen = new Set<string>()
    for (let i = 1; i <= 9; i++) {
      const s = g.snapshot()
      if (s.phase === 'about') { g.test('next'); continue }
      expect(s).toMatchObject({phase: 'pick', question: '', level: levelOf(i, 9)})
      const {id, cats} = s.pick!
      expect(new Set(cats).size).toBe(3)
      turns.push(id)
      g.action(id === 'a' ? 'b' : 'a', {t: 'pick', i: 0}) // чужа черга
      expect(g.phase).toBe('pick')
      const k = i % 4
      g.action(id, {t: 'pick', i: k})
      const q = g.snapshot()
      expect(q).toMatchObject({phase: 'question', level: levelOf(i, 9), pick: null})
      if (k < 3) expect(q.cat).toBe(cats[k])
      else expect(cats).not.toContain(q.cat)
      expect(seen.has(q.question)).toBe(false)
      seen.add(q.question)
      g.test('next')
    }
    expect(turns).toEqual(['a', 'b', 'c', 'a', 'b', 'c', 'a'])
  })
  it('якщо не вибрали вчасно або вийшли, категорія випадкова', async () => {
    const {g, pass} = await setup(['a', 'b'], 'all', 30, 'classic', 8, true)
    pass(PICK_TIME + 100)
    expect(g.phase).toBe('question')
    g.test('next')
    expect(g.snapshot().pick!.id).toBe('b')
    g.leave('b')
    expect(g.phase).toBe('question')
  })
})

describe('вітер', () => {
  it('міняє напрямок і дає час зреагувати', async () => {
    const {g, pass} = await setup()
    const a: number[] = []
    g.onFx = f => { if (f.t === 'wind') a.push(f.a) }
    g.test('wind')
    pass(27_000)
    expect(a).toHaveLength(5)
    expect(new Set(a).size).toBeGreaterThan(1)
    expect(windSpeed(WIND_WARN - 1)).toBe(0)
    // Хто просто стоїть у центрі, того один порив не здує з платформи
    let d = 0
    for (let t = 0; t < 6500; t += 10) d += windSpeed(t) * 0.01
    expect(d).toBeGreaterThan(9)
    expect(d).toBeLessThan(16)
  })
})

describe('частота івентів і питань про гравців', () => {
  const plan = async (event: number, about: number, names = ['a', 'b', 'c'], mode: Mode = 'classic') => {
    const {g} = await setup(names, 'all', 30, mode, 7, false, event, about)
    return Array.from({length: 6}, () => {
      const r = `${g.event ? 'E' : ''}${g.phase === 'about' ? 'A' : ''}`
      g.test('next')
      return r
    })
  }
  it('хост задає її окремо, нуль вимикає', async () => {
    expect(await plan(2, 5)).toEqual(['', 'E', '', 'E', 'A', 'E'])
    expect(await plan(0, 0)).toEqual(['', '', '', '', '', ''])
    expect(await plan(1, 1)).toEqual(Array(6).fill('EA'))
    expect(await plan(0, 1)).toEqual(Array(6).fill('A'))
  })
  it('наодинці питань про гравця нема, у «Ймовірності» нема нічого з цього', async () => {
    expect(await plan(1, 1, ['a'])).toEqual(Array(6).fill('E'))
    expect(await plan(1, 1, ['a', 'b'], 'ranked')).toEqual(Array(6).fill(''))
  })
})
