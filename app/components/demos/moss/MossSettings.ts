import { uniform } from 'three/tsl'

/**
 * Everything that decides where moss grows and the shape of its body, as TSL uniforms: the
 * GPU build (MossBuild.ts) reads them directly, so a slider change only means re-running
 * the build, which is fast enough to do while dragging. Models are fitted to a few metres
 * (MODEL_SIZE in MossStageSetup.ts), so lengths are in metres and angles in degrees.
 */
export const createMossSettings = () => ({
  // How thick a full cushion of moss sits on an open, shaded face.
  thickness: uniform(0.05),
  // How far round from the side facing straight away from the light moss reaches. 90° stops
  // it at the shadow line; more lets it creep into grazing light, which stays damp too.
  reach: uniform(105),
  reachSoftness: uniform(40),
  // Moss on faces turned to the light that another part of the model shades.
  shadowGrowth: uniform(0.85),
  // Radius over which a cast shadow's edge fades.
  shadeSoftness: uniform(0.06),
  // Moss grows in domed cushions: how big they are and how strongly they swell.
  cushionSize: uniform(0.16),
  cushionStrength: uniform(0.55),
  // Random size of the individual blobs the body is built from (0 = perfectly smooth).
  lumpiness: uniform(0.4),
  // Bare patches breaking up the cover.
  patchiness: uniform(0.25),
  // Shells that draw the stems standing out of the cushion. More is finer and slower.
  fuzzLayers: uniform(20),
  // Spore stalks (sporophytes) per square metre of mature moss.
  stalkDensity: uniform(350),
  // What the moss does to the model: a thin green film spreading past the cushions, and the
  // darker, glossier damp band where the moss holds water against it.
  film: uniform(0.6),
  dampness: uniform(0.6),
  // Seed for the blob layout; change it for a different, equally plausible growth.
  seed: uniform(1)
})

export type MossSettings = ReturnType<typeof createMossSettings>
