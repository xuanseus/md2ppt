<script setup lang="ts">
import { Signal, Wifi, BatteryFull } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'

const { block } = defineProps<{ block: BlockNode }>()
</script>

<template>
  <section class="mobile">
    <header>{{ block.props.time }} <i /><span><Signal /><Wifi /><BatteryFull /></span></header>
    <h3 v-if="block.props.title">{{ block.props.title }}</h3>
    <div class="w-col"><slot /></div>
    <div class="home-line" />
  </section>
</template>

<style scoped>
.mobile { width: min(100%,14em); margin: 0 auto; background: var(--paper); border: .33em solid var(--panel); outline: 1px solid var(--rule);
  border-radius: 2.1em; padding: 1em .78em .5em; box-shadow: .6em 1em 2.2em var(--shade); display: flex; flex-direction: column; gap: .85em; min-height: 24em }
header { display: flex; align-items: center; justify-content: space-between; gap: .4em; font-size: .7em; font-weight: 650; padding-inline: .6em }
header i { height: 1.3em; width: 4.4em; background: var(--ink); border-radius: 1em }
header span { display: flex; gap: .24em }
h3 { margin-left: .3em }
.w-col { font-size: .72em }
.w-col :deep(.feature-card) { min-height: 14em }
.home-line { width: 38%; height: .2em; margin: auto auto 0; background: var(--ink); border-radius: 1em }
.mobile { position: relative; border-color: #25262b; outline: .08em solid #797b80; box-shadow: 0 0 0 .13em #15161a,inset 0 0 0 .05em #06070a,0 1.1em 2.7em var(--shade) }
.mobile::after { content: ''; position: absolute; top: 25%; left: -.56em; width: .1em; height: 1.85em; border-radius: .12em; background: #767880; box-shadow: 0 2.25em #767880 }
header i { background: #060606; box-shadow: inset 0 -.04em #fff2; position: relative }
header i::after { content: ''; position: absolute; top: .3em; right: .38em; width: .64em; height: .64em; background: radial-gradient(circle at 60% 38%, #496393, #121620 40%); border-radius: 50% }
.mobile .w-col { animation: stage-settle .45s .13s var(--glide) backwards }
.home-line { opacity: .72 }
</style>
