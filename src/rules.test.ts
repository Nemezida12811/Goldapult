import {describe, expect, it} from 'vitest'
import {defaultQuestions, parseQuestions, shuffleOptions} from './questions'
import {CARRY_MAX, CUT_TOTAL, Game, RESULT_TIME, START_GOLD, totalGold} from './rules'

function setup(names = ['a', 'b'], button: 'all' | 'any' = 'all', rounds = 3) {
  let t = 0
  const g = new Game(() => t)
  names.forEach(n => g.join(n, n))
  g.start(defaultQuestions, {rounds, seconds: 30, button})
  const pass = (ms: number) => { t += ms; g.tick() }
  const bet = (id: string, c: number, n: number) => {
    for (let i = 0; i < n; i++) { g.action(id, {t: 'take'}); g.action(id, {t: 'put', c}) }
  }
  return {g, pass, bet, player: (id: string) => g.players.get(id)!}
}

describe('правила', () => {
  it('золото лишається тільки на правильній катапульті', () => {
    const {g, pass, bet, player} = setup()
    for (let c = 0; c < 4; c++) bet('a', c, c + 1) // 1+2+3+4 = 10, ще 10 не покладено
    expect(totalGold(player('a'))).toBe(START_GOLD)
    g.action('a', {t: 'press'})
    expect(g.phase).toBe('question') // b ще не натиснув
    g.action('b', {t: 'press'})
    expect(g.phase).toBe('cut')
    const {correct, order} = g.snapshot()
    expect(order).toHaveLength(3)
    expect(order).not.toContain(correct)
    pass(CUT_TOTAL)
    expect(player('a').bets[correct!]).toBe(correct! + 1)
    expect(player('a').lost + totalGold(player('a'))).toBe(START_GOLD)
    pass(RESULT_TIME)
    expect(g.phase).toBe('question')
    expect(player('a').gold).toBe(correct! + 1)
    expect(totalGold(player('b'))).toBe(0)
  })
  it('правильна відповідь не розсилається до розрізу', () => {
    const {g} = setup()
    expect(g.snapshot().correct).toBeNull()
  })
  it('не дає нести більше за ліміт і ставити з порожніми руками', () => {
    const {g, player} = setup()
    g.action('a', {t: 'put', c: 0})
    for (let i = 0; i < 9; i++) g.action('a', {t: 'take'})
    g.action('a', {t: 'put', c: 7})
    expect(player('a').carry).toBe(CARRY_MAX)
    expect(totalGold(player('a'))).toBe(START_GOLD)
  })
  it('режим «будь-хто» та вихід гравця завершують раунд', () => {
    const any = setup(['a', 'b'], 'any')
    any.g.action('b', {t: 'press'})
    expect(any.g.phase).toBe('cut')
    const all = setup()
    all.g.action('a', {t: 'press'})
    all.g.leave('b')
    expect(all.g.phase).toBe('cut')
  })
  it('гра закінчується, коли золота ні в кого нема', () => {
    const {g, pass} = setup()
    pass(30_000)
    pass(CUT_TOTAL)
    pass(RESULT_TIME)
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
