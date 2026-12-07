// Importing the files (instead of hardcoding '/src/assets/...' paths) lets Vite
// include them in the production build with hashed URLs.
import crickets from './assets/sounds/amb/crickets.wav'
import drone1 from './assets/sounds/amb/drone_1.wav'
import radio from './assets/sounds/amb/radio.wav'
import rain1 from './assets/sounds/amb/rain_1.wav'
import music1 from './assets/sounds/music/music_1.mp3'
import music2 from './assets/sounds/music/music_2.mp3'
import impactHard1 from './assets/sounds/sfx/impact_hard_1.wav'
import jumpscare1 from './assets/sounds/sfx/jumpscare_1.wav'
import jumpscare2 from './assets/sounds/sfx/jumpscare_2.wav'
import subDrop1 from './assets/sounds/sfx/sub_drop_1.wav'
import subDrop2 from './assets/sounds/sfx/sub_drop_2.wav'
import sweepClangy1 from './assets/sounds/sfx/sweep_clangy_1.wav'
import sweepFarClangy1 from './assets/sounds/sfx/sweep_far_clangy_1.wav'

export type SoundCategory = 'ambience' | 'music' | 'sfx'

export interface SoundDef {
  id: string
  title: string
  src: string
  category: SoundCategory
  /** Whether the loop toggle starts switched on. */
  loop?: boolean
}

export const sounds: SoundDef[] = [
  { id: 'rain', title: 'Rain', src: rain1, category: 'ambience', loop: true },
  { id: 'radio', title: 'Radio', src: radio, category: 'ambience', loop: true },
  { id: 'crickets', title: 'Crickets', src: crickets, category: 'ambience', loop: true },
  { id: 'drone-1', title: 'Drone 1', src: drone1, category: 'ambience', loop: true },
  { id: 'radio-song', title: 'Radio Song', src: music1, category: 'music', loop: true },
  { id: 'scary-song', title: 'Scary Song', src: music2, category: 'music', loop: true },
  { id: 'jumpscare-1', title: 'Jumpscare 1', src: jumpscare1, category: 'sfx' },
  { id: 'jumpscare-2', title: 'Jumpscare 2', src: jumpscare2, category: 'sfx' },
  { id: 'jumpscare-3', title: 'Jumpscare 3', src: impactHard1, category: 'sfx' },
  { id: 'sub-drop-1', title: 'Sub Drop 1', src: subDrop1, category: 'sfx' },
  { id: 'sub-drop-2', title: 'Sub Drop 2', src: subDrop2, category: 'sfx' },
  { id: 'sweep-clang', title: 'Sweep Clang', src: sweepClangy1, category: 'sfx' },
  { id: 'sweep-far', title: 'Sweep Far', src: sweepFarClangy1, category: 'sfx' },
]
