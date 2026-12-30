<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import { Dices, ChevronDown } from '@lucide/vue'
import { type BlockNode, itemsOf } from '../../engine/model'
import { useRuntime } from '../../engine/runtime'
import { hue } from '../helpers'

const { block } = defineProps<{ block: BlockNode }>()
const items = itemsOf(block).slice(0,16)
const { reduced } = useRuntime()
const angle = 360/items.length
const rotation = ref(0)
const selected = ref(-1)
const spinning = ref(false)
let timer: number | undefined
function spin() {
  if (spinning.value || !items.length) return
  const target = Math.floor(Math.random()*items.length)
  spinning.value=true
  selected.value=-1
  rotation.value = (Math.ceil(rotation.value/360)+5)*360 - (target+.5)*angle
  timer=window.setTimeout(() => { selected.value=target; spinning.value=false },reduced.value ? 0 : 1950)
}
onBeforeUnmount(() => clearTimeout(timer))
const gradient = 'conic-gradient('+items.map((_,i)=>hue(i)+' '+(i*angle)+'deg '+((i+1)*angle)+'deg').join(',')+')'
</script>

<template>
  <section class="wheel-game w-grid2">
    <div class="rim">
      <div class="spin" :style="{background:gradient,transform:'rotate('+rotation+'deg)'}">
        <strong v-for="(_,i) in items" :key="i" :style="{transform:'rotate('+((i+.5)*angle)+'deg)'}">{{ i+1 }}</strong>
      </div>
      <ChevronDown aria-hidden="true" />
      <button type="button" class="go" :disabled="spinning || !items.length" aria-label="转动转盘" @click="spin"><Dices /></button>
    </div>
    <div class="w-col">
      <h2>{{ block.props.title }}</h2>
      <div class="labels">
        <span v-for="(item,i) in items" :key="i" :class="{ chosen:i===selected }"><b :style="{background:hue(i)}">{{ i+1 }}</b>{{ item }}</span>
      </div>
      <button type="button" class="w-primary" :disabled="spinning || !items.length" @click="spin">
        {{ spinning?'抽取中…':selected>=0?'再抽一次':'开始抽取' }}
      </button>
      <output aria-live="polite">{{ selected>=0?'抽中 · '+items[selected]:' ' }}</output>
    </div>
  </section>
</template>

<style scoped>
.wheel-game { align-items: center; gap: 2em }
.rim { width: min(100%,16em); aspect-ratio: 1; position: relative; justify-self: center; display: grid; place-items: center }
.spin { position: absolute; inset: 0; border-radius: 50%; transition: transform 1.94s cubic-bezier(.14,.58,.17,1); box-shadow: 0 0 0 .25em var(--panel),0 0 0 .3em var(--rule) }
.spin strong { color: #171921; position: absolute; text-align: center; inset: 0; padding: 1.2em; font-size: 1.25em }
.go { position: relative; width: 3.7em; aspect-ratio: 1; display: grid; place-items: center; background: var(--paper); border: .3em solid var(--panel); border-radius: 50%; box-shadow: 0 .3em .7em #0002 }
.go svg.lucide { width: 1.6em; height: 1.6em }
.rim > svg.lucide { position: absolute; top: -1.2em; width: 2.3em; height: 2.3em; stroke-width: 4; stroke: var(--ink); fill: var(--paper) }
.labels { display: flex; flex-wrap: wrap; gap: .55em .92em; padding-block: .5em }
.labels span { display: flex; align-items: center; gap: .42em; color: var(--sub); font-size: .88em }
.labels b { display: grid; place-items: center; border-radius: 50%; width: 1.68em; height: 1.68em; color: #101316 }
.labels span.chosen,output { color: var(--strong); font-weight: 650 }
output { min-height: 1.6em; text-align: center }
.rim { filter: drop-shadow(0 .42em .78em var(--shade)) }
.rim .go { box-shadow: 0 0 0 .22em #fff5,0 .2em .7em #07080a38; transition: scale .22s var(--spring) }
.go:enabled:hover { scale: 1.07 }
.labels .chosen { animation: stage-tick .44s var(--glide); border-color: var(--wash-edge) }
output:not(:empty) { font-weight: 680; color: var(--strong); animation: stage-settle .31s var(--glide) }
</style>
