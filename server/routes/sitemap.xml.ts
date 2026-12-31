import type { H3Event } from 'h3'
import { queryCollection } from '@nuxt/content/server'
import { site } from '#shared/profile'
import { GARDEN_COLLECTIONS } from '#shared/garden'
import { DEMOS_PAGE_PATH, DEMO_PATHS } from '#shared/demos'

// The home page, the Garden and every Entry's page, Notes and Pointers (English copies;
// Spanish is not indexed, see docs/adr/0001), then the Demos list and every demo's page.
// Only the home page has a lastmod: `site.updated`, bumped by hand when the home page's
// content changes, which includes adding or editing a Garden Entry or a demo (its hidden
// layer lists them all). Not the build date (a lastmod that moves on every deploy teaches
// Google to ignore it), and Entries carry no dates yet.

interface SitemapUrl {
  path: string
  lastmod?: string
}

const escapeXml = (text: string) => text.replace(/[<>&'"]/g, (character) => `&#${character.charCodeAt(0)};`)

const toSitemapUrl = ({ path, lastmod }: SitemapUrl) =>
  `  <url>
    <loc>${escapeXml(`${site.url}${path}`)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}
  </url>`

const findEntryPaths = async (event: H3Event) => {
  const gardenEntries = await queryCollection(event, GARDEN_COLLECTIONS.en).select('path').all()
  return gardenEntries.map((gardenEntry) => gardenEntry.path)
}

export default defineEventHandler(async (event) => {
  const sitemapUrls: SitemapUrl[] = [
    { path: '/', lastmod: site.updated },
    { path: '/garden' },
    ...(await findEntryPaths(event)).map((path) => ({ path })),
    { path: DEMOS_PAGE_PATH },
    ...DEMO_PATHS.map((path) => ({ path }))
  ]
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(toSitemapUrl).join('\n')}
</urlset>
`
})
