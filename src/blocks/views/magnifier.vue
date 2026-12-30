<script setup lang="ts">
import { ref } from 'vue'
import { type BlockNode, bodyOf } from '../../engine/model'
import { imageUrl } from '../../engine/markdown'
import { bounded } from '../helpers'

const { block } = defineProps<{ block: BlockNode }>()
const x = ref(54), y = ref(32)
const zoom = +block.props.zoom
const picture = imageUrl(block.props.image)
function aim(e: PointerEvent) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  x.value = bounded((e.clientX-rect.left)/rect.width*100)
  y.value = bounded((e.clientY-rect.top)/rect.height*100)
}
function nudge(e: KeyboardEvent) {
  if (!e.key.startsWith('Arrow')) return
  e.preventDefault()
  x.value = bounded(x.value+(e.key==='ArrowRight'?3:e.key==='ArrowLeft'?-3:0))
  y.value = bounded(y.value+(e.key==='ArrowDown'?3:e.key==='ArrowUp'?-3:0))
}
</script>

<template>
  <figure>
    <div class="glass" tabindex="0" role="group" aria-label="放大镜，用方向键移动焦点" data-interactive
      @pointerdown="aim" @pointermove="aim" @keydown="nudge">
      <img :src="picture" :alt="bodyOf(block)">
      <div class="zoom" :style="{ transform:'scale('+zoom+')', transformOrigin:x+'% '+y+'%', clipPath:'circle('+(+block.props.size/2/zoom)+'% at '+x+'% '+y+'%)' }">
        <img :src="picture" alt="" />
      </div>
      <div class="edge" :style="{left:x+'%',top:y+'%',width:block.props.size+'%'}" />
      <output>{{ zoom }}×</output>
    </div>
    <figcaption class="w-note">{{ bodyOf(block) }}</figcaption>
  </figure>
</template>

<style scoped>
figure { display: grid; justify-items: center; gap: .9em }
.glass { position: relative; width: min(100%, 63cqh); aspect-ratio: 1; cursor: crosshair; overflow: hidden; touch-action: none; border-radius: var(--tile-radius); isolation: isolate }
img,.zoom { display: block; width: 100%; height: 100%; object-fit: cover; pointer-events: none; position: absolute; inset: 0 }
.edge { position: absolute; pointer-events: none; aspect-ratio: 1; border-radius: 50%; translate: -50% -50%; border: .12em solid #fff; box-shadow: 0 0 0 70em #06080f47 }
output { position: absolute; font-family: var(--mono); bottom: .8em; right: .8em; color: white; background: #14151ab5; border-radius: .45em; padding: .26em .54em }
.glass { box-shadow: var(--elevation) }
.edge { background: linear-gradient(145deg,#fffa 0%,#fff0 21% 78%,#fff5); box-shadow: inset 0 0 .67em #fff8,0 .45em 1.3em #0006,0 0 0 70em #06080f55; border-color: #fffc }
output { backdrop-filter: blur(.6em); border: 1px solid #fff5; border-radius: var(--control-round); padding: .3em .72em }
</style>
