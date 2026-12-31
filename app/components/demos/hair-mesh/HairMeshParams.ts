// The demo's parameters (defaults match the original InitParam) and the port of its
// per-slider SetProgUniform calls.

export type MeshPreset = 'head' | 'plane' | 'sphere' | 'box' | 'leePerrySmith'

export const createHairMeshParams = () => ({
  meshPreset: 'head' as MeshPreset,
  showModel: true,
  showHair: true,
  showHairMesh: false,
  showLightDir: false,
  hairColor: 'std_blond',
  shadowsExp: 0, // hairDensity = 10^shadowsExp * 10000
  lengthVar: 0.1,
  fuzz: { enabled: true, amount: 0.1, distribution: 0.8, exp: 0 },
  frizz: { enabled: true, amount: 0.02, freq: 1.0, exp: 0 },
  kink: { enabled: true, amount: 0.02, freqUV: 2.0, freqW: 1.0, stretch: 0.5, exp: 0 },
  clump: { enabled: true, percent: 0.9, res: 32, size: 0.0, noise: 1.0, freq: 1.0, variation: 0.1, exp: 0 },
  curl: { enabled: true, amount: 0.02, freq: 1.0, twists: 10.0, twistExp: 0.3, exp: 0 },
  // original defaults were objRot=2.5, lightRot=-0.5; with a static object the
  // world-space light rotation is lightRot+objRot
  light: { rotation: 2.0, tilt: -0.9, autoRotate: false },
  advanced: { renderMode: 0, hairCount: 10000, hairSegs: 32, hairWidth: 1.5 },
  edit: { enabled: false }
})

export type HairMeshParams = ReturnType<typeof createHairMeshParams>

const STYLE_UNIFORM_NAMES = [
  'lengthVar',
  'clumpSize',
  'clumpExp',
  'clumpVar',
  'clumpPercent',
  'clumpNoise',
  'clumpFreq',
  'curlAmount',
  'curlFreq',
  'curlTwists',
  'curlTwistExp',
  'curlExp',
  'frizzAmount',
  'frizzFreq',
  'frizzExp',
  'kinkAmount',
  'kinkFreqUV',
  'kinkFreqW',
  'kinkWScale',
  'kinkExp',
  'fuzzAmount',
  'fuzzDistrib',
  'fuzzExp'
] as const

export type StyleUniformName = (typeof STYLE_UNIFORM_NAMES)[number]
export type StyleUniforms = Record<StyleUniformName, { value: number }>

export const createStyleUniforms = () =>
  Object.fromEntries(STYLE_UNIFORM_NAMES.map((name) => [name, { value: 0 }])) as StyleUniforms

// original AddParamExp slider mapping
const expMap = (v: number) => 2.0002 / (1.0001 - v) - 1

const styleValuesOf = (p: HairMeshParams): Record<StyleUniformName, number> => ({
  lengthVar: p.lengthVar,
  fuzzAmount: p.fuzz.enabled ? p.fuzz.amount : 0,
  fuzzDistrib: expMap(p.fuzz.distribution),
  fuzzExp: expMap(p.fuzz.exp),
  frizzAmount: p.frizz.enabled ? p.frizz.amount : 0,
  frizzFreq: p.frizz.freq,
  frizzExp: expMap(p.frizz.exp),
  kinkAmount: p.kink.enabled ? p.kink.amount : 0,
  kinkFreqUV: p.kink.freqUV,
  kinkFreqW: p.kink.freqW,
  kinkWScale: p.kink.stretch,
  kinkExp: expMap(p.kink.exp),
  clumpPercent: p.clump.enabled ? p.clump.percent : 0,
  clumpSize: p.clump.size,
  clumpNoise: p.clump.noise,
  clumpFreq: p.clump.freq,
  clumpVar: p.clump.variation,
  clumpExp: expMap(p.clump.exp),
  curlAmount: p.curl.enabled ? p.curl.amount : 0,
  curlFreq: p.curl.freq,
  curlTwists: p.curl.twists * 2 * Math.PI,
  curlTwistExp: expMap(p.curl.twistExp),
  curlExp: expMap(p.curl.exp)
})

// port of the per-slider SetProgUniform calls
export const applyParamsToUniforms = (
  params: HairMeshParams,
  styleUniforms: StyleUniforms,
  hairDensity: { value: number }
) => {
  hairDensity.value = 10 ** params.shadowsExp * 10000
  const values = styleValuesOf(params)
  STYLE_UNIFORM_NAMES.forEach((name) => {
    styleUniforms[name].value = values[name]
  })
}
