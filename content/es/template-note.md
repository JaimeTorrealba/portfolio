---
title: Nota de plantilla
description: Cómo se arma una Nota — el frontmatter que necesita, cómo su nombre de archivo se convierte en su URL y dónde van sus imágenes.
type: note
---

Esta Nota es la plantilla de todas las demás. Cópiala, cámbiale el nombre y reemplaza el texto. Las notas suelen nacer en Notion y se ordenan a mano antes de llegar aquí.

## Frontmatter

Cada Entrada empieza con un bloque de frontmatter entre dos líneas `---`. Los tres campos son obligatorios (los Punteros necesitan algunos más, ver abajo); un archivo al que le falte alguno queda fuera del Jardín, y el build registra el motivo.

```yaml
---
title: Nota de plantilla
description: Una o dos frases, que se muestran bajo el título en la lista del Jardín.
type: note
---
```

- `title` se muestra arriba de la página, así que el cuerpo **no** debe empezar con su propio encabezado `#`.
- `description` es el resumen en la lista del Jardín.
- `type` es `note` para una Nota escrita aquí (el valor siempre va en inglés).
- Escribe cada valor en la misma línea que su campo (`title: Mi nota`, no en la línea de abajo).
- Pon el valor entre comillas dobles si contiene `: `, empieza con `#` o es solo un número: `title: "2026: un año de shaders"`. Si no, YAML lo lee como otra cosa y la Nota queda fuera.

## Punteros

Un Puntero es una Entrada que enlaza a un Recurso publicado en otro sitio (un post, una charla, un episodio de podcast, un curso, un repositorio). No tiene página propia ni cuerpo: solo frontmatter.

```yaml
---
title: "Three.js desde 0"
description: "Mi curso de three.js en la plataforma EDteam."
type: other
kind: course
url: https://ed.team/cursos/threejs
resourceLang: es
---
```

- `type` es `post`, `talk`, `podcast` u `other`; la lista del Jardín lo muestra como una etiqueta.
- `kind` es obligatorio cuando `type` es `other`: `course` u `oss` (se muestra como "Course" u "Open source").
- `url` es la dirección del Recurso, obligatoria en todo Puntero.
- `resourceLang` es el único idioma en que existe el Recurso: `en` (el valor por defecto, así que se puede omitir) o `es`. Es el mismo en las dos copias.

## Nombre de archivo y slug

El nombre de archivo es el slug, y el slug es la URL: `content/es/template-note.md` es la copia en español de `/garden/template-note`.

1. Usa palabras en inglés, en minúsculas, unidas por guiones.
2. La copia en español lleva el **mismo nombre de archivo** que la inglesa, en `content/es/`, aunque su texto esté en español. Así se emparejan las dos copias.
3. No cambies el nombre de una Nota publicada: cambiaría su URL.

## Imágenes

Las imágenes van en `public/garden/<slug>/` y se enlazan desde la raíz, sin `public`. Las dos copias comparten las mismas imágenes:

```md
![Una página de Notion, ordenada a mano, se convierte en una Nota del Jardín](/garden/template-note/example-diagram.svg)
```

![Una página de Notion, ordenada a mano, se convierte en una Nota del Jardín](/garden/template-note/example-diagram.svg)

Escribe siempre el texto alternativo: es lo que leen los lectores de pantalla en lugar de la imagen.

## Ordenar una exportación de Notion

Al exportar una página de Notion como Markdown:

- borra la línea de título `#` de arriba y pásala a `title` en el frontmatter;
- cambia el nombre del archivo por su slug;
- mueve las imágenes a `public/garden/<slug>/` y corrige sus rutas;
- revisa los enlaces: Notion a veces exporta enlaces a otras páginas de Notion, que aquí no funcionan.

## Qué puede llevar el cuerpo

Markdown normal: encabezados desde `##` hacia abajo, **negrita**, *cursiva*, `código en línea`, [enlaces](https://jaimetorrealba.com), listas, citas y bloques de código.

> Una cita se ve así.

```js
const greetVisitor = (name) => `Bienvenido al Jardín, ${name}`
```
