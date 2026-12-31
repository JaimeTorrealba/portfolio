import { VERTEX_SHADER } from './PostShaders'
import type { GlProgram, RenderTarget } from './GridScanTypes'

const compileShader = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
  gl.deleteShader(shader)
  return null
}

const collectUniforms = (gl: WebGL2RenderingContext, program: WebGLProgram) => {
  const uniforms: Record<string, WebGLUniformLocation | null> = {}
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i)
    if (!info) continue
    const name = info.name.replace(/\[0\]$/, '')
    uniforms[name] = gl.getUniformLocation(program, name)
  }
  return uniforms
}

// Links a fragment shader with the shared fullscreen-triangle vertex shader.
export const linkFullscreenProgram = (gl: WebGL2RenderingContext, fragmentSource: string): GlProgram | null => {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) return null
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  return { program, uniforms: collectUniforms(gl, program) }
}

export const createRenderTarget = (gl: WebGL2RenderingContext): RenderTarget => {
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return { texture, width: 0, height: 0 }
}

export const resizeRenderTarget = (gl: WebGL2RenderingContext, target: RenderTarget, width: number, height: number) => {
  if (target.width === width && target.height === height) return
  target.width = width
  target.height = height
  gl.bindTexture(gl.TEXTURE_2D, target.texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
}

// Turns any CSS colour string into [r, g, b] in 0–1 by painting it on a 1×1 canvas.
export const createCssColorParser = () => {
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const colorCache = new Map<string, number[]>()
  return (value: string): number[] => {
    const key = String(value)
    const cached = colorCache.get(key)
    if (cached) return cached
    let rgb = [1, 1, 1]
    if (probe) {
      probe.clearRect(0, 0, 1, 1)
      probe.fillStyle = '#000000'
      probe.fillStyle = key
      probe.fillRect(0, 0, 1, 1)
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
      rgb = [r / 255, g / 255, b / 255]
    }
    colorCache.set(key, rgb)
    return rgb
  }
}
