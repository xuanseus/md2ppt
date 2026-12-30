<script setup lang="ts">
import type { Scene } from '../engine/theme'

defineProps<{ scene: Scene; prominent: boolean }>()
// Fixed geometry keeps slide thumbnails and the presentation in sync.
const hills = [
  'M0 473 Q126 414 266 470 T528 465 T790 458 T1024 393 V590 H0Z',
  'M0 455 Q160 500 270 484 T560 510 T773 488 T1024 443 V590 H0Z',
  'M0 531 Q188 463 337 520 T620 536 T831 500 T1024 514 V590 H0Z',
]
</script>

<template>
  <div class="backdrop" :class="[scene,{prominent}]" aria-hidden="true">
    <svg v-if="scene==='wave'" viewBox="0 0 1024 576" preserveAspectRatio="none">
      <g class="ribbon">
        <path v-for="n in 25" :key="n"
          :d="'M-100 '+(460+n*6)+' C210 '+(250+n*12)+' 312 '+(762-n*6)+' 614 '+(496+n*4)+' S930 '+(462+n*9)+' 1130 '+(180+n*7)" />
      </g>
    </svg>
    <svg v-if="scene==='orbit'" viewBox="0 0 1024 576" preserveAspectRatio="xMidYMid slice">
      <g class="rings">
        <ellipse v-for="n in 12" :key="n" cx="781" cy="429" :rx="143+n*39" :ry="95+n*19" transform="rotate(-27 781 429)" />
        <circle cx="717" cy="232" r="5" fill="currentColor" />
        <circle cx="198" cy="476" r="4" fill="currentColor" />
      </g>
    </svg>
    <svg v-if="scene==='hills'" viewBox="0 0 1024 576" preserveAspectRatio="none">
      <path v-for="(d,n) in hills" :key="d" :d="d" fill="currentColor" :opacity=".35+n*.2"/>
    </svg>
    <span v-if="scene==='mesh'||scene==='dots'||scene==='pixels'" />
  </div>
</template>

<style scoped>
.backdrop { position: absolute; inset: 0; pointer-events: none; overflow: hidden; color: var(--accent); opacity: .14 }
.prominent { opacity: .48 }
svg,span { display: block; position: absolute; inset: 0; width: 100%; height: 100% }
svg { fill: none; stroke: currentColor; stroke-width: .7 }
.wave { mask-image: linear-gradient(0deg,black,transparent 55%) }
.orbit { mask-image: linear-gradient(-20deg,black,transparent 70%) }
.wave,.hills { background: radial-gradient(ellipse 63% 46% at 15% 109%, currentColor, transparent) }
.mesh,.pixels,.dots { mask-image: radial-gradient(ellipse at center,transparent 20%,#0005 65%,#000) }
.mesh span { background-image: linear-gradient(currentColor .06cqw,transparent .06cqw), linear-gradient(90deg,currentColor .06cqw,transparent .06cqw); background-size: 4cqw 4cqw }
.dots span { background-image: radial-gradient(currentColor .115cqw, transparent .14cqw); background-size: 1.5cqw 1.5cqw }
.pixels span { background-image: repeating-conic-gradient(from 90deg, currentColor 0 25%, transparent 25% 100%); background-size: 2.3cqw 2.3cqw; opacity: .5 }
@media (prefers-reduced-motion:no-preference) {
  .ribbon { animation: drift 16s ease-in-out infinite alternate }
  .rings { animation: revolve 26s ease-in-out infinite alternate; transform-origin: 76% 74% }
  .hills path { animation: rise 1.4s ease-out }
}
@keyframes drift { to { transform: translate(5%,3%) } }
@keyframes revolve { to { transform: rotate(-13deg) } }
@keyframes rise { from { transform: translateY(12%) } }
</style>
