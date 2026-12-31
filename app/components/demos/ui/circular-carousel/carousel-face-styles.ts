import type { ComputedRef, CSSProperties } from 'vue'
import type { Tile } from './carousel-types'

interface FaceGeometry {
  axis: ComputedRef<'x' | 'y'>
  cardW: ComputedRef<number>
  cardH: ComputedRef<number>
  along: ComputedRef<number>
}

// Each card is cut into strips ("tiles") so it can bend around the ring. These build the
// inline styles for one strip: its box, its rounded frame, and the photo offset inside it.
export const createFaceStyles = ({ axis, cardW, cardH, along }: FaceGeometry) => {
  const tileStyle = (tile: Tile, back: boolean): CSSProperties => {
    const size = tile.size
    const flip = axis.value === 'x' ? ' rotateX(180deg)' : ' rotateY(180deg)'
    const box =
      axis.value === 'x'
        ? { left: `${-cardW.value / 2}px`, top: `${-size / 2}px`, width: `${cardW.value}px`, height: `${size}px` }
        : { left: `${-size / 2}px`, top: `${-cardH.value / 2}px`, width: `${size}px`, height: `${cardH.value}px` }
    return { ...box, transform: tile.move + (back ? flip : '') }
  }

  const frameStyle = (tile: Tile, back: boolean): CSSProperties => {
    const strip = back ? tile.total - 1 - tile.index : tile.index
    const first = strip === 0
    const last = strip === tile.total - 1
    const r = 'var(--cc-radius)'
    const frameRadius =
      axis.value === 'x'
        ? `${first ? r : 0} ${first ? r : 0} ${last ? r : 0} ${last ? r : 0}`
        : `${first ? r : 0} ${last ? r : 0} ${last ? r : 0} ${first ? r : 0}`
    return { height: `${axis.value === 'x' ? tile.size : cardH.value}px`, borderRadius: frameRadius }
  }

  const photoStyle = (tile: Tile, back: boolean): CSSProperties => {
    const offset = back ? along.value - tile.end : tile.start
    return axis.value === 'x'
      ? { left: '0px', top: `${-offset}px`, width: `${cardW.value}px`, height: `${cardH.value}px` }
      : { left: `${-offset}px`, top: '0px', width: `${cardW.value}px`, height: `${cardH.value}px` }
  }

  return { tileStyle, frameStyle, photoStyle }
}
