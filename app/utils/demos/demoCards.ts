import { getDemoPath, type DemoListItem } from '#shared/demos'
import type { CircularCarouselItem } from '@/components/demos/ui/circular-carousel/carousel-types'

export interface DemoCard extends CircularCarouselItem {
  path: string
}

// The texts a card needs, in the Reading language (pages/demos/index.vue passes vue-i18n's).
interface DemoCardTexts {
  getTitle: (slug: string) => string
  getAlt: (title: string) => string
}

const getTitleHue = (title: string) =>
  [...title].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) % 360, 7)

// Stand-in card art for a demo with no `image` in shared/demos.ts.
const buildPlaceholderImage = (title: string) => {
  const hue = getTitleHue(title)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 45% 32%)"/>
      <stop offset="1" stop-color="hsl(${(hue + 50) % 360} 55% 12%)"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#g)"/>
  <text x="300" y="400" fill="#fff" fill-opacity="0.85" font-family="system-ui, sans-serif" font-size="54"
    font-weight="500" text-anchor="middle" dominant-baseline="middle">${title}</text>
</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const buildDemoCard = (demo: DemoListItem, { getTitle, getAlt }: DemoCardTexts): DemoCard => {
  const title = getTitle(demo.slug)
  return {
    path: getDemoPath(demo.slug),
    title,
    alt: getAlt(title),
    src: demo.image ?? buildPlaceholderImage(title)
  }
}

export const buildDemoCards = (demoList: DemoListItem[], texts: DemoCardTexts) =>
  demoList.map((demo) => buildDemoCard(demo, texts))
