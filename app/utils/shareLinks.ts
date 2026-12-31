// "Share this page" links for a Garden page, opened in a new tab: each network's own
// compose screen, filled with the page's title and absolute URL. Plain links, so nothing
// loads from those networks until the visitor clicks.
export const buildShareLinksForPage = ({ pageUrl, title }: { pageUrl: string; title: string }) => {
  const encodedPageUrl = encodeURIComponent(pageUrl)
  const encodedTitle = encodeURIComponent(title)
  return [
    {
      label: 'Bluesky',
      url: `https://bsky.app/intent/compose?text=${encodeURIComponent(`${title} ${pageUrl}`)}`
    },
    {
      label: 'LinkedIn',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedPageUrl}`
    },
    { label: 'X', url: `https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedPageUrl}` }
  ]
}
