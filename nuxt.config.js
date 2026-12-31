import { fileURLToPath } from 'node:url'
import { defineNuxtConfig } from 'nuxt/config'
import { rejectInvalidGardenEntry } from './content.schema.js'
import {
  DEFAULT_READING_LANGUAGE,
  READING_LANGUAGE_GATE_STYLE,
  READING_LANGUAGE_HEAD_SCRIPT,
  READING_LANGUAGE_LOCALES,
} from './shared/readingLanguage.js'
import { DEMOS_PAGE_PATH, DEMO_PATHS } from './shared/demos.ts'

const GA_ID = 'G-LFGTZQVZEG'

// https://nuxt.com/docs/api/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-09-27',

  modules: ['@pinia/nuxt', '@nuxt/content', '@nuxtjs/i18n'],

  // Components are imported explicitly everywhere. components/demos/ holds each demo's
  // plain .ts/.js modules (shaders, builders, panes) next to its .vue files, and Nuxt would
  // register every one of them as a component.
  components: [{ path: '~/components', ignore: ['demos/**'] }],

  // The Reading language, site-wide (docs/adr/0002). One URL per page (no_prefix), and no
  // browser or cookie detection: first visits get English, and the visitor's choice lives
  // in localStorage (plugins/reading-language.client.js). Messages come from
  // i18n/i18n.config.js.
  i18n: {
    strategy: 'no_prefix',
    defaultLocale: DEFAULT_READING_LANGUAGE,
    locales: READING_LANGUAGE_LOCALES,
    detectBrowserLanguage: false,
  },

  content: {
    experimental: {
      // Node's built-in SQLite (Node 22.5+; Netlify builds on 24). Otherwise Nuxt Content
      // falls back to better-sqlite3, a native addon whose build script pnpm blocks here.
      sqliteConnector: 'native',
    },
  },

  hooks: {
    'content:file:afterParse': rejectInvalidGardenEntry,
  },

  css: ['~/assets/style/main.css'],

  vue: {
    compilerOptions: {
      // TresJS renders <Tres*> tags through its own renderer; only the canvas itself is a
      // real Vue component.
      isCustomElement: tag => (tag.startsWith('Tres') && tag !== 'TresCanvas') || tag === 'primitive',
    },
  },

  app: {
    head: {
      // `lang` follows the Reading language from app.vue and error.vue.
      htmlAttrs: { lang: 'en-GB', 'data-theme': 'dark' },
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'preload', href: '/fonts/Sentient-Regular.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' },
      ],
      // Keeps gated text hidden for returning Spanish readers until the Spanish copy has
      // rendered (shared/readingLanguage.js). Static, so it runs once per full page load and
      // never again on client-side navigation.
      style: [{ innerHTML: READING_LANGUAGE_GATE_STYLE }],
      script: [
        { innerHTML: READING_LANGUAGE_HEAD_SCRIPT },
        { src: `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`, async: true },
        {
          innerHTML: `window.dataLayer = window.dataLayer || []
function gtag() { dataLayer.push(arguments) }
gtag('js', new Date())
gtag('config', '${GA_ID}')`,
        },
      ],
    },
  },

  nitro: {
    // detect-gpu fetches its benchmark data from unpkg unless told otherwise, and the scene
    // waits on that answer. Serve the copy that ships with the installed package instead
    // (see resolveGPUTier in stores/index.js), so it always matches the library version.
    publicAssets: [
      {
        baseURL: '/detect-gpu-benchmarks',
        dir: fileURLToPath(new URL('./node_modules/detect-gpu/dist/benchmarks', import.meta.url)),
      },
    ],
    prerender: {
      // `/` is prerendered by default. The server routes in server/routes/ have no <a>
      // pointing at them, so the prerender crawler would never find them. `/garden` and
      // the Demos are listed too: the home menu's links to them only render in the
      // browser, so the prerendered `/` has no <a> to them. The crawler reaches every Note
      // from the Garden list.
      routes: [
        '/sitemap.xml',
        '/llms.txt',
        '/llms-full.txt',
        '/index.md',
        '/index.html.md',
        '/garden',
        DEMOS_PAGE_PATH,
        ...DEMO_PATHS
      ],
    },
  },
})
