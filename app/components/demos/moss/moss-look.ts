import { Color } from 'three'
import { uniform } from 'three/tsl'

/**
 * The moss's look, as TSL uniforms so the pane binds straight to `.value` and changes show
 * immediately — none of these rebuild the moss body.
 */
export const createMossLook = () => ({
  // Fresh growing tips are bright yellow-green; older stems deep in the cushion are dark.
  tipColor: uniform(new Color('#9cb43c')),
  rootColor: uniform(new Color('#2c3a12')),
  // The thin film of young moss and algae on the model.
  filmColor: uniform(new Color('#4a5a1f')),
  // Spore stalks: a red-brown seta under a darker capsule.
  stalkColor: uniform(new Color('#9a4a22')),
  capsuleColor: uniform(new Color('#5c3b19')),
  roughness: uniform(0.8),
  // Moss leaves are a single cell thick, so light shines through them from behind.
  translucency: uniform(1.4),
  translucencyColor: uniform(new Color('#b9d24a')),
  // How far the stems stand out of the cushion, and how far apart they are.
  fuzzHeight: uniform(0.015),
  stemMillimetres: uniform(2.4),
  stalkHeight: uniform(0.024)
})

export type MossLook = ReturnType<typeof createMossLook>
