// https://llmstxt.org — the short index. Served (and prerendered) by server/routes/llms.txt.ts.

import { site, person, socials, sites } from '#shared/profile'
import { isNote, isOther, isTalkPodcastOrPost } from '#shared/garden'
import {
  DEMOS_PAGE_URL,
  GARDEN_PAGE_URL,
  currentRolesText,
  demoListItems,
  joinPlainTextBlocks,
  toGardenEntrySection,
  toPlainTextSentence
} from './llmTextParts'
import type { EnglishGardenEntry } from './gardenEntries'

type OwnSite = (typeof sites)[keyof typeof sites]

const toOwnSiteListItem = (ownSite: OwnSite) =>
  `- [${ownSite.label}](${ownSite.url}): ${ownSite.description}`

export const buildLlmsTxt = (gardenEntries: EnglishGardenEntry[]) =>
  joinPlainTextBlocks([
    `# ${person.name}`,
    `> ${toPlainTextSentence(person.bio[0])} Currently ${currentRolesText}.`,
    `${site.url.replace('https://', '')} is a portfolio whose home screen is an interactive, real-time 3D night scene. Its text lives in two cards opened from the menu: "About me" and "Experience". The menu also links to the Garden (${GARDEN_PAGE_URL}), Jaime's digital garden of notes and links to work published elsewhere, to the Demos (${DEMOS_PAGE_URL}), Jaime's real-time 3D demos, and to Jaime's other site: "${sites.lab.label}". The files below carry the same information as plain text.`,
    `## Pages

- [Home page as Markdown](${site.url}/index.md): every piece of text on the home screen, in reading order, with what each element does.
- [Full profile](${site.url}/llms-full.txt): bio, work history, the Garden (notes, talks, podcasts, courses, open source), profiles and FAQ in one file.
- [Garden](${GARDEN_PAGE_URL}): every Note and every link to work published elsewhere, listed below.
- [Demos](${DEMOS_PAGE_URL}): every demo, each on its own page, listed below.`,
    `## Profiles

${Object.values(socials)
  .map((social) => `- [${social.label}](${social.url})`)
  .join('\n')}`,
    toGardenEntrySection('Garden notes', gardenEntries.filter(isNote)),
    toGardenEntrySection('Talks, podcasts and posts', gardenEntries.filter(isTalkPodcastOrPost)),
    toGardenEntrySection('Courses and open source', gardenEntries.filter(isOther)),
    `## Demos\n\n${demoListItems}`,
    `## Optional

${Object.values(sites).map(toOwnSiteListItem).join('\n')}`
  ])
