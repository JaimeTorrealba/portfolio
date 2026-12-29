import { fileURLToPath } from 'node:url'
import { defineNuxtConfig } from 'nuxt/config'
import { rejectIncompleteGardenEntry } from './content.schema.js'
import { READING_LANGUAGE_GATE_STYLE, READING_LANGUAGE_HEAD_SCRIPT } from './shared/readingLanguage.js'

const GA_ID = 'G-LFGTZQVZEG'

// https://nuxt.com/docs/api/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-09-27',

  modules: ['@pinia/nuxt', '@nuxt/content'],

  content: {
    experimental: {
      // Node's built-in SQLite (Node 22.5+; Netlify builds on 24). Otherwise Nuxt Content
      // falls back to better-sqlite3, a native addon whose build script pnpm blocks here.
      sqliteConnector: 'native',
    },
  },

  hooks: {
    'content:file:afterParse': rejectIncompleteGardenEntry,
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
      htmlAttrs: { lang: 'en', 'data-theme': 'dark' },
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'preload', href: '/fonts/Sentient-Regular.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' },
      ],
      // Keeps garden content hidden for returning Spanish readers until the Spanish copy has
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
      // pointing at them, so the prerender crawler would never find them. `/garden` is
      // listed too: the home menu's link to it only renders in the browser, so the
      // prerendered `/` has no <a> to it. The crawler reaches every Note from its list.
      routes: ['/sitemap.xml', '/llms.txt', '/llms-full.txt', '/index.md', '/index.html.md', '/garden'],
    },
  },
})
