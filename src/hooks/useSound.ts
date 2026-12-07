import { Howl } from 'howler'
import { useCallback, useEffect, useRef, useState } from 'react'

export const DEFAULT_VOLUME = 0.5
const FADE_MS = 150

interface UseSoundOptions {
  initialLoop?: boolean
}

/**
 * Owns one Howl instance and exposes play/pause/stop with short fades,
 * plus loop, volume and playback progress (0–1).
 */
export function useSound(src: string, { initialLoop = false }: UseSoundOptions = {}) {
  const howlRef = useRef<Howl | null>(null)
  // Howler sound id. Reusing it makes play() resume after pause instead of starting a new instance.
  const soundIdRef = useRef<number | undefined>(undefined)
  const fadeTimerRef = useRef<number | undefined>(undefined)

  const [isPlaying, setIsPlaying] = useState(false)
  const [loop, setLoopState] = useState(initialLoop)
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME)
  const [progress, setProgress] = useState(0)

  // Latest values for use inside callbacks and the Howl constructor without re-creating them.
  const loopRef = useRef(loop)
  const volumeRef = useRef(volume)

  useEffect(() => {
    const howl = new Howl({
      src: [src],
      loop: loopRef.current,
      volume: volumeRef.current,
      onend: () => {
        if (!howl.loop()) {
          setIsPlaying(false)
          setProgress(0)
        }
      },
    })
    howlRef.current = howl
    return () => {
      window.clearTimeout(fadeTimerRef.current)
      howl.unload()
      howlRef.current = null
      soundIdRef.current = undefined
    }
  }, [src])

  // Poll the playhead only while playing; the loop stops on pause/stop/unmount.
  useEffect(() => {
    if (!isPlaying) return
    let frame = 0
    const tick = () => {
      const howl = howlRef.current
      const id = soundIdRef.current
      if (howl && id !== undefined) {
        const duration = howl.duration(id)
        const position = howl.seek(id)
        if (duration > 0 && typeof position === 'number') setProgress(position / duration)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [isPlaying])

  /** Fades out, then runs `finish` once the fade is done. */
  const fadeOutThen = useCallback((finish: (howl: Howl, id: number) => void) => {
    const howl = howlRef.current
    const id = soundIdRef.current
    if (!howl || id === undefined) return
    window.clearTimeout(fadeTimerRef.current)
    howl.fade(howl.volume(id) as number, 0, FADE_MS, id)
    fadeTimerRef.current = window.setTimeout(() => finish(howl, id), FADE_MS)
  }, [])

  const play = useCallback(() => {
    const howl = howlRef.current
    if (!howl) return
    // Cancel a pending fade-out so it doesn't pause us right after starting.
    window.clearTimeout(fadeTimerRef.current)
    const id = howl.play(soundIdRef.current)
    soundIdRef.current = id
    howl.fade(0, volumeRef.current, FADE_MS, id)
    setIsPlaying(true)
  }, [])

  const pause = useCallback(() => {
    const howl = howlRef.current
    const id = soundIdRef.current
    if (!howl || id === undefined || !howl.playing(id)) return
    fadeOutThen((h, soundId) => {
      h.pause(soundId)
      setIsPlaying(false)
    })
  }, [fadeOutThen])

  const stop = useCallback(() => {
    const howl = howlRef.current
    const id = soundIdRef.current
    const reset = () => {
      setIsPlaying(false)
      setProgress(0)
    }
    if (howl && id !== undefined && howl.playing(id)) {
      fadeOutThen((h, soundId) => {
        h.stop(soundId)
        reset()
      })
    } else {
      window.clearTimeout(fadeTimerRef.current)
      howl?.stop()
      reset()
    }
  }, [fadeOutThen])

  const setLoop = useCallback((value: boolean) => {
    loopRef.current = value
    setLoopState(value)
    howlRef.current?.loop(value)
  }, [])

  const setVolume = useCallback((value: number) => {
    volumeRef.current = value
    setVolumeState(value)
    const howl = howlRef.current
    const id = soundIdRef.current
    if (howl && id !== undefined) howl.volume(value, id)
    else howl?.volume(value)
  }, [])

  return { isPlaying, loop, volume, progress, play, pause, stop, setLoop, setVolume }
}
