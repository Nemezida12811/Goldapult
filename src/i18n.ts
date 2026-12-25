import {en} from './lang/en'
import {ru} from './lang/ru'
import {ui} from './lang/ui'
import {ukBank, type Bank, type Ref} from './questions'
import {CATS, quiz, type CatId} from './quiz'
import {rankedItems} from './ranked'

export type Lang = 'uk' | 'en' | 'ru'
export type Key = keyof typeof ui
export const LANGS: Lang[] = ['uk', 'en', 'ru']
export const banks: Record<Lang, Bank> = {
  uk: ukBank,
  en: {...en, classic: quiz.map(e => e.rows[1]), ranked: rankedItems.map(e => e.rows[1])},
  ru: {...ru, classic: quiz.map(e => e.rows[2]), ranked: rankedItems.map(e => e.rows[2])},
}
export let lang: Lang = 'uk'

/** Мова з браузера: перша знайома зі списку користувача, інакше англійська. */
export function guessLang(saved: string | null, wanted: readonly string[]): Lang {
  for (const w of [saved ?? '', ...wanted]) {
    const l = w.slice(0, 2).toLowerCase() as Lang
    if (LANGS.includes(l)) return l
  }
  return 'en'
}

export function t(key: Key, p: Record<string, string | number> = {}): string {
  return ui[key][LANGS.indexOf(lang)].replace(/\{(\w+)\}/g, (m, k: string) => (k in p ? `${p[k]}` : m))
}

/** «🌍 Географія» мовою гравця. */
export const catName = (c: CatId) => `${CATS[c][0]} ${CATS[c][1 + LANGS.indexOf(lang)]}`

/** Перемикає мову й перекладає всю розмітку з data-i, data-i-aria. */
export function setLang(l: Lang) {
  lang = l
  document.documentElement.lang = l
  document.title = t('title')
  translateDom()
}
export function translateDom() {
  document.querySelectorAll<HTMLElement>('[data-i]').forEach(e => {
    e.textContent = t(e.dataset.i as Key, e.dataset.n ? {n: e.dataset.n} : {})
  })
  document.querySelectorAll<HTMLElement>('[data-i-aria]').forEach(e => e.setAttribute('aria-label', t(e.dataset.iAria as Key)))
}

/**
 * Хост розсилає питання українською з посиланням на банк, а кожен гравець показує його своєю мовою.
 * Власні питання хоста посилання не мають, їх видно так, як написано.
 */
export function localize(q: string, options: string[], ref: Ref | null | undefined, self = false): {q: string; options: string[]} {
  const from = ref && ukBank[ref.b]?.[ref.i]
  const to = ref && banks[lang][ref.b]?.[ref.i]
  if (!from || !to) return {q, options}
  const skip = ref.b === 'about' ? 2 : 1
  return {
    q: ref.b === 'about' ? (self ? to[0] : to[1].replace('{name}', () => ref.name ?? '')) : to[0],
    options: options.map(o => to[from.indexOf(o, skip)] ?? o),
  }
}
