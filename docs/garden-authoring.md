# Writing Garden Entries

How an Entry (a Note or a Pointer, see `GLOSSARY.md`) is put together: the frontmatter it needs, how its filename becomes its URL, and where its images go. Every Entry has two copies, `content/en/<slug>.md` and `content/es/<slug>.md`. The content check (`content.schema.js`) leaves out any Entry copy that breaks the rules below and logs why. It runs on every file Nuxt Content parses: on a build without the `.data` cache that is every file, but locally only the files whose own text changed (delete `.data/` to recheck them all).

Notes usually start life in Notion and are tidied by hand before they land in `content/`.

## Frontmatter

Every Entry starts with a frontmatter block between two `---` lines. All three fields are required (Pointers need a few more, see below).

```yaml
---
title: My first shader
description: One or two sentences, shown under the title in the Garden list.
type: note
---
```

- `title` is printed at the top of the page, so the body must **not** start with its own `#` heading.
- `description` is the summary in the Garden list.
- `type` is `note` for a Note written in the Garden. The value is always in English, in both copies.
- Keep each value on the same line as its field (`title: My note`, not on the line below).
- Wrap a value in double quotes when it contains `: `, starts with `#`, or is only a number: `title: "2026: a year of shaders"`. Otherwise YAML reads it as something else and the Entry is left out.

## Pointers

A Pointer is an Entry that links out to a Resource published elsewhere (a post, a talk, a podcast episode, a course, a repository). It has no page of its own and no body: just frontmatter.

```yaml
---
title: "Three.js desde 0"
description: "My three.js course on the EDteam platform."
type: other
kind: course
url: https://ed.team/cursos/threejs
resourceLang: es
---
```

- `type` is `post`, `talk`, `podcast` or `other`; the Garden list shows it as a badge.
- `kind` is required when `type` is `other`: `course` or `oss` (shown as "Course" or "Open source").
- `url` is the Resource's address, required for every Pointer.
- `resourceLang` is the one language the Resource exists in: `en` (the default, so it can be left out) or `es`.
- The title is the Resource's own title, left untranslated in the Spanish copy.

## The two copies

- Give the Spanish copy the **same filename** in `content/es/`, even though its text is in Spanish. That is how the two copies are paired.
- Both copies are required: a copy whose other copy is missing is left out.
- `type`, `kind`, `url` and `resourceLang` must be the same in both copies; only `title`, `description` and the body are translated. A copy that disagrees with the other one is left out (on a full check, both are).
- Keep those four fields as plain one-line values (`type: talk`, `url: https://…`): the check reads them straight from the other copy's frontmatter.

## Filename and slug

The filename is the slug, and the slug is the URL: `content/en/my-first-shader.md` is read at `/garden/my-first-shader`.

1. Use lowercase English words joined by hyphens.
2. Don't rename a published Note: its URL would change.

## After adding or changing an Entry

When you add or remove an Entry, or change a title or description, set `updated` in `shared/profile.js` to today's date. The home page lists every Entry for search engines and LLMs, and the sitemap's last-modified date for `/` reads that date.

## Images

Images live in `public/garden/<slug>/` and are linked from the root, without `public`. Both copies share the same images:

```md
![A Notion page, tidied by hand, becomes a Garden Note](/garden/my-first-shader/diagram.svg)
```

Always write the alt text: it is what screen readers read out instead of the image. Translate it in the Spanish copy.

## Tidying a Notion export

When exporting a page from Notion as Markdown:

- delete the `#` title line at the top and move it to `title` in the frontmatter;
- rename the file to its slug;
- move the images into `public/garden/<slug>/` and fix their paths;
- check the links: Notion sometimes exports links to other Notion pages, which won't work here.

## What the body can hold

Plain Markdown: headings from `##` down, **bold**, *italics*, `inline code`, links, lists, quotes and code blocks.
