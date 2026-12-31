// A demo's title and description in English, for the surfaces that are always in English:
// the page head, the sitemap and llms.txt (docs/adr/0001). The UI reads the same strings
// through vue-i18n in the Reading language instead.

import englishMessages from '../i18n/messages/en.js'
import { demos, getDemoPath } from './demos'

export interface DemoEnglishText {
  title: string
  description: string
}

export const getDemoEnglishText = (slug: string): DemoEnglishText =>
  englishMessages.demos.list[slug as keyof typeof englishMessages.demos.list]

// Every demo with its page path, in list order.
export const getDemosInEnglish = () =>
  demos.map((demo) => ({ ...demo, path: getDemoPath(demo.slug), ...getDemoEnglishText(demo.slug) }))
