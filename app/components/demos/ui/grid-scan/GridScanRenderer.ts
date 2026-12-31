import type { ComputedRef } from 'vue'
import { createCssColorParser, createRenderTarget, linkFullscreenProgram, resizeRenderTarget } from './GlHelpers'
import { BLUR_SHADER, COMPOSITE_SHADER, DOWN_SHADER } from './PostShaders'
import { ROOM_SHADER } from './RoomShader'
import type { ScanScene } from './GridScanScene'
import type { GlProgram, GridScanSettings } from './GridScanTypes'

interface ScanRendererOptions {
  gl: WebGL2RenderingContext
  canvas: HTMLCanvasElement
  container: HTMLDivElement
  settings: ComputedRef<GridScanSettings>
  scanScene: ScanScene
}

const linkScanPrograms = (gl: WebGL2RenderingContext) => {
  const room = linkFullscreenProgram(gl, ROOM_SHADER)
  const down = linkFullscreenProgram(gl, DOWN_SHADER)
  const blur = linkFullscreenProgram(gl, BLUR_SHADER)
  const composite = linkFullscreenProgram(gl, COMPOSITE_SHADER)
  if (!room || !down || !blur || !composite) return null
  return { room, down, blur, composite }
}

const setRoomUniforms = (gl: WebGL2RenderingContext, room: GlProgram, s: GridScanSettings, options: ScanRendererOptions, parseColor: (value: string) => number[]) => {
  const { scene, measureRoom } = options.scanScene
  const { eye, scan, hover, view } = scene
  const { aspect, cx, cy, roomDepth } = measureRoom()
  const scanRgb = parseColor(s.scanColor)
  const ru = room.uniforms
  gl.uniform1f(ru.uAspect, aspect)
  gl.uniform1f(ru.uPixel, 1 / options.canvas.height)
  gl.uniform3f(ru.uEye, eye.x, eye.y, -eye.f)
  gl.uniform1f(ru.uDepth, roomDepth)
  gl.uniform3f(ru.uCell, cx, cy, cy)
  gl.uniform1f(ru.uThick, s.thickness * view.ratio * 0.5)
  gl.uniform1f(ru.uDot, 1.8 * view.ratio)
  gl.uniform1i(ru.uStyle, s.style)
  gl.uniform3fv(ru.uLineColor, parseColor(s.linesColor))
  gl.uniform3fv(ru.uScanColor, scanRgb)
  gl.uniform3fv(ru.uCoreColor, s.lightMode ? scanRgb : scanRgb.map((c) => c + (1 - c) * 0.65))
  gl.uniform1f(ru.uFade, s.depthFade)
  gl.uniform1f(ru.uScanZ, scan.z)
  gl.uniform1f(ru.uScanDir, scan.dir)
  gl.uniform1f(ru.uScanAlpha, scan.alpha)
  gl.uniform1f(ru.uScanWidth, 0.006 * s.scanWidth)
  gl.uniform1f(ru.uTrail, 0.04 + s.trail * 1.1)
  gl.uniform1f(ru.uReveal, scene.introClock < 1 ? scan.z + 0.05 : 1e4)
  gl.uniform1f(ru.uPoints, s.points ? 1 : 0)
  gl.uniform1f(ru.uReflect, s.reflection)
  gl.uniform1f(ru.uHaze, s.lightMode ? 0.03 : 0.05)
  gl.uniform1f(ru.uShade, s.shading)
  gl.uniform1f(ru.uLight, s.lightMode ? 1 : 0)
  gl.uniform4fv(ru.uPing, scene.pingData)
  gl.uniform1fv(ru.uPingAlpha, scene.pingAlpha)
  gl.uniform4f(ru.uHover, hover.x, hover.y, hover.z, hover.strength)
  gl.uniform1f(ru.uTime, scene.time)
}

