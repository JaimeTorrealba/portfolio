import { uniform } from 'three/tsl'
import { Color, type Camera } from 'three/webgpu'

// The fog's tunable uniforms, shared by the ray march, the upsampler and the pane.
// The three.js example is tuned for a scene about ten units across. This one is roughly
// 120 deep — the towers reach z = -118 and y = 25 — so density has to drop by about the
// same factor or every near-horizontal ray saturates and the sky blows out to flat white.
export const createFogUniforms = () => ({
  resolutionScale: uniform(0.4),
  steps: uniform(24),
  fogDensity: uniform(0.2),
  heightFalloff: uniform(0.3),
  // Slab top well above the camera so the towers rise out of the mist, while rays aimed
  // upward still leave the volume quickly and keep the environment map visible.
  fogHeight: uniform(6.0),
  // A uniform rather than the example's hardcoded float, so the slab can be aligned to
  // the GLTF from the pane instead of a code edit. The figure's base sits near y = 0.
  groundLevel: uniform(0.0),
  cloudScale: uniform(0.019),
  cloudThreshold: uniform(0.66),
  cloudSpeed: uniform(0.02),
  cloudTime: uniform(0.0),
  // Far enough to reach the back of the scene, so distance reads as depth across the
  // whole tower line instead of clipping to a uniform wall part way in.
  maxRayDist: uniform(10.0),
  fogColor: uniform(new Color(0xffffff)),
  // Just past the furthest tower, so distance fog is off by default but starts biting as
  // soon as `near` is dragged down.
  rangeFogNear: uniform(150.0),
  rangeFogFar: uniform(400.0),
  spatialSigma: uniform(1.2),
  depthSensitivity: uniform(30.0),
  blurRadius: uniform(0.5)
})

export type FogUniforms = ReturnType<typeof createFogUniforms>

// These uniforms hold the camera's own matrices by reference and three mutates them in
// place, so the fog tracks OrbitControls with no per-frame bookkeeping. They are needed
// because the post-processing quad renders through its own orthographic camera.
export const createFogCameraUniforms = (camera: Camera) => ({
  cameraWorldMatrix: uniform(camera.matrixWorld),
  cameraProjectionMatrixInverse: uniform(camera.projectionMatrixInverse),
  cameraPosition: uniform(camera.position)
})

export type FogCameraUniforms = ReturnType<typeof createFogCameraUniforms>
