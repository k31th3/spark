import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { CSSProperties, MouseEvent, RefObject } from 'react'
import { createPortal } from 'react-dom'
import { useLenis } from 'lenis/react'

import { useScrollLock } from '@/hooks/useScrollLock'
import { cn } from '@/lib/utils'

import ProgressiveBlur from '@/components/HomeWhyUs/ProgressiveBlur'
import type {
  RevealCardClock,
  RevealCardLine,
  RevealCardTiming,
} from '@/components/RevealCard/RevealCard.types'

import styles from './RevealStory.module.css'

/* =========================================================
   TIMING
========================================================= */

const EXPAND_MS = 750
const TEXT_MS = 300
const EXIT_MS = 320
const LEAD_MS = 250
const WORD_MS = 140
const HOLD_BASE = 800
const HOLD_PER_WORD = 35

const UNCOVER_LEAD_MS = 200

const START_DELAY_MS = EXPAND_MS - 250

const WORD_EARLY_MS = 90

const SYNC_EXIT_S = 0.2

const END_MARGIN_S = 0.05

const STALL_MS = 1500

const MIN_SLIDE_MS = 900

const WORD_FADE_MS = 300

const REVEAL_SHARE = 0.8

/* =========================================================
   CARD SHAPE
========================================================= */

const CARD_RADIUS = '1rem'

/* =========================================================
   TYPES
========================================================= */

type Zone = {
  top: number
  right: number
  bottom: number
  left: number
}

type Origin = {
  zone: Zone
  photo: string
}

type Word = {
  text: string
  i: number

  at?: number
}

type Slide = {
  rows: Word[][]
  tone?: 'strong' | 'accent'
  count: number

  duration: number

  wordMs: number
}

type RevealStoryProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  lines: RevealCardLine[]
  tone: 'violet' | 'sunset'

  image?: string

  timing?: RevealCardTiming

  clock?: RevealCardClock

  onNext?: () => void

  nextTitle?: string

  handoff?: boolean

  originRef: RefObject<HTMLElement | null>

  returnFocusRef: RefObject<HTMLElement | null>

  onCoveredChange?: (covered: boolean) => void
}

const FULL_ORIGIN: Origin = {
  zone: { top: 0, right: 0, bottom: 0, left: 0 },
  photo: 'none',
}

/* =========================================================
   HELPERS
========================================================= */

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

function buildSlides(
  lines: RevealCardLine[],
  timing: RevealCardTiming | undefined,
  startDelay: number
): Slide[] {
  const cues = timing?.cues

  return lines.map((line, n) => {
    const text = typeof line === 'string' ? line : line.text
    const tone = typeof line === 'string' ? undefined : line.tone

    const slideStart = n === 0 ? startDelay / 1000 : cues?.[n - 1]
    const spoken = timing?.words?.[n]

    let i = 0

    const rows = text.split('\n').map((row) =>
      row
        .split(/\s+/)
        .filter(Boolean)
        .map((word): Word => {
          const index = i++
          const said = spoken?.[index]

          const at =
            said !== undefined && slideStart !== undefined
              ? Math.max(0, (said - slideStart) * 1000 - WORD_EARLY_MS)
              : undefined

          return { text: word, i: index, at }
        })
    )

    let duration = LEAD_MS + i * WORD_MS + HOLD_BASE + i * HOLD_PER_WORD
    let wordMs = WORD_MS

    const lineEnd = cues?.[n]
    const lineStart = n === 0 ? 0 : cues?.[n - 1]

    if (lineEnd !== undefined && lineStart !== undefined) {
      const total = Math.max(
        MIN_SLIDE_MS,
        (lineEnd - lineStart) * 1000 - (n === 0 ? startDelay : 0)
      )

      duration = total - EXIT_MS

      wordMs = clamp(
        (total * REVEAL_SHARE - LEAD_MS - WORD_FADE_MS) / Math.max(i - 1, 1),
        50,
        400
      )
    }

    return { rows, tone, count: i, duration, wordMs }
  })
}

/* =========================================================
   REVEAL STORY
========================================================= */

