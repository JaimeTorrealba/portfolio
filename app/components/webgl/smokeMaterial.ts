import { Color, type Texture } from 'three'
import { MeshBasicNodeMaterial } from 'three/webgpu'
import { Fn, mix, positionView, positionWorld, smoothstep, texture, uniform, uv, vec4 } from 'three/tsl'

// The floor is a horizontal plane at y = -2 (Floor.vue).
const FLOOR_Y = -2
const GROUND_FADE = 5

interface SmokeMaterialOptions {
  puffTexture: Texture
  opacity: number
  tint: string
  // Eye-depth ranges over which a quad fades in near the camera and into the fog far away.
  nearFade: [start: number, end: number]
  farFade: [start: number, end: number]
}

// The billboard mist material for components/Smoke.vue: one texture fetch and three
// smoothsteps per fragment. Returns the material and the uniforms the pane drives.
export const createSmokeMaterial = ({
  puffTexture,
  opacity,
  tint,
  nearFade,
  farFade
}: SmokeMaterialOptions) => {
  const uOpacity = uniform(opacity)
  const uTint = uniform(new Color(tint))
  // Matches the canvas clear colour, so distant quads dissolve into the background.
  const uFogColor = uniform(new Color(0x111111))

  const material = new MeshBasicNodeMaterial()
  material.transparent = true
  material.depthWrite = false
  // Deliberately unlike the reference, which disables depth testing because its scene is
  // nothing but clouds. Here the trees, grass and floor have to occlude the mist -- turning
  // this off is exactly what made the old smoke paint over the entire scene.
  material.depthTest = true
  material.fog = false

  material.colorNode = Fn(() => {
    // Linear eye depth: the TSL equivalent of gl_FragCoord.z / gl_FragCoord.w.
    const eyeDepth = positionView.z.negate()

    const puff = texture(puffTexture, uv()).r
    const nearFactor = smoothstep(nearFade[0], nearFade[1], eyeDepth)
    const fogFactor = smoothstep(farFade[0], farFade[1], eyeDepth)
    // A quad is a flat plane, so where it crosses the floor the opaque floor slices it in a
    // dead straight line. Fading it out by world height means it is already transparent by
    // the time it reaches the floor plane, and there is no intersection edge to see.
    const groundFade = smoothstep(FLOOR_Y, FLOOR_Y + GROUND_FADE, positionWorld.y)

    return vec4(mix(uTint, uFogColor, fogFactor), puff.mul(uOpacity).mul(nearFactor).mul(groundFade))
  })()

  return { material, uOpacity, uTint }
}
