<script setup lang="ts">
import { ref } from 'vue'
import { SeparatorVertical } from '@lucide/vue'
import { bodyOf, type BlockNode } from '../../engine/model'
import { imageUrl } from '../../engine/markdown'

const { block } = defineProps<{ block: BlockNode }>()
const position = ref(+block.props.position)
const right = imageUrl(block.props.after)
const left = imageUrl(block.props.before)
</script>

<template>
  <figure class="split-image">
    <div v-if="right" class="viewport" :style="{ '--split': position+'%' }">
      <img :src="right" :alt="block.props.right" />
      <img :src="left || right" :alt="block.props.left" class="before" :class="{ mono: !left }" />
      <span v-show="position > 23" class="label">{{ block.props.left }}</span>
      <span v-show="position < 77" class="label second">{{ block.props.right }}</span>
      <div class="handle"><span><SeparatorVertical /></span></div>
      <input v-model.number="position" aria-label="左右图片分界线" type="range" min="0" max="100" step="1"
        :aria-valuetext="'左侧 '+position+'%，右侧 '+(100-position)+'%'" />
    </div>
    <p v-else class="md-fallback">请提供右图地址</p>
    <figcaption v-if="bodyOf(block)">{{ bodyOf(block) }}</figcaption>
  </figure>
</template>
<style scoped>
.viewport { overflow: hidden; position: relative; border-radius: var(--tile-radius); height: min(60cqw, 64cqh); background: var(--panel) }
.viewport:focus-within { outline: .15em solid var(--strong); outline-offset: .2em }
.viewport img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover }
.before { clip-path: inset(0 calc(100% - var(--split)) 0 0) }
.mono { filter: grayscale(1) }
.label { position: absolute; bottom: 1.4em; left: 1.45em; background: #121519ab; font-size: .85em; color: white; padding: .4em .75em; border-radius: .55em }
.second { left: auto; right: 1.45em }
.handle { position: absolute; left: var(--split); top: 0; height: 100%; width: .12em; background: white; translate: -50% 0; box-shadow: 0 0 1em #0006 }
.handle span { position: absolute; top: 50%; left: 50%; translate: -50% -50%; display: grid; place-items: center;
  background: white; width: 2.7em; height: 2.7em; border-radius: 50%; box-shadow: 0 0 1.5em #0004; color: #18191c }
.handle span svg.lucide { width: 1.45em; height: 1.45em }
input { cursor: ew-resize; position: absolute; inset: 0; height: 100%; width: 100%; padding: 0; opacity: 0 }
figcaption { margin-top: 1em; color: var(--sub); text-align: center; font-size: .95em }
.viewport { box-shadow: var(--elevation) }
.label { border: 1px solid #fff6; background: #06090f85; backdrop-filter: blur(.66em); border-radius: var(--control-round) }
.handle span { background: #15202c6b; color: white; border: .08em solid #fffd; backdrop-filter: blur(.58em) saturate(160%); box-shadow: inset 0 .06em .15em #fffa,0 .25em 1em #0005; transition: scale .25s var(--spring) }
.viewport:has(input:active) .handle span { scale: 1.16 }
</style>
