// Moving specular highlight: a CSS radial gradient clipped to part of the art (the
// button's face), following the pointer through --lx / --ly. Pure CSS on
// its own element: it never touches the SVG, so moving it never re-runs a filter.
// Off under reduced motion (the OS setting or the settings menu's Pause option);
// red-button.css also hides it if motion is paused later.
import { prefersReducedMotion } from '@/utils/motion'
import { serializeCommands } from './rectWalker'
import type { PathCommand } from './redButtonTypes'

// clip-path: path() is resolved against the overlay's own box, which starts at -overflow.
// Several command lists are joined into one even-odd path (outer + inner = a band).
export const buildShineClipPath = (commandLists: PathCommand[][], overflow: number) =>
  `path(evenodd, "${commandLists.map((commands) => serializeCommands(commands, overflow, overflow)).join('')}")`

export const supportsShine = () =>
  CSS.supports('clip-path', 'path("M0 0Z")') && !prefersReducedMotion()

export const createShine = (hostElement: HTMLElement, className: string) => {
  const shineElement = document.createElement('span')
  shineElement.className = className
  shineElement.setAttribute('aria-hidden', 'true')
  let frameRequest = 0
  let pointer: PointerEvent | null = null

  // One style write per frame at most, however fast pointermove fires.
  const applyPointer = () => {
    frameRequest = 0
    if (!pointer) return
    const box = hostElement.getBoundingClientRect()
    hostElement.style.setProperty('--lx', ((pointer.clientX - box.left) / box.width).toFixed(3))
    hostElement.style.setProperty('--ly', ((pointer.clientY - box.top) / box.height).toFixed(3))
  }
  const onPointerMove = (event: PointerEvent) => {
    pointer = event
    if (!frameRequest) frameRequest = requestAnimationFrame(applyPointer)
  }
  hostElement.addEventListener('pointermove', onPointerMove, { passive: true })

  return {
    element: shineElement,
    setClipPath: (clipPath: string) => {
      shineElement.style.clipPath = clipPath
    },
    destroy: ({ keepDom = false }: { keepDom?: boolean } = {}) => {
      cancelAnimationFrame(frameRequest)
      hostElement.removeEventListener('pointermove', onPointerMove)
      if (keepDom) return
      shineElement.remove()
      hostElement.style.removeProperty('--lx')
      hostElement.style.removeProperty('--ly')
    }
  }
}
