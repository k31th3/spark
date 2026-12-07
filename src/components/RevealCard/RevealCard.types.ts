/* =========================================================
   TEXT LINES
========================================================= */

export type RevealCardLine =
  | string
  | { text: string; tone?: 'strong' | 'accent' }

/* =========================================================
   VOICEOVER TIMING
========================================================= */

export type RevealCardTiming = {
  cues: number[]

  words?: number[][]
}

/* =========================================================
   VOICEOVER CLOCK
========================================================= */

export type RevealCardClock = {
  getTime: () => number

  seek: (seconds: number) => void

  isPlaying: () => boolean

  hasEnded: () => boolean
}

/* =========================================================
   PROPS
========================================================= */

export type RevealCardProps = {
  title: string
  lines: RevealCardLine[]

  image?: string
  imageAlt?: string

  timing?: RevealCardTiming

  clock?: RevealCardClock

  onNext?: () => void

  nextTitle?: string

  handoff?: boolean

  tone?: 'violet' | 'sunset'

  open: boolean
  onOpenChange: (open: boolean) => void

  className?: string
}