// TSL helpers for the grass blades (components/webgl/components/Grass.vue): hashing,
// gradient noise, easing, rotations and the blade's bezier spine.
import {
  bitAnd,
  bitOr,
  bitXor,
  cos,
  dot,
  floatBitsToUint,
  floor,
  fract,
  Fn,
  mat3,
  mix,
  pow,
  shiftRight,
  sin,
  uint,
  uintBitsToFloat,
  uvec2,
  vec2,
  vec3
} from 'three/tsl'
import type { Node } from 'three/webgpu'

// @types/three only types the bit operators and bitcasts on scalars; the runtime takes
// uvec2 too. Each shim calls the real function unchanged and states the type it returns.
type UVec2BitOperator = (a: Node<'uvec2'>, b: Node<'uvec2'>) => Node<'uvec2'>
const bitXorUVec2 = bitXor as unknown as UVec2BitOperator
const bitAndUVec2 = bitAnd as unknown as UVec2BitOperator
const bitOrUVec2 = bitOr as unknown as UVec2BitOperator
const shiftRightUVec2 = shiftRight as unknown as UVec2BitOperator
const floatToUintBits = (value: Node<'float'>) => floatBitsToUint(value) as unknown as Node<'uint'>
const uintToFloatBits = (value: Node<'uint'>) => uintBitsToFloat(value) as unknown as Node<'float'>

export const inverseLerp = Fn(([v, minValue, maxValue]: [Node<'float'>, Node<'float'>, Node<'float'>]) => {
  return v.sub(minValue).div(maxValue.sub(minValue))
})

export const remap = Fn(
  ([v, inMin, inMax, outMin, outMax]: [Node<'float'>, Node<'float'>, Node<'float'>, Node<'float'>, Node<'float'>]) => {
    const t = inverseLerp(v, inMin, inMax)
    return mix(outMin, outMax, t)
  }
)

export const murmurHash21 = Fn(([src]: [Node<'uint'>]) => {
  const M = uint(0x5bd1e995)
  const h0 = uvec2(uint(1190494759), uint(2147483647))
  let s = src.mul(M)
  s = bitXor(s, shiftRight(s, uint(24)))
  s = s.mul(M)

  let h: Node<'uvec2'> = h0.mul(M)
  h = bitXorUVec2(h, uvec2(s, s))
  h = bitXorUVec2(h, shiftRightUVec2(h, uvec2(uint(13), uint(13))))
  h = h.mul(M)
  h = bitXorUVec2(h, shiftRightUVec2(h, uvec2(uint(15), uint(15))))
  return h
})

export const hash = Fn(([p]: [Node<'vec3'>]) => {
  const p1 = vec3(
    dot(p, vec3(127.1, 311.7, 74.7)),
    dot(p, vec3(269.5, 183.3, 246.1)),
    dot(p, vec3(113.5, 271.9, 124.6))
  )

  return fract(sin(p1).mul(43758.5453123)).mul(2.0).sub(1.0)
})

export const hash21 = Fn(([src]: [Node<'float'>]) => {
  const h = murmurHash21(floatToUintBits(src))
  const mask = uvec2(uint(0x007fffff), uint(0x007fffff))
  const one = uvec2(uint(0x3f800000), uint(0x3f800000))
  const bits = bitOrUVec2(bitAndUVec2(h, mask), one)
  // One lane at a time: three r182's WebGL fallback only maps the scalar bitcast. On a
  // uvec2 it emits an undefined `bitcast_uvec2_vec2`, the vertex shader fails to compile,
  // and the grass is missing in every browser that falls back from WebGPU.
  return vec2(uintToFloatBits(bits.x), uintToFloatBits(bits.y)).sub(1.0)
})

export const noise = Fn(([p]: [Node<'vec3'>]) => {
  const i = floor(p)
  const f = fract(p)
  const u = f.mul(f).mul(vec3(3.0).sub(f.mul(2.0)))
  const corner = (x: number, y: number, z: number) => dot(hash(i.add(vec3(x, y, z))), f.sub(vec3(x, y, z)))

  const v000 = corner(0.0, 0.0, 0.0)
  const v100 = corner(1.0, 0.0, 0.0)
  const v010 = corner(0.0, 1.0, 0.0)
  const v110 = corner(1.0, 1.0, 0.0)
  const v001 = corner(0.0, 0.0, 1.0)
  const v101 = corner(1.0, 0.0, 1.0)
  const v011 = corner(0.0, 1.0, 1.0)
  const v111 = corner(1.0, 1.0, 1.0)

  const x00 = mix(v000, v100, u.x)
  const x10 = mix(v010, v110, u.x)
  const x01 = mix(v001, v101, u.x)
  const x11 = mix(v011, v111, u.x)
  const y0 = mix(x00, x10, u.y)
  const y1 = mix(x01, x11, u.y)

  return mix(y0, y1, u.z)
})

export const easeOut = Fn(([x, t]: [Node<'float'>, Node<'float'>]) => {
  return vec2(1.0, 0.0).x.sub(pow(vec2(1.0, 0.0).x.sub(x), t))
})

export const rotateY = Fn(([theta]: [Node<'float'>]) => {
  const c = cos(theta)
  const s = sin(theta)
  return mat3(vec3(c, 0.0, s), vec3(0.0, 1.0, 0.0), vec3(s.negate(), 0.0, c))
})

export const rotateAxis = Fn(([axis, angle]: [Node<'vec3'>, Node<'float'>]) => {
  const s = sin(angle)
  const c = cos(angle)
  const oc = vec2(1.0, 0.0).x.sub(c)

  return mat3(
    vec3(
      oc.mul(axis.x).mul(axis.x).add(c),
      oc.mul(axis.x).mul(axis.y).sub(axis.z.mul(s)),
      oc.mul(axis.z).mul(axis.x).add(axis.y.mul(s))
    ),
    vec3(
      oc.mul(axis.x).mul(axis.y).add(axis.z.mul(s)),
      oc.mul(axis.y).mul(axis.y).add(c),
      oc.mul(axis.y).mul(axis.z).sub(axis.x.mul(s))
    ),
    vec3(
      oc.mul(axis.z).mul(axis.x).sub(axis.y.mul(s)),
      oc.mul(axis.y).mul(axis.z).add(axis.x.mul(s)),
      oc.mul(axis.z).mul(axis.z).add(c)
    )
  )
})

export const bezier = Fn(
  ([P0, P1, P2, P3, t]: [Node<'vec3'>, Node<'vec3'>, Node<'vec3'>, Node<'vec3'>, Node<'float'>]) => {
    const one = vec2(1.0, 0.0).x
    const omt = one.sub(t)
    return P0.mul(omt.mul(omt).mul(omt))
      .add(P1.mul(3.0).mul(omt.mul(omt)).mul(t))
      .add(P2.mul(3.0).mul(omt).mul(t.mul(t)))
      .add(P3.mul(t.mul(t).mul(t)))
  }
)