// Owns the WebGL resources: draws the room into colour + glow targets, blurs the glow at
// quarter resolution, and composites both onto the canvas.
export const createScanRenderer = (options: ScanRendererOptions) => {
  const { gl, canvas, container, settings, scanScene } = options
  const programs = linkScanPrograms(gl)
  if (!programs) return null
  const { room, down, blur, composite } = programs
  const parseColor = createCssColorParser()
  const vao = gl.createVertexArray()
  const sceneTarget = createRenderTarget(gl)
  const lightTarget = createRenderTarget(gl)
  const bloomA = createRenderTarget(gl)
  const bloomB = createRenderTarget(gl)
  const sceneBuffer = gl.createFramebuffer()
  const bloomBufferA = gl.createFramebuffer()
  const bloomBufferB = gl.createFramebuffer()

  const resize = () => {
    const { view } = scanScene.scene
    view.width = Math.max(1, container.clientWidth)
    view.height = Math.max(1, container.clientHeight)
    view.ratio = Math.min(settings.value.dpr || window.devicePixelRatio || 1, 2)
    canvas.width = Math.max(1, Math.round(view.width * view.ratio))
    canvas.height = Math.max(1, Math.round(view.height * view.ratio))
    resizeRenderTarget(gl, sceneTarget, canvas.width, canvas.height)
    resizeRenderTarget(gl, lightTarget, canvas.width, canvas.height)
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneBuffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTarget.texture, 0)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, lightTarget.texture, 0)
    const bw = Math.max(1, Math.round(canvas.width / 4))
    const bh = Math.max(1, Math.round(canvas.height / 4))
    resizeRenderTarget(gl, bloomA, bw, bh)
    resizeRenderTarget(gl, bloomB, bw, bh)
    gl.bindFramebuffer(gl.FRAMEBUFFER, bloomBufferA)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bloomA.texture, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, bloomBufferB)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bloomB.texture, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  const drawRoom = (s: GridScanSettings) => {
    gl.bindVertexArray(vao)
    gl.disable(gl.BLEND)
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneBuffer)
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1])
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(room.program)
    setRoomUniforms(gl, room, s, options, parseColor)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const drawBloom = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, bloomBufferA)
    gl.viewport(0, 0, bloomA.width, bloomA.height)
    gl.useProgram(down.program)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, lightTarget.texture)
    gl.uniform1i(down.uniforms.uSource, 0)
    gl.uniform2f(down.uniforms.uTexel, 1 / lightTarget.width, 1 / lightTarget.height)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    const spread = (2.2 * scanScene.scene.view.ratio) / 2
    gl.useProgram(blur.program)
    gl.uniform1i(blur.uniforms.uSource, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, bloomBufferB)
    gl.bindTexture(gl.TEXTURE_2D, bloomA.texture)
    gl.uniform2f(blur.uniforms.uStep, spread / bloomA.width, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindFramebuffer(gl.FRAMEBUFFER, bloomBufferA)
    gl.bindTexture(gl.TEXTURE_2D, bloomB.texture)
    gl.uniform2f(blur.uniforms.uStep, 0, spread / bloomA.height)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const drawComposite = (s: GridScanSettings, glowing: boolean) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(composite.program)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, sceneTarget.texture)
    gl.uniform1i(composite.uniforms.uScene, 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, bloomA.texture)
    gl.uniform1i(composite.uniforms.uBloom, 1)
    gl.uniform1f(composite.uniforms.uGlow, glowing ? s.glow * (s.lightMode ? 0.8 : 1.6) : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.activeTexture(gl.TEXTURE0)
  }

  const draw = () => {
    const s = settings.value
    const glowing = s.glow > 0
    drawRoom(s)
    if (glowing) drawBloom()
    drawComposite(s, glowing)
  }

  const dispose = () => {
    ;[sceneTarget, lightTarget, bloomA, bloomB].forEach((target) => gl.deleteTexture(target.texture))
    ;[sceneBuffer, bloomBufferA, bloomBufferB].forEach((buffer) => gl.deleteFramebuffer(buffer))
    gl.deleteVertexArray(vao)
    ;[room, down, blur, composite].forEach((item) => gl.deleteProgram(item.program))
    if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  return { resize, draw, dispose }
}
