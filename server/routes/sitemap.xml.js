import { queryCollection } from '@nuxt/content/server'
import { site } from '#shared/profile'
import { GARDEN_COLLECTIONS } from '#shared/garden'

// The home page, the Garden and every Note page (English copies; Spanish is not indexed,
// see docs/adr/0001). Pointers have no page, so they are not listed. Only the home page
// has a lastmod: `site.updated`, bumped by hand when the home page's content changes,
// which includes adding or editing a Garden Entry (its hidden layer lists them all). Not
// the build date (a lastmod that moves on every deploy teaches Google to ignore it), and
// Entries carry no dates yet.

const escapeXml = (text) => text.replace(/[<>&'"]/g, (character) => `&#${character.charCodeAt(0)};`)

const toSitemapUrl = ({ path, lastmod }) =>
  `  <url>
    <loc>${escapeXml(`${site.url}${path}`)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}
  </url>`

const findNotePaths = async (event) => {
  const notes = await queryCollection(event, GARDEN_COLLECTIONS.en)
    .where('type', '=', 'note')
    .select('path')
    .all()
  return notes.map((note) => note.path)
}

export default defineEventHandler(async (event) => {
  const sitemapUrls = [
    { path: '/', lastmod: site.updated },
    { path: '/garden' },
    ...(await findNotePaths(event)).map((path) => ({ path }))
  ]
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(toSitemapUrl).join('\n')}
</urlset>
`
})
