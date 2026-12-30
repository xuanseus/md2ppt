import { createApp, h } from 'vue'
import { library } from '../blocks/catalog'
import { compile } from '../engine/compile'
import { usePalette } from '../engine/theme'
import { useReducedMotion } from '../engine/motion'
import { installMedia } from '../export/media'
import type { Presentation } from '../export/package'
import '../bootstrap'
import Presenter from './Presenter.vue'

const payload = document.getElementById('md2ppt-data')!
const data: Presentation = JSON.parse(payload.textContent!)
payload.remove()
document.title = data.title
installMedia(data.assets)
const deck = compile(data.markdown, library)
const start = Math.max(0, Number(location.hash.match(/^#(?:deck\/)?(\d+)$/)?.[1] || 1) - 1)

createApp({
  setup() {
    const palette = usePalette({ theme: data.theme, scene: data.scene })
    const reduced = useReducedMotion()
    return () => h(Presenter, {
      deck, start, title: data.title, palette, reduced: reduced.value,
      onPage: (page: number) => {
        try { history.replaceState(null, '', '#' + (page + 1)) } catch { /* file with restricted history */ }
      },
    })
  },
}).mount('#app')
