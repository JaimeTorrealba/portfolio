// The Demos: real-time 3D experiments, each on its own page at /demos/<slug>
// (app/pages/demos/<slug>.vue), listed on /demos in this order. A demo's title and
// description live in the i18n messages under `demos.list.<slug>`; the head, the sitemap
// and llms.txt read the English ones (shared/demoEnglishText.ts), whatever the Reading
// language. `image` is the card art, a WebP under public/demos/assets/cards/ (about 800px
// tall is plenty: the card is at most 260px wide); a demo without one gets a generated
// placeholder card.
//
// Adding a demo: its page (/new-demo scaffolds it), an entry here, its messages in
// i18n/messages/demos/, and a bump of `site.updated` in shared/profile.ts (the home page's
// hidden layer lists every demo). Plain data on purpose: nuxt.config.ts imports it for the
// prerender list.

export interface DemoListItem {
  slug: string
  image?: string
}

export const DEMOS_PAGE_PATH = '/demos'

export const demos: DemoListItem[] = [
  { slug: 'hair-mesh', image: '/demos/assets/cards/hair-mesh.webp' },
  { slug: 'magic-card', image: '/demos/assets/cards/magic-card.webp' },
  // Moss is hidden for now (unfinished): off the list, the sitemap, llms.txt and the
  // prerender. Its page and messages are still there, so /demos/moss still loads by URL.
  // { slug: 'moss' },
  { slug: 'snow', image: '/demos/assets/cards/snow.webp' }
]

export const getDemoPath = (slug: string) => `${DEMOS_PAGE_PATH}/${slug}`

export const DEMO_PATHS = demos.map((demo) => getDemoPath(demo.slug))

export const isDemosPath = (path: string) =>
  path === DEMOS_PAGE_PATH || path.startsWith(`${DEMOS_PAGE_PATH}/`)
