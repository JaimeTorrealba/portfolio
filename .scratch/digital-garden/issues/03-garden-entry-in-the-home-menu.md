# 03: Garden entry in the home menu

**What to build:** On the home menu, the "Content" entry becomes "Garden", in the same position. It is an internal link to `/garden` (no external-link icon, same tab), with the same hover sound, hover scale and enter/leave animations as the other menu entries. The Content card is removed from the UI. Its data (talks, podcasts, course, OSS) stays in the shared profile data, so the hidden accessible layer, llms.txt and the Markdown twins keep listing it until ticket 09.

**Blocked by:** 02 (Garden list and Note pages)

**Status:** ready-for-agent

- [ ] The menu reads "About me, Garden, Experience, Creative lab, Demos" in that order
- [ ] Clicking or pressing Enter on "Garden" navigates to `/garden` in the same tab
- [ ] "Garden" plays the hover sound and the same enter/leave animation as its neighbours (no dev-only fragment from template comments)
- [ ] The Content card component and everything only it used are deleted; nothing else opens it
- [ ] The talks data still appears in the hidden accessible layer, llms.txt and the Markdown twins

**Visual:** [03 Garden entry in the home menu](03-garden-entry-in-the-home-menu.html)
