<script setup lang="ts">
import { type BlockNode } from '../../engine/model'
import { imageUrl } from '../../engine/markdown'
import { useRuntime } from '../../engine/runtime'
import { ArrowRight } from '@lucide/vue'
import MarkdownText from '../../stage/MarkdownText.vue'

const { block } = defineProps<{ block: BlockNode }>()
const art = imageUrl(block.props.image)
const { pages, jump, reduced } = useRuntime()
const target = +block.props.page
</script>

<template>
  <section v-if="block.props.variant === 'product'" class="product">
    <div class="message" data-stagger>
      <div class="series" v-if="block.props.label"><i />{{ block.props.label }}</div>
      <h2><MarkdownText inline :text="block.props.title" /></h2>
      <div class="intro"><slot /></div>
      <div class="byline">
        <button v-if="block.props.action && target <= pages" type="button" @click="jump(target-1)">
          {{ block.props.action }} <ArrowRight />
        </button>
        <span v-if="block.props.byline">{{ block.props.byline }}</span>
      </div>
    </div>
    <div v-if="art" class="object" :class="{ moving: !reduced }"><img :src="art" alt=""></div>
  </section>
  <section v-else class="hero md-tile" :class="{ cinema: block.props.variant==='cinema' }">
    <img v-if="art" :src="art" alt="" :style="{ objectPosition: 'var(--hero-focus, 50%) '+block.props.position+'%' }">
    <div class="shade" :style="{ opacity: +block.props.shade/100 }" />
    <div class="hero-body" data-stagger>
      <div v-if="block.props.label" class="folio">{{ block.props.label }}</div>
      <h2>{{ block.props.title }}</h2>
      <slot />
      <footer v-if="block.props.byline || (block.props.action && target<=pages)">
        <small v-if="block.props.byline">{{ block.props.byline }}</small>
        <button v-if="block.props.action && target<=pages" type="button" @click="jump(target-1)">
          {{ block.props.action }} <ArrowRight />
        </button>
      </footer>
    </div>
  </section>
</template>

