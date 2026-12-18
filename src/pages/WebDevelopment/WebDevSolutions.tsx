import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { useLenis } from 'lenis/react'

import { Reveal, Section, Wrapper } from '@/components'

import DemoButtons from './DemoButtons'
import { SOLUTIONS, SOLUTION_CARDS } from './WebDevelopment.config'
import styles from './WebDevelopment.module.css'

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value))

const PINNED_QUERY = '(prefers-reduced-motion: no-preference)'

const COMMIT = 0.2

const SNAP_DELAY = 80

const SNAP_DURATION = 0.5

function WebDevSolutions() {
  const lenis = useLenis()

  const trackRef = useRef<HTMLDivElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const cardsRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const track = trackRef.current
    const pin = pinRef.current
    const cards = cardsRef.current
    if (!track || !pin || !cards) return

    const query = window.matchMedia(PINNED_QUERY)
    const last = SOLUTION_CARDS.length - 1

    let frame = 0
    let timer = 0
    let current = -1
    let direction = 1
    let lastY = window.scrollY

    const measure = () => {
      const rect = track.getBoundingClientRect()

      return {
        rect,
        scrollable: rect.height - pin.offsetHeight,
        top: window.scrollY + rect.top,
      }
    }

    const update = () => {
      frame = 0

      if (!query.matches) return

      const { rect, scrollable } = measure()
      if (scrollable <= 0) return

      const progress = clamp(-rect.top / scrollable)

      const biased = progress * last + direction * (0.5 - COMMIT)
      const index = clamp(Math.round(biased), 0, last)

      if (index === current) return

      current = index
      cards.style.setProperty('--active', String(index))
    }

    const snap = () => {
      if (!query.matches || current < 0) return

      const { rect, scrollable, top } = measure()
      if (scrollable <= 0) return

      const into = -rect.top

      if (into < 0 || into > scrollable) return

      const target = top + (current / last) * scrollable

      if (Math.abs(window.scrollY - target) < 2) return

      if (lenis) {
        lenis.scrollTo(target, { duration: SNAP_DURATION })
      } else {
        window.scrollTo({ top: target, behavior: 'smooth' })
      }
    }

    const onScroll = () => {
      const y = window.scrollY

      if (y !== lastY) {
        direction = y > lastY ? 1 : -1
        lastY = y
      }

      if (!frame) frame = requestAnimationFrame(update)

      window.clearTimeout(timer)
      timer = window.setTimeout(snap, SNAP_DELAY)
    }

    onScroll()

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    query.addEventListener('change', onScroll)

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)

      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      query.removeEventListener('change', onScroll)
    }
  }, [lenis])

  return (
    <Section
      id="web-solutions"
      aria-labelledby="solutions-heading"
      spacing="none"
      className={`${styles.section} ${styles.solutionsSection}`}
    >
      <div
        ref={trackRef}
        className={styles.track}
        style={{ '--count': SOLUTION_CARDS.length } as CSSProperties}
      >
        <div ref={pinRef} className={styles.pin}>
          <Wrapper.Body className={styles.container}>
            <div className={styles.solutions}>
              <div className={styles.solutionsText}>
                <Reveal variant="slide">
                  <h2 id="solutions-heading" className={styles.h2}>
                    {SOLUTIONS.title}
                  </h2>
                </Reveal>

                <Reveal variant="slide" delay={100}>
                  <p className={styles.lead}>{SOLUTIONS.subtitle}</p>
                </Reveal>

                <Reveal variant="fade" delay={200}>
                  <DemoButtons />
                </Reveal>
              </div>

              <ol ref={cardsRef} role="list" className={styles.cards}>
                {SOLUTION_CARDS.map(({ title, text, icon: CardIcon }, index) => (
                  <li
                    key={title}
                    className={styles.cardSlot}
                    style={{ '--i': index } as CSSProperties}
                  >
                    <article className={styles.card}>
                      <div className={styles.cardTop}>
                        <span className={styles.cardIndex}>
                          ({String(index + 1).padStart(2, '0')})
                        </span>
                        <span aria-hidden="true" className={styles.cardDot} />
                      </div>

                      <span aria-hidden="true" className={styles.cardTile}>
                        <CardIcon size={22} />
                      </span>

                      <h3 className={styles.cardTitle}>{title}</h3>
                      <p className={styles.cardText}>{text}</p>
                    </article>
                  </li>
                ))}
              </ol>
            </div>
          </Wrapper.Body>
        </div>
      </div>
    </Section>
  )
}

export default WebDevSolutions;