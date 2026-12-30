<script setup lang="ts">
import { MountainSnow } from '@lucide/vue'
import type { BlockNode } from '../../engine/model'
import { imageUrl } from '../../engine/markdown'
import { useRuntime } from '../../engine/runtime'

const { block } = defineProps<{ block: BlockNode }>()
const { reduced } = useRuntime()
const print = block.props.treatment === 'print' && !!imageUrl(block.props.image)

function follow(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  if (e.pointerType === 'touch' || reduced.value || block.props.effect === 'none') return
  const rect = el.getBoundingClientRect()
  const x = (e.clientX - rect.left) / rect.width
  const y = (e.clientY - rect.top) / rect.height
  el.style.setProperty('--x', x * 100 + '%')
  el.style.setProperty('--y', y * 100 + '%')
  if (block.props.effect === 'tilt') {
    el.style.setProperty('--rotation', `perspective(900px) rotateY(${(x - .5) * 9}deg) rotateX(${(.5 - y) * 9}deg)`)
  }
}
function reset(e: PointerEvent) {
  ;(e.currentTarget as HTMLElement).style.removeProperty('--rotation')
}
</script>

<template>
  <div class="md-tile feature-card" :data-tone="block.props.tone" :data-effect="block.props.effect"
    :class="{ photo: imageUrl(block.props.image), print }"
    :style="{ '--image-height': block.props.height+'em', '--position': block.props.position+'%',
      ...(block.attrs.radius ? { '--tile-radius': +block.props.radius/16+'em' } : {}) }"
    @pointermove="follow" @pointerleave="reset" @pointercancel="reset">
    <img v-if="imageUrl(block.props.image)" :src="imageUrl(block.props.image)" alt="" />
    <div v-if="block.props.label" class="feature-label">
      <MountainSnow v-if="block.props.image === 'summit' && !print" aria-hidden="true" />{{ block.props.label }}
    </div>
    <div class="md-stack">
      <h2 v-if="block.props.title">{{ block.props.title }}</h2>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.feature-card { isolation: isolate; overflow: clip; transform: var(--rotation,none); transition: transform .21s ease; min-height: 10em }
.feature-label { display: flex; align-items: center; gap: .7em; font-weight: 700; font-size: .76em; letter-spacing: .13em; color: var(--strong) }
.feature-label .lucide { font-size: 1.52em }
.feature-card h2 { font-size: 1.7em; letter-spacing: -.035em }
.feature-card .md-stack { gap: .55em }
.feature-card img, .photo::before, .feature-card::after { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; z-index: -2 }
.photo { color: white; justify-content: flex-end; border-color: transparent; background: #151b23; --strong: #fff; --sub: #e1e1e1 }
.photo::before { content: ''; background: linear-gradient(180deg,#080e1a70,transparent 28%,#05060812 48%,#040710eb 100%); z-index: -1 }
.photo .feature-label {
  margin-bottom: auto; align-self: start; padding: .42em .9em; border-radius: var(--control-round);
  font-size: .72em; font-weight: 590; background: #0e15264f; border: 1px solid #ffffff42;
  box-shadow: inset 0 1px #ffffff21; backdrop-filter: blur(.7em) saturate(145%); text-shadow: 0 .02em .3em #0008;
}
.photo { min-height: var(--image-height) }
.photo img { object-position: 50% var(--position); transition: scale .85s var(--glide) }
.photo .md-stack { text-shadow: 0 .05em .55em #0007 }
.feature-card:not(.photo) h2 { line-height: 1.2; font-weight: 730 }
.feature-card:not(.photo) .feature-label { gap: .64em; font-weight: 610; letter-spacing: .08em }
.feature-card:not(.photo) .feature-label::before { content: ''; width: 1.48em; height: .13em; background: currentColor }
@media (hover:hover) and (prefers-reduced-motion:no-preference) {
  .photo:not(.print,[data-effect=none]):hover img { scale: 1.044 }
}
.photo h2 { font-size: clamp(1.3em,10.5cqw,2.75em); line-height: 1.1 }
.photo .md-stack :deep(.md-text) { font-size: .94em; color: #f3f3f3dc; letter-spacing: .06em }
.feature-card::after { content: ''; opacity: 0; background: radial-gradient(circle 12em at var(--x) var(--y),#fff2,transparent); transition: opacity .3s; z-index: 1 }
@media (hover:hover) and (prefers-reduced-motion:no-preference) {
  .feature-card:not([data-effect=none]):hover::after { opacity: 1 }
  .feature-card[data-effect=spotlight]:hover { transform: translateY(-.18em) }
}
.feature-card.photo.print {
  padding: .48em; justify-content: start; gap: .68em; color: var(--ink); background: var(--panel);
  --strong: inherit; --sub: inherit; border-color: var(--hairline); min-height: 0;
}
.print::before { display: none }
.feature-card.print img { position: relative; height: var(--image-height); flex: 1 0 var(--image-height); z-index: 0; border-radius: max(.12em, var(--tile-radius) - .43em) }
.feature-card.print .feature-label { margin: .45em .76em 0; color: var(--strong); padding: 0; border: 0; background: none; box-shadow: none; text-shadow: none; backdrop-filter: none }
.feature-card.print .md-stack { text-shadow: none; padding: 0 .56em .56em; gap: .24em }
.feature-card.print h2 { font-size: clamp(1.24em, 8.6cqw, 1.85em) }
.feature-card.print .md-stack :deep(.md-text) { color: var(--sub); font-size: .88em; letter-spacing: .015em }
@container (width < 16em) { .feature-card.print img { flex-basis: min(var(--image-height), 10em); height: min(var(--image-height), 10em) } }
/* A vertical contact sheet pairs each photograph with its caption. */
@container stage (aspect-ratio < 5/4) {
  .feature-card.photo.print {
    display: grid; grid-template-columns: minmax(0, .98fr) minmax(0,1.02fr);
    grid-template-rows: 1fr auto auto 1fr; column-gap: .8em; row-gap: .42em;
    min-height: min(25cqh,14.5em);
  }
  .feature-card.print img { grid-column: 1 / 2; grid-row: 1 / -1; height: 100%; position: absolute }
  .feature-card.print .feature-label { grid-column: 2; grid-row: 2; margin: 0; font-size: .78em }
  .feature-card.print .md-stack { grid-column: 2; grid-row: 3; padding: 0 .34em 0 0; gap: .44em }
  .feature-card.print h2 { font-size: 1.36em }
  .feature-card.print .md-stack :deep(.md-text) { font-size: .98em }
}
</style>
