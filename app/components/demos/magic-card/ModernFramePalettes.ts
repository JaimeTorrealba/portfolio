import type { MagicCard } from './MagicCardTypes'

// The modern frame's colours. Each palette is the frame's CSS variables plus its grain:
// the blue frame is stretched into watery streaks, the red one is a fine even speckle.
// Each grain is a light layer where the noise peaks and a dark one where it dips.

export type ModernFrameColor = NonNullable<MagicCard['color']>

interface FrameGrain {
  frequency: string
  light: string
  dark: string
}

interface ModernFramePalette {
  cssVars: Record<string, string>
  grain: FrameGrain
}

export const MODERN_FRAME_PALETTES: Record<ModernFrameColor, ModernFramePalette> = {
  blue: {
    cssVars: {
      '--frame-light': '#2c90d6',
      '--frame-mid': '#1670b6',
      '--frame-deep': '#1b7cc2',
      '--frame-edge': '#0b4a82',
      '--pale-top': '#dce8f1',
      '--pale-bottom': '#bccfdd',
      '--pale-box': '#d7e4ef',
      '--pale-shade': '#7f9db3',
      '--pt-border': '#8fb1ca',
      '--bar-outline': '#0f2b44',
      '--art-outline': '#0a2f52',
      '--box-outline': '#0e3b64'
    },
    grain: {
      frequency: '0.006 0.032',
      light: '0 0 0 0 0.78  0 0 0 0 0.92  0 0 0 0 1  1.9 0 0 0 -0.9',
      dark: '0 0 0 0 0.02  0 0 0 0 0.22  0 0 0 0 0.45  -1.9 0 0 0 0.8'
    }
  },
  red: {
    cssVars: {
      '--frame-light': '#d4432f',
      '--frame-mid': '#b82c22',
      '--frame-deep': '#c33a2b',
      '--frame-edge': '#6e1510',
      '--pale-top': '#f8e8e0',
      '--pale-bottom': '#e8c4b6',
      '--pale-box': '#f4e2d9',
      '--pale-shade': '#b98474',
      '--pt-border': '#d9a898',
      '--bar-outline': '#4a120d',
      '--art-outline': '#4a120d',
      '--box-outline': '#5a1a12'
    },
    grain: {
      frequency: '0.05 0.05',
      light: '0 0 0 0 1  0 0 0 0 0.86  0 0 0 0 0.82  2.6 0 0 0 -1.5',
      dark: '0 0 0 0 0.35  0 0 0 0 0.04  0 0 0 0 0.03  -2.2 0 0 0 0.85'
    }
  }
}

// Finer, fainter mottle for the pale title, type and text boxes, the same on every colour.
export const PALE_GRAIN = '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.5 0 0 0 -0.6'
