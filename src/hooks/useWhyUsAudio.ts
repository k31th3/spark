import { useCallback, useEffect, useMemo, useRef } from 'react'
import { WhyUsMusic } from '@/assets/WhyUs'
import type { RevealCardClock } from '@/components/RevealCard/RevealCard.types'

/* =========================================================
   WHY US AUDIO
========================================================= */

const MUSIC_VOLUME = 0.15

export function useWhyUsAudio() {
  const musicRef = useRef<HTMLAudioElement | null>(null)
  const voiceRef = useRef<HTMLAudioElement | null>(null)
  const warmRef = useRef<Map<string, HTMLAudioElement>>(new Map())

  const runRef = useRef(0)

  const getMusic = useCallback(() => {
    if (!musicRef.current) {
      const music = new Audio(WhyUsMusic)
      music.loop = true
      music.preload = 'auto'
      music.volume = MUSIC_VOLUME
      musicRef.current = music
    }

    return musicRef.current
  }, [])

  const preload = useCallback(
    (audio: Array<string | string[] | undefined>) => {
      getMusic()

      for (const src of audio.flat()) {
        if (!src || warmRef.current.has(src)) continue

        const element = new Audio()
        element.preload = 'auto'
        element.src = src
        warmRef.current.set(src, element)
      }
    },
    [getMusic]
  )

  const play = useCallback(
    (audio: string | string[]) => {
      const sources = Array.isArray(audio) ? audio : [audio]
      const run = ++runRef.current

      const music = getMusic()

      if (!voiceRef.current) {
        voiceRef.current = new Audio()
        voiceRef.current.preload = 'auto'
      }

      const voice = voiceRef.current
      let index = 0

      const next = () => {
        if (run !== runRef.current) return

        if (index >= sources.length) {
          music.pause()
          return
        }

        voice.src = sources[index++]
        void voice.play().catch(() => {})
      }

      voice.pause()
      voice.onended = next

      void music.play().catch(() => {})
      next()
    },
    [getMusic]
  )

  const stop = useCallback(() => {
    runRef.current += 1
    voiceRef.current?.pause()
    musicRef.current?.pause()
  }, [])

  const clock = useMemo<RevealCardClock>(
    () => ({
      getTime: () => voiceRef.current?.currentTime ?? 0,
      seek: (seconds) => {
        if (voiceRef.current) {
          voiceRef.current.currentTime = Math.max(0, seconds)
        }
      },
      isPlaying: () => !!voiceRef.current && !voiceRef.current.paused,
      hasEnded: () => !!voiceRef.current && voiceRef.current.ended,
    }),
    []
  )

  useEffect(() => stop, [stop])

  return { play, stop, preload, clock }
}