<script setup lang="ts">
import SoundColumn from '../components/SoundColumn.vue'
import { ref } from 'vue'

import { Howler } from 'howler'

const masterVolume = ref(1)

function updateMasterVolume() {
  Howler.volume(masterVolume.value)
}
</script>

<template>
  <div class="app">
    <h1>Scary Soundboard</h1>
    <div class="master-volume">
      <label>
        Master Volume:
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          v-model.number="masterVolume"
          @input="updateMasterVolume"
        />
      </label>
    </div>
    <div class="columns">
      <SoundColumn title="Rain" soundSrc="/src/assets/sounds/amb/rain_1.wav" initialLoop />
      <SoundColumn title="Radio" soundSrc="/src/assets/sounds/amb/radio.wav" initialLoop />
      <SoundColumn title="Crickets" soundSrc="/src/assets/sounds/amb/crickets.wav" initialLoop />
      <SoundColumn title="Drone 1" soundSrc="/src/assets/sounds/amb/drone_1.wav" initialLoop />
      <SoundColumn title="Radio Song" soundSrc="/src/assets/sounds/music/music_1.mp3" initialLoop />
      <SoundColumn title="Scary Song" soundSrc="/src/assets/sounds/music/music_2.mp3" initialLoop />
      <SoundColumn title="Jumpscare 1" soundSrc="/src/assets/sounds/sfx/jumpscare_1.wav" />
      <SoundColumn title="Jumpscare 2" soundSrc="/src/assets/sounds/sfx/jumpscare_2.wav" />
      <SoundColumn title="Jumpscare 3" soundSrc="/src/assets/sounds/sfx/impact_hard_1.wav" />
      <SoundColumn title="Sub Drop 1" soundSrc="/src/assets/sounds/sfx/sub_drop_1.wav" />
      <SoundColumn title="Sub Drop 2" soundSrc="/src/assets/sounds/sfx/sub_drop_2.wav" />
      <SoundColumn title="Sweep Clang" soundSrc="/src/assets/sounds/sfx/sweep_clangy_1.wav" />
      <SoundColumn title="Sweep Far" soundSrc="/src/assets/sounds/sfx/sweep_far_clangy_1.wav" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.app {
  padding: 2rem;
  text-align: center;

  h1 {
    font-size: 2rem;
    margin-bottom: 2rem;
  }

  .columns {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1rem;
  }

  .master-volume {
    margin-bottom: 2rem;
    text-align: center;

    input[type='range'] {
      width: 150px;
      margin-left: 1rem;
    }
  }
}
</style>
