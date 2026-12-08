import { Howl } from 'howler'
import { useCallback, useEffect, useRef, useState } from 'react'

export const DEFAULT_VOLUME = 0.5
const FADE_MS = 150
// Short ramp for manual volume changes, so jumps never click.
const SMOOTH_MS = 60

// Ducking ("sidechain"): when another sound starts in solo mode, playing sounds dip,
// hold, then slowly come back to their own volume. Depth/hold/release are set by the knobs.
export const DUCK_ATTACK_MS = 300

/** Depth knob positions, left to right. `factor`: ducked volume = own volume * factor. */
export const DUCK_DEPTHS = [
  { label: 'Soft', factor: 0.25 },
  { label: 'Hard', factor: 0.05 },
  { label: 'Full', factor: 0 },
] as const
export const DEFAULT_DUCK_DEPTH = 1 // Hard

export interface DuckOptions {
  /** Ducked volume = own volume * factor. */
  factor: number
  holdMs: number
  releaseMs: number
}

export const DEFAULT_DUCK: DuckOptions = {
  factor: DUCK_DEPTHS[DEFAULT_DUCK_DEPTH].factor,
  holdMs: 5000,
  releaseMs: 5000,
}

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
  // Pending "start release" timeout while ducked.
  const duckTimerRef = useRef<number | undefined>(undefined)
  // Seek position (0–1) chosen before the first play, when there's no sound id yet.
  const pendingSeekRef = useRef<number | null>(null)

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
      window.clearTimeout(duckTimerRef.current)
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

  /** Cancels a pending duck release; manual actions (volume, play, pause, …) take over. */
  const cancelDuck = useCallback(() => {
    window.clearTimeout(duckTimerRef.current)
    duckTimerRef.current = undefined
  }, [])

  /**
   * Dip to `factor` of the current volume, hold, then fade back up to the volume
   * slider's value. Only affects the Howl's volume, never the slider state, so the
   * original level is always `volumeRef`. Calling again while ducked restarts the hold.
   */
  const duck = useCallback(
    ({ factor, holdMs, releaseMs }: DuckOptions = DEFAULT_DUCK) => {
      const howl = howlRef.current
      const id = soundIdRef.current
      if (!howl || id === undefined || !howl.playing(id)) return
      cancelDuck()
      howl.fade(howl.volume(id) as number, volumeRef.current * factor, DUCK_ATTACK_MS, id)
      duckTimerRef.current = window.setTimeout(() => {
        duckTimerRef.current = undefined
        const h = howlRef.current
        if (!h || !h.playing(id)) return
        h.fade(h.volume(id) as number, volumeRef.current, releaseMs, id)
      }, DUCK_ATTACK_MS + holdMs)
    },
    [cancelDuck],
  )

  /** Fades out, then runs `finish` once the fade is done. */
  const fadeOutThen = useCallback((finish: (howl: Howl, id: number) => void) => {
    const howl = howlRef.current
    const id = soundIdRef.current
    if (!howl || id === undefined) return
    window.clearTimeout(fadeTimerRef.current)
    howl.fade(howl.volume(id) as number, 0, FADE_MS, id)
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = undefined
      finish(howl, id)
    }, FADE_MS)
  }, [])

  const play = useCallback(() => {
    const howl = howlRef.current
    if (!howl) return
    // Cancel a pending fade-out so it doesn't pause us right after starting.
    window.clearTimeout(fadeTimerRef.current)
    fadeTimerRef.current = undefined
    cancelDuck()
    const id = howl.play(soundIdRef.current)
    soundIdRef.current = id
    const pending = pendingSeekRef.current
    if (pending !== null) {
      pendingSeekRef.current = null
      // Must happen before fade(): seeking a playing sound pauses it internally, which cancels fades.
      howl.seek(pending * howl.duration(), id)
    }
    howl.fade(0, volumeRef.current, FADE_MS, id)
    setIsPlaying(true)
  }, [cancelDuck])

  const pause = useCallback(() => {
    const howl = howlRef.current
    const id = soundIdRef.current
    if (!howl || id === undefined || !howl.playing(id)) return
    cancelDuck()
    fadeOutThen((h, soundId) => {
      h.pause(soundId)
      setIsPlaying(false)
    })
  }, [fadeOutThen, cancelDuck])

  const stop = useCallback(() => {
    const howl = howlRef.current
    const id = soundIdRef.current
    pendingSeekRef.current = null
    cancelDuck()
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
      fadeTimerRef.current = undefined
      howl?.stop()
      reset()
    }
  }, [fadeOutThen, cancelDuck])

  /** Jump to a position (0–1). Ignored until the file has loaded (duration unknown). */
  const seek = useCallback(
    (fraction: number) => {
      const howl = howlRef.current
      if (!howl || howl.state() !== 'loaded') return
      const value = Math.min(1, Math.max(0, fraction))
      setProgress(value)
      const id = soundIdRef.current
      if (id === undefined) {
        pendingSeekRef.current = value
        return
      }
      const wasPlaying = howl.playing(id)
      howl.seek(value * howl.duration(), id)
      // Seeking interrupts any running fade (fade-in or duck); ramp to the set volume.
      if (wasPlaying) {
        cancelDuck()
        howl.fade(howl.volume(id) as number, volumeRef.current, SMOOTH_MS, id)
      }
    },
    [cancelDuck],
  )

  const setLoop = useCallback((value: boolean) => {
    loopRef.current = value
    setLoopState(value)
    howlRef.current?.loop(value)
  }, [])

  const setVolume = useCallback(
    (value: number) => {
      volumeRef.current = value
      setVolumeState(value)
      // Moving the slider overrides a duck: ramp quickly to the new manual level.
      // fade() replaces any running fade, including a duck release.
      cancelDuck()
      const howl = howlRef.current
      const id = soundIdRef.current
      if (!howl) return
      if (id === undefined) {
        howl.volume(value)
      } else if (howl.playing(id)) {
        // Mid fade-out (pausing/stopping): let it finish; play() fades in to volumeRef anyway.
        if (fadeTimerRef.current === undefined) {
          howl.fade(howl.volume(id) as number, value, SMOOTH_MS, id)
        }
      } else {
        howl.volume(value, id)
      }
    },
    [cancelDuck],
  )

  return { isPlaying, loop, volume, progress, play, pause, stop, seek, duck, setLoop, setVolume }
}
