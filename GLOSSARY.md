# Portfolio

Jaime Torrealba's personal site: a 3D home scene with a menu of cards, a digital garden of notes and links to work published elsewhere, and a collection of real-time 3D demos.

## Garden

**Garden**:
The collection of every Entry, at `/garden`. Grows over time; nothing in it is ever "finished".
_Avoid_: Blog, content, notes section

**Entry**:
One item in the Garden. Every Entry is either a Note or a Pointer, and has an English and a Spanish copy.
_Avoid_: Item, article, content item

**Note**:
An Entry whose body is written in the Garden itself and is read on its own page.
_Avoid_: Article, essay

**Pointer**:
An Entry that describes a Resource published elsewhere. It has its own page, with a cover image, that links out to the Resource and lists its Platforms and Creator. Its type is Post, Talk, Podcast or Other.
_Avoid_: External entry, link

**Resource**:
The piece of work a Pointer links to (a published article, a talk video, a podcast episode, a course, a repository). Lives outside the site and exists in exactly one language.
_Avoid_: Source, target

**Platform**:
Another place the same Resource is published (a podcast episode on Spotify as well as YouTube, a package on npm as well as GitHub). Listed on the Pointer's page under "Also on".
_Avoid_: Mirror, channel

**Creator**:
Whoever hosted or published a Resource that is not Jaime's own (a podcast, a conference, a course platform), with links to their accounts on the Pointer's page.
_Avoid_: Host, organiser, publisher

**Post**:
A Pointer to a written piece published on another site.
_Avoid_: Blog post, article

**Talk**:
A Pointer to a recorded talk.

**Podcast**:
A Pointer to a podcast episode Jaime took part in.

**Other**:
A Pointer to any other kind of work, labelled by its Kind (Course or Open source).

**Kind**:
The label that tells Others apart: Course or Open source.
_Avoid_: Subtype, category

## Demos

**Demos**:
The collection of every Demo, at `/demos`, shown as a carousel of cards (a grid on narrow screens). Used to be a separate site at demos.jaimetorrealba.com.
_Avoid_: Lab, creative lab (that is Jaime's other site, lab.jaimetorrealba.com), projects

**Demo**:
One real-time 3D experiment with its own page at `/demos/<slug>`: the scene full window, usually with an About panel (how it works, credits, references).
_Avoid_: Project, experiment (in code), example

## Language

**Reading language**:
The language the visitor chose for the whole site (the home page, the Garden, the Demos and the error pages): UK English (default) or Spanish. One choice, shared by every page and kept for later visits.
_Avoid_: Locale (in conversation), site language, Garden language

**Resource language**:
The one language a Resource exists in. When it differs from the Reading language, the Entry says so.
