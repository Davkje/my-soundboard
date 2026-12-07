<script setup lang="ts">
import { Howl } from 'howler'
import emitter from '@/utils/event-bus'
import { ref, onUnmounted, watch } from 'vue'

const props = defineProps<{
  title: string
  soundSrc: string
  showLoopButton?: boolean
  initialLoop?: boolean
  soloMode?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:soloMode', value: boolean): void
}>()

const loop = ref(props.initialLoop ?? false)
const isPlaying = ref(false)
const volume = ref(0.5)
const progress = ref(0)
const fadeDuration = 0.15
let currentSeekTime = 0

// Gör solo-läget reaktivt och synkat med props
const localSolo = ref(props.soloMode ?? false)

watch(
  () => props.soloMode,
  (newVal) => {
    localSolo.value = newVal
  },
)

watch(localSolo, (val) => {
  emit('update:soloMode', val)
})

function fadeOutAndPause() {
  sound.fade(sound.volume(), 0, fadeDuration * 1000)
  setTimeout(() => {
    currentSeekTime = sound.seek() as number
    sound.pause()
    isPlaying.value = false
  }, fadeDuration * 1000)
}

const sound = new Howl({
  src: [props.soundSrc],
  volume: volume.value,
  loop: loop.value,
  onend() {
    if (!sound.loop()) {
      isPlaying.value = false
      progress.value = 0
      currentSeekTime = 0
    }
  },
  onplay() {
    isPlaying.value = true
    updateProgress()
  },
})

emitter.on('soloPlay', (playingTitle) => {
  if (playingTitle !== props.title && isPlaying.value) {
    fadeOutAndPause()
  }
})

// Växlar mellan play/pause och hanterar fade
function togglePlayPause() {
  if (isPlaying.value) {
    fadeOutAndPause()
  } else {
    if (localSolo.value) {
      emitter.emit('soloPlay', props.title)
      localSolo.value = false
    }
    sound.play()
    sound.seek(currentSeekTime)
    sound.fade(0, volume.value, fadeDuration * 1000)
    isPlaying.value = true
  }
}

function stopSound() {
  if (isPlaying.value) {
    sound.fade(sound.volume(), 0, fadeDuration * 1000)
    setTimeout(() => {
      sound.stop()
      isPlaying.value = false
      progress.value = 0
    }, fadeDuration * 1000)
  } else {
    sound.stop()
    isPlaying.value = false
    progress.value = 0
  }
}

// Uppdatera loop-inställningen
function updateLoop() {
  sound.loop(loop.value)
}

// Uppdatera volymen
function updateVolume() {
  sound.volume(volume.value) // Sätt den aktuella volymen i Howl
}

function resetVolume() {
  volume.value = 0.5
  updateVolume() // Uppdaterar ljudvolymen i Howler
}

function updateProgress() {
  const interval = setInterval(() => {
    const seekTime = sound.seek()
    const duration = sound.duration()
    progress.value = (seekTime / duration) * 100
    currentSeekTime = seekTime
    if (seekTime >= duration) {
      clearInterval(interval)
    }
  }, 100)
}

onUnmounted(() => {
  emitter.off('soloPlay')
  sound.unload()
})
</script>

<template>
  <div class="sound-column">
    <h2>{{ title }}</h2>
    <div class="sound-buttons">
      <button @click="togglePlayPause">
        <span class="material-symbols-rounded">
          {{ isPlaying ? 'pause' : 'play_arrow' }}
        </span>
      </button>
      <button @click="stopSound">
        <span class="material-symbols-rounded">stop</span>
      </button>
      <label>
        <span class="material-symbols-rounded">all_inclusive</span>
        <input type="checkbox" v-model="loop" @change="updateLoop" />
      </label>
      <label>
        <span class="material-symbols-rounded">campaign</span>
        <input type="checkbox" v-model="localSolo" />
      </label>
    </div>
    <input
      type="range"
      min="0"
      max="1"
      step="0.01"
      v-model.number="volume"
      @input="updateVolume"
      @dblclick="resetVolume"
    />
    <div class="progress-container">
      <div class="progress-bar" :style="{ width: progress + '%' }"></div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.sound-column {
  border: 1px solid #ccc;
  border-radius: 6px;
  padding: 1rem;
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  background: #32313138;

  h2 {
    font-size: 1.2rem;
    margin-bottom: 0.5rem;
  }

  .material-symbols-rounded {
    font-size: 1.6rem;
    color: #ffffff;
  }

  // span {
  //   // background-color: red;
  //   // line-height: 0.5;
  //   // padding: 0;
  //   // margin: 0;
  // }

  .sound-buttons {
    border: 1px solid #737373;
    border-radius: 6px;
    padding: 0.5rem;
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.5rem;

    button {
      padding: 0.5rem 1rem;
      background-color: #3366ff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;

      &:hover {
        background-color: #254eda;
      }
    }

    label {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;

      input[type='checkbox'] {
        cursor: pointer;
      }
    }
  }

  button {
    padding: 0.5rem 1rem;
    background-color: #3366ff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;

    &:hover {
      background-color: #254eda;
    }
  }

  input[type='range'] {
    width: 100%;
    height: 8px;
    margin-top: 0.5rem;
  }

  .progress-container {
    width: 100%;
    height: 8px;
    background-color: #ddd;
    border-radius: 5px;
    margin-top: 10px;
  }

  .progress-bar {
    height: 100%;
    background-color: #1d901f;
    border-radius: 5px;
    border: solid rgb(110, 202, 107) 1px;
    transition: width 0.1s;
  }
}
</style>
