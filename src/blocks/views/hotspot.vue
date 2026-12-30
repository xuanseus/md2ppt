<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import type { BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { imageUrl } from '../../engine/markdown'
import { hotPoints } from '../data'
import StepControls from '../StepControls.vue'

const { block } = defineProps<{ block: BlockNode }>()
const items = hotPoints(block)
const { step, setStep } = useSteps(block)
</script>

<template>
  <section class="hotspot md-tile">
    <template v-if="items[step] && imageUrl(block.props.image)">
      <figure>
        <img :src="imageUrl(block.props.image)" :alt="block.props.alt || block.props.title" />
        <button v-for="(item,i) in items" :key="i" :aria-label="item.title" :aria-current="step === i ? 'step' : undefined"
          type="button" :style="{ left:item.x+'%', top:item.y+'%' }" @click="setStep(i)">{{ i+1 }}</button>
      </figure>
      <div class="notes">
        <div v-if="block.props.title" class="md-label">{{ block.props.title }}</div>
        <div v-shift:panel="step" aria-live="polite">
          <h2>{{ items[step].title }}</h2>
          <p>{{ items[step].detail }}</p>
        </div>
        <StepControls :step="step" :count="block.count" @change="setStep" />
      </div>
    </template>
    <p v-else class="md-fallback">指定图片后，按行写入「横坐标,纵坐标 | 标题 | 说明」</p>
  </section>
</template>

<style scoped>
.hotspot { display: grid; align-items: center; justify-items: center; grid-template-columns: minmax(0,1.38fr) minmax(0,1fr); padding: .82em; gap: 1.6em }
figure { max-width: 100%; position: relative; margin: .5em }
img { display: block; width: auto; max-width: 100%; max-height: 61cqh; height: auto; border-radius: calc(var(--tile-radius)*.65) }
figure button { position: absolute; translate: -50% -50%; border-radius: 50%; width: 2.05em; height: 2.05em;
  color: white; border: .12em solid white; background: #11131a85; font-weight: 650; transition: background-color .2s, color .2s, transform .2s }
figure button:hover { transform: scale(1.12) }
figure [aria-current] { color: var(--accent-ink); background: var(--accent); box-shadow: 0 0 0 .38em #ffffff35 }
figure [aria-current]::after { content: ''; position: absolute; inset: -.14em; border-radius: inherit; border: 1px solid white; animation: pulse 1.25s ease-out 2 both }
.notes { display: flex; flex-direction: column; gap: 1em; min-height: 14em; justify-self: stretch; padding: .75em .75em .75em 0 }
.notes > [aria-live] { padding-left: .95em; border-left: .16em solid var(--accent) }
figure button:not([aria-current]) { background: #0a121a70; backdrop-filter: blur(.44em); border-color: #ffffffaa }
figure [aria-current] { animation: stage-tick .36s var(--glide) }
.notes h2 { font-size: 1.68em }
.notes p { line-height: 1.7; color: var(--sub); margin-top: .6em; font-weight: 440 }
.notes > :last-child { margin-top: auto }
.md-fallback { grid-column: 1 / -1 }
@keyframes pulse { from { transform: scale(.9); opacity: .8 } to { transform: scale(2); opacity: 0 } }
@container (width < 26em) {
  .hotspot { grid-template-columns: minmax(0,1fr); gap: .5em }
  .notes { min-height: auto; padding: .75em; gap: .6em }
  .md-label { margin: 0 }
  img { max-height: 32cqh }
}
@container stage (aspect-ratio < 1/1) {
  @container (22em <= width < 26em) {
    .md-grid > .md-node > .hotspot { grid-template-columns: minmax(0,1.28fr) minmax(0,1fr); gap: .85em }
    .md-grid .hotspot figure { margin: .2em }
    .md-grid .hotspot .notes { padding: .4em 0; gap: .84em }
    .md-grid .hotspot h2 { font-size: 1.4em }
    .md-grid .hotspot p { text-wrap: balance }
  }
}
</style>
