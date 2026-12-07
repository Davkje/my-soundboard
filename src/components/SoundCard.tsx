import { useEffect, useState } from 'react'
import { DEFAULT_VOLUME, useSound } from '@/hooks/useSound'
import type { SoundDef } from '@/sounds'
import styles from './SoundCard.module.scss'

export interface SoloSignal {
  /** The sound that started in solo mode. */
  sourceId: string
  /** Changes on every solo start, so repeated solos from the same card still trigger. */
  token: number
}

interface SoundCardProps {
  sound: SoundDef
  soloSignal: SoloSignal | null
  onSoloPlay: (id: string) => void
}

export function SoundCard({ sound, soloSignal, onSoloPlay }: SoundCardProps) {
  const { isPlaying, loop, volume, progress, play, pause, stop, setLoop, setVolume } = useSound(
    sound.src,
    { initialLoop: sound.loop },
  )
  // One-shot: when armed, the next play fades out every other sound, then disarms.
  const [soloArmed, setSoloArmed] = useState(false)

  useEffect(() => {
    if (soloSignal && soloSignal.sourceId !== sound.id) pause()
  }, [soloSignal, sound.id, pause])

  function togglePlay() {
    if (isPlaying) {
      pause()
      return
    }
    if (soloArmed) {
      onSoloPlay(sound.id)
      setSoloArmed(false)
    }
    play()
  }

  return (
    <div className={styles.card}>
      <h2>{sound.title}</h2>
      <div className={styles.controls}>
        <button type="button" onClick={togglePlay} aria-label={isPlaying ? 'Pause' : 'Play'}>
          <span className="material-symbols-rounded">{isPlaying ? 'pause' : 'play_arrow'}</span>
        </button>
        <button type="button" onClick={stop} aria-label="Stop">
          <span className="material-symbols-rounded">stop</span>
        </button>
        <label title="Loop">
          <span className="material-symbols-rounded">all_inclusive</span>
          <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} />
        </label>
        <label title="Solo: fade out other sounds when this one starts">
          <span className="material-symbols-rounded">campaign</span>
          <input
            type="checkbox"
            checked={soloArmed}
            onChange={(e) => setSoloArmed(e.target.checked)}
          />
        </label>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => setVolume(Number(e.target.value))}
        onDoubleClick={() => setVolume(DEFAULT_VOLUME)}
        aria-label={`${sound.title} volume`}
      />
      <div className={styles.progress}>
        <div className={styles.progressBar} style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  )
}
