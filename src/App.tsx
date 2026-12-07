import { Howler } from 'howler'
import { useState } from 'react'
import { SoundCard, type SoloSignal } from '@/components/SoundCard'
import { sounds } from '@/sounds'
import styles from './App.module.scss'

export function App() {
  const [masterVolume, setMasterVolume] = useState(1)
  const [soloSignal, setSoloSignal] = useState<SoloSignal | null>(null)

  function changeMasterVolume(value: number) {
    setMasterVolume(value)
    Howler.volume(value)
  }

  function handleSoloPlay(sourceId: string) {
    setSoloSignal((prev) => ({ sourceId, token: (prev?.token ?? 0) + 1 }))
  }

  return (
    <main className={styles.app}>
      <h1>Scary Soundboard</h1>
      <label className={styles.masterVolume}>
        Master Volume:
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={masterVolume}
          onChange={(e) => changeMasterVolume(Number(e.target.value))}
        />
      </label>
      <div className={styles.grid}>
        {sounds.map((sound) => (
          <SoundCard
            key={sound.id}
            sound={sound}
            soloSignal={soloSignal}
            onSoloPlay={handleSoloPlay}
          />
        ))}
      </div>
    </main>
  )
}
