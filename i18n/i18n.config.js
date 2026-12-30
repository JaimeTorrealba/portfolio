// Imported through the root alias, never relatively: @nuxtjs/i18n loads this file on the
// server as a virtual module with no folder of its own, so './messages/en.js' resolves
// from the drive root (C:\i18n\messages\en.js) and the server fails to start.
import englishMessages from '~~/i18n/messages/en.js'
import spanishMessages from '~~/i18n/messages/es.js'

// vue-i18n's config, picked up by @nuxtjs/i18n (module options in nuxt.config.js). The
// messages are bundled here rather than in lazy locale files, so both languages ship with
// the app and a switch never depends on a request succeeding (docs/adr/0002).
export default defineI18nConfig(() => ({
  legacy: false,
  fallbackLocale: 'en',
  messages: { en: englishMessages, es: spanishMessages }
}))
