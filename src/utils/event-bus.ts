import mitt from 'mitt'

type Events = {
  soloPlay: string // sound ID eller titel
}

const emitter = mitt<Events>()

export default emitter