function RevealStory({
  open,
  onOpenChange,
  title,
  lines,
  tone,
  image,
  timing,
  clock,
  onNext,
  nextTitle,
  handoff,
  originRef,
  returnFocusRef,
  onCoveredChange,
}: RevealStoryProps) {
  const lenis = useLenis()

  const stageRef = useRef<HTMLDivElement>(null)
  const skipRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  const [mounted, setMounted] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [index, setIndex] = useState(0)
  const [exiting, setExiting] = useState(false)
  const [lit, setLit] = useState(0)
  const [stalled, setStalled] = useState(false)
  const [origin, setOrigin] = useState<Origin>({
    zone: { top: 0, right: 0, bottom: 0, left: 0 },
    photo: 'none',
  })

  const slides = useMemo(
    () =>
      buildSlides(
        lines,
        timing,
        prefersReducedMotion() ? 0 : START_DELAY_MS
      ),
    [lines, timing]
  )
  const last = slides.length - 1

  const synced = Boolean(timing && clock) && !stalled

  const mountedRef = useRef(false)
  const onOpenChangeRef = useRef(onOpenChange)
  const onCoveredChangeRef = useRef(onCoveredChange)
  const onNextRef = useRef(onNext)
  const handoffRef = useRef(handoff)
  const lenisRef = useRef(lenis)

  useEffect(() => {
    mountedRef.current = mounted
    onOpenChangeRef.current = onOpenChange
    onCoveredChangeRef.current = onCoveredChange
    onNextRef.current = onNext
    handoffRef.current = handoff
    lenisRef.current = lenis
  })

  const close = useCallback(() => onOpenChangeRef.current(false), [])

  const finishStory = useCallback(() => {
    if (onNextRef.current) onNextRef.current()
    else onOpenChangeRef.current(false)
  }, [])

  const measure = useCallback((): Origin | null => {
    const element = originRef.current

    if (!element) return null

    const rect = element.getBoundingClientRect()
    const root = document.documentElement

    const vw = root.clientWidth
    const vh = root.clientHeight

    const zone: Zone = {
      top: rect.top,
      left: rect.left,
      right: vw - rect.right,
      bottom: vh - rect.bottom,
    }

    const dx = rect.left + rect.width / 2 - vw / 2
    const dy = rect.top + rect.height / 2 - vh / 2

    const img = element.querySelector('img')

    let scale = `scale(${rect.width / vw}, ${rect.height / vh})`

    if (image && img && img.naturalWidth && img.naturalHeight) {
      const cover = (w: number, h: number) =>
        Math.max(w / img.naturalWidth, h / img.naturalHeight)

      scale = `scale(${cover(rect.width, rect.height) / cover(vw, vh)})`
    }

    return { zone, photo: `translate(${dx}px, ${dy}px) ${scale}` }
  }, [originRef, image])

  /* =======================================================
     OPEN / CLOSE
  ======================================================= */

  useEffect(() => {
    if (open) {
      const chained = handoffRef.current

      const start = chained ? FULL_ORIGIN : measure()

      if (!start) return

      setOrigin(start)
      setIndex(0)
      setLit(0)
      setStalled(false)
      setExiting(false)
      setMounted(true)
      onCoveredChangeRef.current?.(true)

      if (prefersReducedMotion()) {
        setExpanded(true)
        setPlaying(true)
        return
      }

      if (chained) {
        setExpanded(true)

        const timer = window.setTimeout(
          () => setPlaying(true),
          START_DELAY_MS
        )

        return () => window.clearTimeout(timer)
      }

      let second = 0

      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setExpanded(true))
      })

      const timer = window.setTimeout(
        () => setPlaying(true),
        START_DELAY_MS
      )

      return () => {
        cancelAnimationFrame(first)
        cancelAnimationFrame(second)
        window.clearTimeout(timer)
      }
    }

    if (!mountedRef.current) return

    setPlaying(false)

    if (handoffRef.current) {
      setExpanded(false)
      setMounted(false)
      onCoveredChangeRef.current?.(false)
      return
    }

    const finish = () => {
      setMounted(false)
      onCoveredChangeRef.current?.(false)
      returnFocusRef.current?.focus({ preventScroll: true })
    }

    if (prefersReducedMotion()) {
      setExpanded(false)
      finish()
      return
    }

    const target = originRef.current

    if (target) {
      const rect = target.getBoundingClientRect()

      if (
        rect.bottom < 0 ||
        rect.top > document.documentElement.clientHeight
      ) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { immediate: true, force: true })
        } else {
          target.scrollIntoView({ block: 'center' })
        }
      }
    }

    const end = measure()

    if (end) setOrigin(end)

    const shrink = window.setTimeout(() => setExpanded(false), TEXT_MS)

    const uncover = window.setTimeout(
      () => onCoveredChangeRef.current?.(false),
      TEXT_MS + EXPAND_MS - UNCOVER_LEAD_MS
    )

    const done = window.setTimeout(finish, TEXT_MS + EXPAND_MS)

    return () => {
      window.clearTimeout(shrink)
      window.clearTimeout(uncover)
      window.clearTimeout(done)
    }
  }, [open, measure, returnFocusRef, originRef])

  useScrollLock(mounted)

  useEffect(() => {
    if (!mounted || !lenis) return

    lenis.stop()

    return () => lenis.start()
  }, [mounted, lenis])

  /* =======================================================
     AUTOPLAY: ONE SLIDE AT A TIME
  ======================================================= */

  useEffect(() => {
    if (!playing || synced) return

    const slide = slides[index]

    if (!slide) return

    const fade = window.setTimeout(() => setExiting(true), slide.duration)

    const next = window.setTimeout(() => {
      if (index >= last) {
        finishStory()
        return
      }

      setIndex(index + 1)
      setExiting(false)
    }, slide.duration + EXIT_MS)

    return () => {
      window.clearTimeout(fade)
      window.clearTimeout(next)
    }
  }, [playing, synced, index, slides, last, finishStory])

  /* =======================================================
     AUDIO-SYNCED PLAYBACK
  ======================================================= */

  useEffect(() => {
    if (!playing || !synced || !timing || !clock) return

    const { cues, words } = timing
    const began = performance.now()

    let frame = 0
    let shownIndex = -1
    let shownLit = -1
    let shownFade = false
    let finished = false

    const tick = () => {
      const t = clock.getTime()

      if (
        t === 0 &&
        !clock.isPlaying() &&
        performance.now() - began > STALL_MS
      ) {
        setStalled(true)
        return
      }

      if (clock.hasEnded() || t >= cues[last] - END_MARGIN_S) {
        if (!finished) {
          finished = true
          finishStory()
        }
        return
      }

      let n = 0
      while (n < last && t >= cues[n]) n++

      const spoken = words?.[n]
      let count = 999

      if (spoken) {
        count = 0

        while (
          count < spoken.length &&
          t >= spoken[count] - WORD_EARLY_MS / 1000
        ) {
          count++
        }
      }

      const fade = t >= cues[n] - SYNC_EXIT_S

      if (n !== shownIndex || count !== shownLit || fade !== shownFade) {
        shownIndex = n
        shownLit = count
        shownFade = fade

        setIndex(n)
        setLit(count)
        setExiting(fade)
      }

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [playing, synced, timing, clock, last, finishStory])

  useEffect(() => {
    if (playing) stageRef.current?.focus({ preventScroll: true })
  }, [playing])

  /* =======================================================
     MANUAL CONTROLS (TAP / ARROWS / ESCAPE)
  ======================================================= */

  const advance = useCallback(() => {
    if (!playing) return

    if (index >= last) {
      finishStory()
      return
    }

    if (synced && timing && clock) {
      clock.seek(timing.cues[index])
      return
    }

    setExiting(false)
    setIndex(index + 1)
  }, [playing, index, last, finishStory, synced, timing, clock])

  const back = useCallback(() => {
    if (!playing || index === 0) return

    if (synced && timing && clock) {
      clock.seek(index === 1 ? 0 : timing.cues[index - 2])
      return
    }

    setExiting(false)
    setIndex(index - 1)
  }, [playing, index, synced, timing, clock])

  useEffect(() => {
    if (!mounted) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        return
      }

      if (event.key === 'ArrowRight') {
        advance()
        return
      }

      if (event.key === 'ArrowLeft') {
        back()
        return
      }

      if (event.key === 'Tab') {
        event.preventDefault()

        const stops = (
          [stageRef.current, nextRef.current, skipRef.current] as Array<
            HTMLElement | null
          >
        ).filter((el): el is HTMLElement => el !== null)

        const at = stops.indexOf(document.activeElement as HTMLElement)
        const step = event.shiftKey ? -1 : 1

        stops[(at + step + stops.length) % stops.length]?.focus({
          preventScroll: true,
        })
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mounted, advance, back, close])

  const handleSkip = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    close()
  }

  const handleNext = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    onNext?.()
  }

  /* =======================================================
     RENDER
  ======================================================= */

  if (!mounted || typeof document === 'undefined') return null

  const slide = slides[index]

  const { zone } = origin

  const veilStyle = {
    '--veil-top': expanded ? '0px' : `${zone.top}px`,
    '--veil-right': expanded ? '0px' : `${zone.right}px`,
    '--veil-bottom': expanded ? '0px' : `${zone.bottom}px`,
    '--veil-left': expanded ? '0px' : `${zone.left}px`,
    '--veil-radius': expanded ? '0px' : CARD_RADIUS,
  } as CSSProperties

  const photoStyle: CSSProperties = {
    transform: expanded ? 'none' : origin.photo,
  }

  const zoneStyle: CSSProperties = {
    transform: expanded
      ? 'translateY(0px)'
      : `translateY(-${origin.zone.bottom}px)`,
  }

  return createPortal(
    <div
      className={styles.root}
      data-tone={tone}
      data-expanded={expanded}
      style={{ '--expand-ms': `${EXPAND_MS}ms` } as CSSProperties}
    >

      {/* ===== VEIL: THE CARD ITSELF, GROWING TO FILL THE SCREEN ===== */}

      <div
        aria-hidden="true"
        className={styles.veil}
        style={veilStyle}
      >

        <div
          className={cn(styles.photo, !image && styles.plain)}
          style={photoStyle}
        >
          {image && (
            <img
              src={image}
              alt=""
              draggable={false}
              decoding="async"
              className={styles.image}
            />
          )}
        </div>

        {/* ===== THE CARD'S BLUR BAND ===== */}

        <div className={styles.zone} style={zoneStyle}>
          <ProgressiveBlur />
        </div>

        {/* ===== FULL-SCREEN BLUR + TINT, FADING IN AS IT EXPANDS ===== */}

        <div className={styles.plate} />
      </div>

      {/* ===== STORY ===== */}

      <div
        ref={stageRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        data-visible={playing}
        data-lenis-prevent
        data-cursor-label={
          index >= last ? (onNext ? 'Next card' : 'Done') : 'Next'
        }
        onClick={advance}
        className={styles.stage}
        style={
          {
            '--word-ms': `${WORD_MS}ms`,
            '--lead': `${LEAD_MS}ms`,
          } as CSSProperties
        }
      >
        <div className={styles.top}>
          <div aria-hidden="true" className={styles.segments}>
            {slides.map((item, i) => (
              <span
                key={i}
                className={styles.segment}
                data-state={
                  i < index
                    ? 'done'
                    : i === index && playing
                      ? 'active'
                      : 'idle'
                }
                style={
                  { '--dur': `${item.duration + EXIT_MS}ms` } as CSSProperties
                }
              >
                <span className={styles.fill} />
              </span>
            ))}
          </div>

          <div className={styles.meta}>
            <span aria-hidden="true" className={styles.label}>
              ({title})
            </span>

            <div className={styles.actions}>
              <button
                ref={skipRef}
                type="button"
                aria-label="Close story"
                onClick={handleSkip}
                className={styles.close}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div aria-hidden="true" className={styles.body}>
          {slide && (
            <div
              key={index}
              className={styles.slide}
              data-exiting={exiting}
              data-synced={synced}
              style={{ '--word-ms': `${slide.wordMs}ms` } as CSSProperties}
            >
              <p
                className={cn(
                  styles.text,
                  slide.tone === 'strong' && styles.strong,
                  slide.tone === 'accent' && styles.accent
                )}
              >
                {slide.rows.map((row, rowIndex) => (
                  <Fragment key={rowIndex}>
                    {row.map((word, wordIndex) => (
                      <Fragment key={wordIndex}>
                        <span
                          className={styles.word}
                          data-lit={synced ? word.i < lit : undefined}
                          style={
                            {
                              '--i': word.i,
                              ...(word.at !== undefined && {
                                '--at': `${word.at}ms`,
                              }),
                            } as CSSProperties
                          }
                        >
                          {word.text}
                        </span>

                        {wordIndex < row.length - 1 && ' '}
                      </Fragment>
                    ))}

                    {rowIndex < slide.rows.length - 1 && <br />}
                  </Fragment>
                ))}
              </p>
            </div>
          )}
        </div>

        {/* ===== NEXT CARD (bottom right) ===== */}

        {onNext && (
          <div className={styles.bottom}>
            <button
              ref={nextRef}
              type="button"
              aria-label={nextTitle ? `Next card: ${nextTitle}` : 'Next card'}
              onClick={handleNext}
              className={styles.next}
            >
              Next
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        )}

        <div className={styles.sr}>
          {lines.map((line, i) => (
            <p key={i}>{typeof line === 'string' ? line : line.text}</p>
          ))}
        </div>
      </div>
    </div>,
    document.body
  )
}

export default RevealStory;