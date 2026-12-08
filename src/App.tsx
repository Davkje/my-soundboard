import { RiStopLargeFill, RiVolumeUpLine } from '@remixicon/react'
import { Howler } from 'howler'
import { useCallback, useState } from 'react'
import { DuckTimer, type DuckRun } from '@/components/DuckTimer'
import { Knob } from '@/components/Knob'
import { Slider } from '@/components/Slider'
import { SoundCard, type SoloSignal } from '@/components/SoundCard'
import { DEFAULT_DUCK, DEFAULT_DUCK_DEPTH, DUCK_ATTACK_MS, DUCK_DEPTHS } from '@/hooks/useSound'
import { sounds } from '@/sounds'
import styles from './App.module.scss'

const DEFAULT_HOLD_S = DEFAULT_DUCK.holdMs / 1000
const DEFAULT_RELEASE_S = DEFAULT_DUCK.releaseMs / 1000
const seconds = (v: number) => `${v} s`
const depthLabel = (i: number) => DUCK_DEPTHS[i].label

export function App() {
  const [masterVolume, setMasterVolume] = useState(1)
  const [soloSignal, setSoloSignal] = useState<SoloSignal | null>(null)
  const [stopAllToken, setStopAllToken] = useState(0)
  // Ids of sounds currently playing; "Stop all" only shows when this isn't empty.
  const [playingIds, setPlayingIds] = useState<ReadonlySet<string>>(() => new Set())
  // Solo duck settings from the knobs: depth is an index into DUCK_DEPTHS,
  // hold/release are whole seconds (1–9).
  const [duckDepth, setDuckDepth] = useState(DEFAULT_DUCK_DEPTH)
  // Current duck countdown shown by DuckTimer; null when nothing is ducked.
  const [duckRun, setDuckRun] = useState<DuckRun | null>(null)
  const [duckHold, setDuckHold] = useState(DEFAULT_HOLD_S)
  const [duckRelease, setDuckRelease] = useState(DEFAULT_RELEASE_S)

  function changeMasterVolume(value: number) {
    setMasterVolume(value)
    Howler.volume(value)
  }

  function handleSoloPlay(sourceId: string) {
    setSoloSignal((prev) => ({
      sourceId,
      token: (prev?.token ?? 0) + 1,
      duck: {
        factor: DUCK_DEPTHS[duckDepth].factor,
        holdMs: duckHold * 1000,
        releaseMs: duckRelease * 1000,
      },
    }))
    setDuckRun((prev) => ({
      id: (prev?.id ?? 0) + 1,
      totalMs: DUCK_ATTACK_MS + (duckHold + duckRelease) * 1000,
    }))
  }

  const handlePlayingChange = useCallback((id: string, playing: boolean) => {
    setPlayingIds((prev) => {
      if (prev.has(id) === playing) return prev
      const next = new Set(prev)
      if (playing) next.add(id)
      else next.delete(id)
      return next
    })
  }, [])

  function stopAll() {
    setStopAllToken((t) => t + 1)
    // Stopping cancels every duck, so the countdown is over too.
    setDuckRun(null)
  }

  return (
    <main className={styles.app}>
      <header className={styles.header}>
        <div>
          <h1>Scary Soundboard</h1>
        </div>
        <div className={styles.controls}>
          <div className={styles.knobs}>
            <DuckTimer run={duckRun} onDone={() => setDuckRun(null)} />
            <Knob
              label="Duck"
              value={duckDepth}
              min={0}
              max={DUCK_DEPTHS.length - 1}
              defaultValue={DEFAULT_DUCK_DEPTH}
              onChange={setDuckDepth}
              format={depthLabel}
              pxPerStep={28}
            />
            <Knob
              label="Hold"
              value={duckHold}
              min={1}
              max={9}
              defaultValue={DEFAULT_HOLD_S}
              onChange={setDuckHold}
              format={seconds}
            />
            <Knob
              label="Release"
              value={duckRelease}
              min={1}
              max={9}
              defaultValue={DEFAULT_RELEASE_S}
              onChange={setDuckRelease}
              format={seconds}
            />
          </div>
        </div>
        <div className={styles.transport}>
          <button
            type="button"
            className={styles.stopAll}
            data-visible={playingIds.size > 0}
            onClick={stopAll}
          >
            <RiStopLargeFill size={20} aria-hidden />
            Stop All
          </button>
          <div className={styles.master}>
            <RiVolumeUpLine size={24} aria-hidden />
            <Slider
              className={styles.masterSlider}
              value={masterVolume}
              onChange={changeMasterVolume}
              onReset={() => changeMasterVolume(1)}
              label="Master volume"
            />
          </div>
        </div>
      </header>
      <div className={styles.grid}>
        {sounds.map((sound) => (
          <SoundCard
            key={sound.id}
            sound={sound}
            soloSignal={soloSignal}
            onSoloPlay={handleSoloPlay}
            stopAllToken={stopAllToken}
            onPlayingChange={handlePlayingChange}
          />
        ))}
      </div>
    </main>
  )
}
