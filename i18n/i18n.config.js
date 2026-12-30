import englishMessages from './messages/en.js'
import spanishMessages from './messages/es.js'

// vue-i18n's config, picked up by @nuxtjs/i18n (module options in nuxt.config.js). The
// messages are bundled here rather than in lazy locale files, so both languages ship with
// the app and a switch never depends on a request succeeding (docs/adr/0002).
export default defineI18nConfig(() => ({
  legacy: false,
  fallbackLocale: 'en',
  messages: { en: englishMessages, es: spanishMessages }
}))
