import { CanvasTexture, ClampToEdgeWrapping, LinearFilter } from 'three'

// The mist puff for components/Smoke.vue. Drawn as opaque greyscale on black and read
// from .r, which sidesteps any premultiplied alpha ambiguity in CanvasTexture. Same canvas
// approach as Moon.vue's glow sprite.
const PUFF_SIZE = 128

const drawPuffBlob = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number
) => {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
  g.addColorStop(0, 'rgba(255,255,255,' + alpha + ')')
  g.addColorStop(0.45, 'rgba(255,255,255,' + alpha * 0.35 + ')')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, PUFF_SIZE, PUFF_SIZE)
}

export const createSmokePuffTexture = () => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = PUFF_SIZE
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, PUFF_SIZE, PUFF_SIZE)

  // A single radial gradient reads as a soft ball; several offset ones added together
  // give the irregular edge that makes a flat quad read as vapour.
  ctx.globalCompositeOperation = 'lighter'
  const c = PUFF_SIZE / 2
  drawPuffBlob(ctx, c, c, c * 0.92, 0.2)
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.random() * 0.6
    const dist = c * (0.18 + Math.random() * 0.22)
    drawPuffBlob(
      ctx,
      c + Math.cos(angle) * dist,
      c + Math.sin(angle) * dist,
      c * (0.3 + Math.random() * 0.25),
      0.09
    )
  }

  const tex = new CanvasTexture(canvas)
  tex.minFilter = LinearFilter
  tex.magFilter = LinearFilter
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping
  tex.needsUpdate = true
  return tex
}
