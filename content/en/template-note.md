---
title: Template note
description: How a Note is put together — the frontmatter it needs, how its filename becomes its URL, and where its images go.
type: note
---

This Note is the template for every other one. Copy it, rename it, and replace the text. Notes usually start life in Notion and are tidied by hand before they land here.

## Frontmatter

Every Entry starts with a frontmatter block between two `---` lines. All three fields are required (Pointers need a few more, see below); a file missing any of them is left out of the Garden, and the build logs why.

```yaml
---
title: Template note
description: One or two sentences, shown under the title in the Garden list.
type: note
---
```

- `title` is printed at the top of the page, so the body must **not** start with its own `#` heading.
- `description` is the summary in the Garden list.
- `type` is `note` for a Note written here.
- Keep each value on the same line as its field (`title: My note`, not on the line below).
- Wrap a value in double quotes when it contains `: `, starts with `#`, or is only a number: `title: "2026: a year of shaders"`. Otherwise YAML reads it as something else and the Note is left out.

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
- `resourceLang` is the one language the Resource exists in: `en` (the default, so it can be left out) or `es`. It is the same in both copies.

## Filename and slug

The filename is the slug, and the slug is the URL: `content/en/template-note.md` is read at `/garden/template-note`.

1. Use lowercase English words joined by hyphens.
2. Give the Spanish copy the **same filename** in `content/es/`, even though its text is in Spanish. That is how the two copies are paired.
3. Don't rename a published Note: its URL would change.

## Images

Images live in `public/garden/<slug>/` and are linked from the root, without `public`:

```md
![A Notion page, tidied by hand, becomes a Garden Note](/garden/template-note/example-diagram.svg)
```

![A Notion page, tidied by hand, becomes a Garden Note](/garden/template-note/example-diagram.svg)

Always write the alt text: it is what screen readers read out instead of the image.

## Tidying a Notion export

When exporting a page from Notion as Markdown:

- delete the `#` title line at the top and move it to `title` in the frontmatter;
- rename the file to its slug;
- move the images into `public/garden/<slug>/` and fix their paths;
- check the links: Notion sometimes exports links to other Notion pages, which won't work here.

## What the body can hold

Plain Markdown: headings from `##` down, **bold**, *italics*, `inline code`, [links](https://jaimetorrealba.com), lists, quotes and code blocks.

> A quote reads like this.

```js
const greetVisitor = (name) => `Welcome to the Garden, ${name}`
```
