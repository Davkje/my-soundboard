import {
  RiArrowRightDoubleFill,
  RiLoopLeftLine,
  RiPauseMiniFill,
  RiPlayFill,
  RiStopLargeFill,
  RiVolumeDownLine,
  RiVolumeMuteLine,
  RiVolumeUpLine,
} from '@remixicon/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { DEFAULT_VOLUME, useSound, type DuckOptions } from '@/hooks/useSound'
import type { SoundDef } from '@/sounds'
import { Equalizer } from './Equalizer'
import { SeekBar } from './SeekBar'
import { Slider } from './Slider'
import styles from './SoundCard.module.scss'

export interface SoloSignal {
  /** The sound that started in solo mode. */
  sourceId: string
  /** Changes on every solo start, so repeated solos from the same card still trigger. */
  token: number
  /** Duck settings, captured from the knobs when the solo started. */
  duck: DuckOptions
}

interface SoundCardProps {
  sound: SoundDef
  soloSignal: SoloSignal | null
  onSoloPlay: (id: string) => void
  /** Increments each time "stop all" is pressed; 0 means never. */
  stopAllToken: number
  /** Reports play state changes, so the app knows if anything is playing. Must be stable. */
  onPlayingChange: (id: string, playing: boolean) => void
}

const ICON_SIZE = 24

export function SoundCard({
  sound,
  soloSignal,
  onSoloPlay,
  stopAllToken,
  onPlayingChange,
}: SoundCardProps) {
  const { isPlaying, loop, volume, progress, play, pause, stop, seek, duck, setLoop, setVolume } =
    useSound(sound.src, { initialLoop: sound.loop })
  // One-shot: when armed, the next play ducks every other playing sound, then disarms.
  const [soloArmed, setSoloArmed] = useState(false)
  // Volume to restore when un-muting via the speaker icon.
  const volumeBeforeMute = useRef(DEFAULT_VOLUME)

  useEffect(() => {
    if (soloSignal && soloSignal.sourceId !== sound.id) {
      duck(soloSignal.duck)
    }
  }, [soloSignal, sound.id, duck])

  useEffect(() => {
    if (stopAllToken > 0) stop()
  }, [stopAllToken, stop])

  useEffect(() => {
    onPlayingChange(sound.id, isPlaying)
  }, [onPlayingChange, sound.id, isPlaying])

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

  function toggleMute() {
    if (volume > 0) {
      volumeBeforeMute.current = volume
      setVolume(0)
    } else {
      setVolume(volumeBeforeMute.current || DEFAULT_VOLUME)
    }
  }

  const VolumeIcon =
    volume === 0 ? RiVolumeMuteLine : volume < 0.5 ? RiVolumeDownLine : RiVolumeUpLine

  return (
    <article
      className={styles.card}
      data-playing={isPlaying}
      // Category color from global.scss (--color-ambience, --color-music, …), available
      // to everything in the card as --category-color.
      style={{ '--category-color': `var(--color-${sound.category})` } as CSSProperties}
    >
      <header className={styles.header}>
        <div className={styles.heading}>
          <span className={styles.category}>{sound.category}</span>
          <div className={styles.titleGroup}>
            <h2 className={styles.title}>{sound.title}</h2>
            <Equalizer active={isPlaying} level={volume} />
          </div>
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.action}
            aria-pressed={loop}
            aria-label="Loop"
            title="Loop"
            onClick={() => setLoop(!loop)}
          >
            <RiLoopLeftLine size={ICON_SIZE} />
          </button>
          <button
            type="button"
            className={`${styles.action} ${styles.solo}`}
            aria-pressed={soloArmed}
            aria-label="Solo"
            title="Solo: duck other sounds for a moment when this one starts"
            onClick={() => setSoloArmed(!soloArmed)}
          >
            <RiArrowRightDoubleFill size={ICON_SIZE} />
          </button>
          <button
            type="button"
            className={styles.action}
            aria-label="Stop"
            title="Stop"
            onClick={stop}
          >
            <RiStopLargeFill size={ICON_SIZE} />
          </button>
        </div>
      </header>

      <div className={styles.row}>
        <button
          type="button"
          className={styles.rowIcon}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          onClick={togglePlay}
        >
          {isPlaying ? <RiPauseMiniFill size={32} /> : <RiPlayFill size={32} />}
        </button>
        <SeekBar
          progress={progress}
          label={`${sound.title} position`}
          onSeek={sound.category === 'music' ? seek : undefined}
        />
      </div>

      <div className={styles.row}>
        <button
          type="button"
          className={styles.rowIcon}
          aria-label={volume === 0 ? 'Unmute' : 'Mute'}
          onClick={toggleMute}
        >
          <VolumeIcon size={28} />
        </button>
        <Slider
          className={styles.volume}
          value={volume}
          onChange={setVolume}
          onReset={() => setVolume(DEFAULT_VOLUME)}
          label={`${sound.title} volume`}
        />
      </div>
    </article>
  )
}
