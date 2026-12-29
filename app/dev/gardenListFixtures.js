// Dev-only data for the Garden list (pages/garden/index.vue, `?data=<state>`). Loaded with a
// dynamic import behind import.meta.dev, so it never reaches the production bundle.
// Worst case: the realistic extremes a hand-tidied Notion export produces, spread across
// the first rows. The schema puts no length limit on title or description.

const toNote = (slug, title, description) => ({ path: `/garden/${slug}`, title, description, type: 'note' })
// `resourceLang` defaults to English, as the Entry schema does.
const toPointer = (slug, { type, kind, url, resourceLang = 'en' }, title, description) => ({
  path: `/garden/${slug}`,
  title,
  description,
  type,
  kind,
  url,
  resourceLang,
})

const WORST_CASE_ENTRIES = [
  toNote(
    'grass-flicker-safari',
    'Shaders, signed distance fields and why my grass kept flickering on Safari (and how I finally fixed it after three weekends)',
    'A long walk through WebGPU compute, TSL node materials, half-float render targets, Safari’s depth precision, and the one line in the post-processing pass that caused every frame to shimmer when the camera moved slowly across the field at dusk.'
  ),
  toPointer(
    'webgpu-compute-talk',
    { type: 'talk', url: 'https://www.youtube.com/watch?v=jA9SOk0ovRk' },
    'Will the web ever be the primary delivery system for 3D games, and what WebGPU compute changes for indie studios?',
    'Talk at a conference in Glasgow.'
  ),
  toPointer(
    'three-double-texture-material',
    { type: 'other', kind: 'oss', url: 'https://github.com/JaimeTorrealba/three-double-texture-material' },
    'three-double-texture-material-with-a-very-long-package-name',
    'An npm package with an unbroken name.'
  ),
  toNote(
    'internationalisation',
    'Internationalisation',
    'Reading list: https://developer.mozilla.org/en-US/docs/Web/API/Intl/Segmenter/Segmenter_constructor_and_grapheme_clusters'
  ),
  toPointer('go', { type: 'post', url: 'https://example.com/go' }, 'Go', 'WIP.'),
  toPointer(
    'graficos-3d-web',
    { type: 'other', kind: 'course', url: 'https://ed.team/cursos/threejs', resourceLang: 'es' },
    'Gráficos 3D en la web: ¿WebGL o WebGPU? 🌱',
    'Notas de la charla de Aleksandra Wiśniewska-Kowalczyk sobre compute shaders, y por qué Łódź tiene el mejor café.'
  ),
  toNote(
    'canvas-raf',
    'Why <canvas> & `requestAnimationFrame` aren’t enough — **really**',
    'Escaping check: <b>this should not be bold</b> &amp; this should read as written.'
  ),
]

const ONE_ENTRY = [toNote('template-note', 'Template note', 'The only Entry in the Garden.')]

const THOUSAND_ENTRIES = Array.from({ length: 1000 }, (_, index) =>
  toNote(`note-${index + 1}`, `Note ${index + 1}`, 'A short description, one sentence long.')
)

// `demo` is not listed: it means "use the real Entries".
export const GARDEN_LIST_FIXTURES = {
  worst: WORST_CASE_ENTRIES,
  empty: [],
  one: ONE_ENTRY,
  huge: THOUSAND_ENTRIES,
}

export const GARDEN_LIST_FIXTURE_STATES = [
  { query: undefined, label: 'Demo' },
  { query: 'worst', label: 'Worst case' },
  { query: 'empty', label: 'Empty' },
  { query: 'one', label: 'One' },
  { query: 'huge', label: '1,000 rows' },
]
