import { demos, getDemoPath } from '#shared/demos'
import { getDemoEnglishText } from '#shared/demoEnglishText'
import { useEnglishPageHead } from '@/composables/useEnglishPageHead'

// A demo page's head, in English like every indexed page: its title and description from
// the English messages, and its card as the link-preview image when it has one.
export const useDemoPageHead = (slug: string) => {
  const { title, description } = getDemoEnglishText(slug)
  const image = demos.find((demo) => demo.slug === slug)?.image
  useEnglishPageHead({
    path: getDemoPath(slug),
    title,
    description,
    ogType: 'website',
    image: image ? { path: image, alt: `${title} demo` } : undefined
  })
}
