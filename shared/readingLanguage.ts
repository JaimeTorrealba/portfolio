// The site's Reading language (GLOSSARY.md): UK English by default, or Spanish, shared by
// the home page, the Garden and the error pages. Chosen client-side and kept in
// localStorage, on one URL per page (docs/adr/0001, docs/adr/0002). Plain code with no
// Nuxt imports: nuxt.config.ts imports the i18n locales, head script and style below.

export const READING_LANGUAGES = ['en', 'es'] as const
export type ReadingLanguage = (typeof READING_LANGUAGES)[number]

// First visits get English, whatever the browser language.
export const DEFAULT_READING_LANGUAGE: ReadingLanguage = 'en'

// Named when only the Garden had a Reading language. Kept as-is: renaming it would make
// every returning visitor lose their choice.
export const READING_LANGUAGE_STORAGE_KEY = 'garden-reading-language'

export const HTML_LANG_BY_READING_LANGUAGE: Record<ReadingLanguage, string> = { en: 'en-GB', es: 'es' }

// @nuxtjs/i18n's `locales` option: `language` becomes <html lang>.
export const READING_LANGUAGE_LOCALES = READING_LANGUAGES.map((readingLanguage) => ({
  code: readingLanguage,
  language: HTML_LANG_BY_READING_LANGUAGE[readingLanguage]
}))

// Text that renders before the stored choice is applied carries the gate class (the Garden
// frame, the error page, and on the home page the sound choice, the loader's text ring,
// the language toggle and the hidden text version). While <html> has the pending class,
// the gate is hidden, so a returning Spanish reader never sees the prerendered English.
export const READING_LANGUAGE_GATE_CLASS = 'reading-language-gate'
export const READING_LANGUAGE_PENDING_CLASS = 'reading-language-pending'

// The longest the gate stays shut if the app never takes over (a script error, a very
// slow device): showing English late beats showing nothing.
const READING_LANGUAGE_PENDING_TIMEOUT_MS = 3000

export const READING_LANGUAGE_GATE_STYLE = `html.${READING_LANGUAGE_PENDING_CLASS} .${READING_LANGUAGE_GATE_CLASS}{visibility:hidden}`

// Runs in <head> before first paint, on every full page load. Only a stored Spanish
// choice shuts the gate, so English readers see the page with no delay. The
// reading-language plugin opens it once the Spanish copy has rendered.
export const READING_LANGUAGE_HEAD_SCRIPT = `try{if(localStorage.getItem('${READING_LANGUAGE_STORAGE_KEY}')==='es'){var root=document.documentElement;root.classList.add('${READING_LANGUAGE_PENDING_CLASS}');setTimeout(function(){root.classList.remove('${READING_LANGUAGE_PENDING_CLASS}')},${READING_LANGUAGE_PENDING_TIMEOUT_MS})}}catch(error){}`
