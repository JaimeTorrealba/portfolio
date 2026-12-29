// The Garden's Reading language (GLOSSARY.md): UK English by default, or Spanish. Chosen
// client-side and kept in localStorage, on one URL per Entry (docs/adr/0001). Plain code
// with no Nuxt imports: nuxt.config.js imports the head script and style below.

export const READING_LANGUAGES = ['en', 'es']

// First visits get English, whatever the browser language.
export const DEFAULT_READING_LANGUAGE = 'en'

export const READING_LANGUAGE_STORAGE_KEY = 'garden-reading-language'

export const HTML_LANG_BY_READING_LANGUAGE = { en: 'en-GB', es: 'es' }

// Garden content carries the gate class. While <html> has the pending class, the gate is
// hidden, so a returning Spanish reader never sees the prerendered English copy.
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
