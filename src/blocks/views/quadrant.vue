<script setup lang="ts">
import { ref } from 'vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf, bounded } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const data = rowsOf(block)
const focus = ref(0)
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title" />
    <div class="graph">
      <span class="y">{{ block.props.y }} ↑</span>
      <div class="plane">
        <span v-if="data[focus]" aria-hidden="true" class="zone" :style="{
          left:+data[focus][1]>=50?'50%':'0%', bottom:+data[focus][2]>=50?'50%':'0%'
        }" />
        <button v-for="([label,x,y],i) in data" :key="i" type="button" :style="{left:bounded(+x,4,96)+'%',bottom:bounded(+y,4,96)+'%'}"
          :aria-pressed="focus===i" @click="focus=i" @focus="focus=i" @pointerenter="focus=i">
          <i />{{ label }}
        </button>
      </div>
      <span class="x">{{ block.props.x }} →</span>
    </div>
    <footer v-if="data[focus]" :key="focus" class="w-row w-fade">
      <strong>{{ data[focus][0] }} · {{ data[focus][1] }} / {{ data[focus][2] }}</strong>
      <span class="w-note">{{ data[focus][3] }}</span>
    </footer>
  </section>
</template>

<style scoped>
.graph { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: .68em; padding: .5em 2.2em 0 1em }
.graph > span { font-size: .8em; color: var(--sub) }
.y { writing-mode: vertical-rl; letter-spacing: .12em }
.x { grid-column: 2; text-align: center }
.plane { position: relative; height: 12.6em; background: conic-gradient(from 0deg,color-mix(in srgb,var(--accent) 16%,transparent) 25%,var(--faint) 25% 50%,transparent 50% 75%,var(--faint) 75%); border: 1px solid var(--rule); border-radius: .65em }
.plane::before,.plane::after { content: ''; position: absolute; border-color: var(--rule); left: 50%; bottom: 50%; translate: -50% 50% }
.plane::before { border-top: 1px dashed var(--rule); width: 100% }
.plane::after { border-left: 1px dashed var(--rule); height: 100% }
button { display: grid; gap: .34em; justify-items: center; position: absolute; z-index: 1; translate: -50% calc(50% + .8em); font-size: .84em; white-space: nowrap }
i { width: .8em; aspect-ratio: 1; border-radius: 50%; background: var(--strong); transition: box-shadow .23s, transform .23s }
[aria-pressed=true] { color: var(--strong); z-index: 2; font-weight: 650 }
[aria-pressed=true] i { transform: scale(1.25); box-shadow: 0 0 0 .38em color-mix(in srgb,var(--accent) 25%,transparent) }
footer { padding-top: .55em }
.zone { position: absolute; width: 50%; height: 50%; pointer-events: none; background: var(--wash); border-radius: .64em; transition: left .32s var(--glide),bottom .32s var(--glide) }
.plane button[aria-pressed=true] i { animation: stage-tick .32s var(--glide) }
.plane button { text-wrap: balance; max-width: 33% }
footer { padding-top: .86em; border-top: 1px solid var(--hairline) }
</style>