<style scoped>
.hero { overflow: hidden; isolation: isolate; padding: 0; color: white; background: #1c2029; border: none }
img,.shade { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -2 }
.shade { background: linear-gradient(52deg, #060a11 4%, #0d121db3 48%, transparent 96%); z-index: -1 }
.hero-body { padding: 2.5em; min-height: min(61cqw, 79cqh); display: flex; flex-direction: column; justify-content: end; gap: 1em }
.folio { font-size: .87em; font-weight: 650; letter-spacing: .17em; display: flex; gap: .8em; align-items: center }
.folio::before { content: ''; background: var(--accent); width: 2.5em; height: .18em }
.hero-body h2 { font-size: clamp(1.5em,9cqw,4em); line-height: 1.12; letter-spacing: -.04em }
small { margin-top: 1.5em; letter-spacing: .07em }
@container (width < 26em) { .hero-body { padding: 1.5em; min-height: 21em } }
.product {
  display: grid; grid-template-columns: 52% 48%; position: relative; isolation: isolate;
  align-items: center; min-height: 23em; color: var(--ink); text-align: left;
  background: var(--paper); border-radius: var(--tile-radius); overflow: hidden;
}
.message { z-index: 1; padding: 1.5em 0 1.5em 2.85em }
.series { display: flex; align-items: center; gap: .85em; font-weight: 600; font-size: .87em; letter-spacing: .12em }
.series i {
  display: inline-block; width: 1.47em; height: 1.03em; transform: skewX(-22deg);
  background: repeating-linear-gradient(90deg,var(--strong) 0 .32em,transparent .32em .55em);
}
.message h2 { margin-block: .53em .24em; font: 820 min(7.75cqw,4.05em)/1.15 var(--heading-font); letter-spacing: -.055em; text-wrap: balance }
.message h2 :deep(.md-prose) { font-size: 1em; line-height: inherit }
.message h2 :deep(strong) { color: var(--strong); font-weight: 850 }
.intro { font-size: 1.1em; font-weight: 450; color: var(--sub); letter-spacing: .015em }
.intro :deep(.md-prose) { font-size: 1em; line-height: 1.54 }
.byline { margin-top: 2.8em; display: flex; gap: 1.35em; align-items: center; font-size: .9em; color: var(--sub); font-weight: 520 }
.byline button { display: inline-flex; gap: .9em; align-items: center; padding: .68em 1.22em; background: var(--accent); color: var(--accent-ink); font-weight: 680; border-radius: 2em; transition: background .18s }
.byline svg { transition: translate .24s }
.byline button:hover { background: color-mix(in srgb,var(--accent) 89%,var(--ink)) }
.byline button:hover svg { translate: .24em 0 }
.object { position: relative; width: 100%; display: grid; place-items: center; background: radial-gradient(ellipse at center,var(--object-aura,color-mix(in srgb,var(--accent) 16%,transparent)),transparent 68%) }
.object img {
  position: relative; width: min(100%,86cqh); height: auto; aspect-ratio: 1; object-fit: contain; mix-blend-mode: screen; z-index: auto;
  mask-image: linear-gradient(90deg,transparent,#000 4% 94%,transparent),linear-gradient(0deg,transparent,#000 12% 94%,transparent),radial-gradient(ellipse 70% 68% at center,#000 70%,transparent); mask-composite: intersect;
}
.md-stage[data-light] .object { background: none; padding: 1.4em }
.md-stage[data-light] .object img {
  mix-blend-mode: normal; mask-image: none; border-radius: 1.6em;
  box-shadow: 0 .8em 1.6em -.7em color-mix(in srgb, var(--ink) 33%, transparent);
}
@media (prefers-reduced-motion: no-preference) {
  .object.moving img { animation: arrive .95s cubic-bezier(.17,.78,.15,1) both }
}
@keyframes arrive { from { opacity: 0; transform: scale(.94) translateY(.7em) } }
@container stage (aspect-ratio < 1/1) {
  .product { grid-template-columns: 1fr; align-content: center; gap: 2em; padding: 1em }
  .object { grid-row: 1; width: min(92%,50cqh); justify-self: center }
  .message { padding: 0; text-align: center; font-size: 1.08em }
  .series, .byline { justify-content: center }
  .message h2 { font-size: 3.55em }
  .byline { margin-top: 1.4em }
}
.hero > img { animation: canvas-focus 1.5s var(--glide) backwards }
.hero-body { gap: .72em; background: linear-gradient(0deg,#04080f66,transparent 46%) }
.hero-body h2 { font-weight: 780; text-shadow: 0 .04em .45em #01030b57; text-wrap: balance }
.folio { font-size: .8em; font-weight: 580; letter-spacing: .16em }
.folio::before { transform-origin: left; animation: stage-scan .72s .3s var(--glide) backwards }
.hero-body small { margin: 0; font-size: .84em; color: #ffffffeb }
.hero-body footer {
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1em;
  margin-top: .86em; border-top: 1px solid #ffffff52; padding-top: 1.07em;
}
.hero-body button {
  display: flex; align-items: center; gap: 1em; border-radius: 2em; padding: .65em 1.26em; font-size: .92em;
  font-weight: 620; background: #ffffff1e; backdrop-filter: blur(.98em) saturate(150%); color: #fff;
  border: 1px solid #ffffff6b; box-shadow: 0 .16em .5em #02040821,inset 0 1px #ffffff65;
  transition: background-color .28s, scale .24s var(--spring);
}
.hero-body button:hover { background-color: #ffffff38 }
.hero-body button:active { scale: .96 }
.hero-body button .lucide { transition: translate .3s var(--spring) }
.hero-body button:hover .lucide { translate: .24em 0 }
.hero-body button:focus-visible { outline-color: white }
.cinema .hero-body { padding: 5.8cqh 6.6cqw 6.6cqh; min-height: 100%; flex: 1; gap: .8em }
.cinema .folio { margin-bottom: auto; text-shadow: 0 .08em .3em #000a }
.cinema .shade { background: linear-gradient(20deg,#060910 0%,#060910d9 20%,#0d152139 63%,transparent),linear-gradient(#050c1985,transparent 25%) }
.cinema .hero-body h2 { font-size: clamp(2em,10.5cqw,5em); letter-spacing: -.055em; line-height: 1.12 }
.cinema .hero-body :deep(.md-text) { font-size: 1.1em; color: #fffffff2; text-shadow: 0 .08em .45em #0008 }
.cinema footer { margin-top: .7em }
@container (width < 26em) { .cinema .hero-body { padding: 1.6em } }
.byline button { box-shadow: inset 0 1px #fff5, 0 .2em .64em var(--wash) }
.byline button svg { transition: translate .25s var(--spring) }
.byline button:hover svg { translate: .18em 0 }
/* Keep the photograph edge-to-edge while the call to action clears the dock. */
.cinema .hero-body:has(footer button) { padding-bottom: max(6.6cqh, var(--dock-gap, 0px)) }
</style>
