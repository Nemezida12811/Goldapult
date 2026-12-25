import {quiz, type CatId} from './quiz'
import {rankedItems} from './ranked'

/** Де питання лежить у банку: за цим його перекладає кожен гравець. */
export interface Ref {b: 'classic' | 'ranked' | 'about'; i: number; name?: string}
/** Рядок: питання й чотири варіанти (в about спершу два формулювання). */
export type Bank = Record<Ref['b'], string[][]>

export interface Question {
  ref?: Ref // нема у власних питань хоста
  cat?: CatId
  level?: number // складність 1..3
  q: string
  options: string[] // рівно 4
  correct: number // індекс 0..3
  second?: number // друге місце, лише в режимі «Ймовірність»
}

/** Класичний режим: банк із quiz.ts, правильна відповідь перша, перед раундом хост перемішує варіанти. */
export const defaultQuestions: Question[] = quiz.map((e, i) => {
  const [q, ...options] = e.rows[0]
  return {q, options, correct: 0, cat: e.cat, level: e.level, ref: {b: 'classic', i}}
})

export function shuffled<T>(list: readonly T[], rnd = Math.random): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function shuffleOptions(q: Question, rnd = Math.random): Question {
  const order = shuffled([0, 1, 2, 3], rnd)
  return {...q, options: order.map(i => q.options[i]), correct: order.indexOf(q.correct), ...(q.second === undefined ? {} : {second: order.indexOf(q.second)})}
}

/** Формат рядка: Питання | A | B | C | D | номер правильної (1-4) */
export function parseQuestions(text: string): {questions: Question[]; badLines: number[]} {
  const questions: Question[] = []
  const badLines: number[] = []
  text.split('\n').forEach((line, i) => {
    if (!line.trim()) return
    const p = line.split('|').map(s => s.trim())
    const n = Number(p[5])
    if (p.length !== 6 || p.slice(0, 5).some(s => !s) || ![1, 2, 3, 4].includes(n)) badLines.push(i + 1)
    else questions.push({q: p[0].slice(0, 160), options: p.slice(1, 5).map(s => s.slice(0, 40)), correct: n - 1})
  })
  return {questions, badLines}
}

/** «Ймовірність»: варіанти йдуть від найправильнішого до найменш правильного, див. ranked.ts. */
export const rankedQuestions: Question[] = rankedItems.map((e, i) => {
  const [q, ...options] = e.rows[0]
  return {q, options, correct: 0, second: 1, level: e.level, ref: {b: 'ranked', i}}
})

/** Питання про гравця: self бачить сам гравець, other з'являється на табло для решти. */
export interface AboutQuestion {i: number; self: string; other: string; options: string[]}
const about: [string, string, string, string, string, string][] = [
  ['Якого кольору в тебе очі?', 'Якого кольору очі в гравця {name}?', 'Карі', 'Блакитні', 'Зелені', 'Сірі'],
  ['У яку пору року ти народився?', 'У яку пору року народився гравець {name}?', 'Зима', 'Весна', 'Літо', 'Осінь'],
  ['Що б ти замовив у ресторані?', 'Що замовив би в ресторані гравець {name}?', 'Піцу', 'Суші', 'Стейк', 'Салат'],
  ['Коли ти найбільше любиш працювати чи вчитися?', 'Коли найкраще працює гравець {name}?', 'Зранку', 'Удень', 'Увечері', 'Уночі'],
  ['Яку тварину ти б завів?', 'Яку тварину завів би гравець {name}?', 'Кота', 'Собаку', 'Папугу', 'Ящірку'],
  ['Куди б ти поїхав у відпустку?', 'Куди поїхав би у відпустку гравець {name}?', 'На море', 'У гори', 'У велике місто', 'Лишився б удома'],
  ['Яку суперсилу ти б вибрав?', 'Яку суперсилу вибрав би гравець {name}?', 'Літати', 'Бути невидимим', 'Читати думки', 'Зупиняти час'],
  ['Який жанр фільму ти б увімкнув сьогодні?', 'Який фільм увімкнув би сьогодні гравець {name}?', 'Комедію', 'Жахи', 'Фантастику', 'Драму'],
  ['Що ти п’єш зранку?', 'Що п’є зранку гравець {name}?', 'Каву', 'Чай', 'Воду', 'Нічого'],
  ['Скільки будильників ти ставиш?', 'Скільки будильників ставить гравець {name}?', 'Жодного', 'Один', 'Два-три', 'Більше трьох'],
  ['Що ти врятуєш першим із зомбі-апокаліпсису?', 'Що врятує першим від зомбі гравець {name}?', 'Їжу', 'Телефон', 'Друзів', 'Себе'],
  ['На що ти б витратив мільйон?', 'На що витратив би мільйон гравець {name}?', 'Дім', 'Подорожі', 'Машину', 'Відклав би'],
  ['Який десерт твій?', 'Який десерт вибере гравець {name}?', 'Морозиво', 'Торт', 'Шоколад', 'Фрукти'],
  ['Як ти поводишся, коли спізнюєшся?', 'Що робить гравець {name}, коли спізнюється?', 'Біжу', 'Пишу «вже їду»', 'Не поспішаю', 'Я не спізнююсь'],
  ['Яку музику ти ввімкнеш у машині?', 'Яку музику ввімкне в машині гравець {name}?', 'Рок', 'Поп', 'Реп', 'Електронну'],
  ['Яку гру ти вибереш на вечір?', 'Яку гру вибере на вечір гравець {name}?', 'Шутер', 'Стратегію', 'Кооператив', 'Настільну'],
  ['Чого ти боїшся найбільше?', 'Чого найбільше боїться гравець {name}?', 'Висоти', 'Павуків', 'Темряви', 'Дедлайнів'],
  ['Яка погода твоя улюблена?', 'Яку погоду любить гравець {name}?', 'Спека', 'Дощ', 'Сніг', 'Прохолода й сонце'],
  ['Що ти робиш, коли нудно?', 'Що робить гравець {name}, коли нудно?', 'Гортаю телефон', 'Сплю', 'Граю', 'Гуляю'],
  ['Яку піцу ти не зможеш їсти?', 'Яку піцу не зможе їсти гравець {name}?', 'З ананасом', 'З рибою', 'З грибами', 'З’їм будь-яку'],
]
export const aboutQuestions: AboutQuestion[] = about.map(([self, other, ...options], i) => ({i, self, other, options}))

/** Українські тексти, за якими звіряються переклади з src/lang. */
export const ukBank: Bank = {classic: quiz.map(e => e.rows[0]), ranked: rankedItems.map(e => e.rows[0]), about}
