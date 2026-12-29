import { useHead, useSeoMeta } from "#imports";
import { site } from "#shared/profile";

// Garden pages are indexed in English only (docs/adr/0001), so the head always describes
// the English copy, whatever the Reading language. Title, description, canonical and Open
// Graph basics, rendered into the prerendered HTML. Page-scoped, so nothing follows the
// visitor to other routes.
export const useGardenPageHead = ({ path, title, description, ogType }) => {
  const pageUrl = `${site.url}${path}`;
  const pageTitle = `${title} — ${site.name}`;
  const imageUrl = `${site.url}${site.image.path}`;

  useSeoMeta({
    title: pageTitle,
    description,
    ogType,
    ogTitle: pageTitle,
    ogDescription: description,
    ogUrl: pageUrl,
    ogSiteName: site.name,
    ogLocale: "en_GB",
    ogImage: imageUrl,
    ogImageWidth: site.image.width,
    ogImageHeight: site.image.height,
    ogImageAlt: site.image.alt,
    twitterCard: "summary",
    twitterSite: site.twitter,
  });

  useHead({ link: [{ rel: "canonical", href: pageUrl }] });
};
