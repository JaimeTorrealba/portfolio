import { useHead, useSeoMeta } from '#imports'
import { site } from '#shared/profile'

// The link-preview image: a Pointer's cover or a demo's card (its size is not known, so
// none is given), or the site's portrait for the lists and Notes.
const getPreviewImageMeta = (image) =>
  image
    ? {
        ogImage: `${site.url}${image.path}`,
        ogImageAlt: image.alt,
        twitterCard: 'summary_large_image'
      }
    : {
        ogImage: `${site.url}${site.image.path}`,
        ogImageWidth: site.image.width,
        ogImageHeight: site.image.height,
        ogImageAlt: site.image.alt,
        twitterCard: 'summary'
      }

// The Garden and Demos pages are indexed in English only (docs/adr/0001), so the head
// always describes the English copy, whatever the Reading language. Title, description,
// canonical and Open Graph basics, rendered into the prerendered HTML. Page-scoped, so
// nothing follows the visitor to other routes. `image` ({ path, alt }) is a Pointer's
// cover or a demo's card.
export const useEnglishPageHead = ({ path, title, description, ogType, image }) => {
  const pageUrl = `${site.url}${path}`
  const pageTitle = `${title} — ${site.name}`

  useSeoMeta({
    title: pageTitle,
    description,
    ogType,
    ogTitle: pageTitle,
    ogDescription: description,
    ogUrl: pageUrl,
    ogSiteName: site.name,
    ogLocale: site.locale,
    ...getPreviewImageMeta(image),
    twitterSite: site.twitter
  })

  useHead({ link: [{ rel: 'canonical', href: pageUrl }] })
}
