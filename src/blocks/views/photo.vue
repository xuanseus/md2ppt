<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { Expand, X } from '@lucide/vue'
import { type BlockNode, bodyOf } from '../../engine/model'
import { imageUrl } from '../../engine/markdown'

const { block } = defineProps<{ block: BlockNode }>()
const dialog = useTemplateRef('dialog')
const src = imageUrl(block.props.image)
</script>

<template>
  <figure>
    <button type="button" class="zoom" aria-label="放大照片" @click="dialog?.showModal()">
      <img class="w-photo" :src="src" :alt="block.props.alt" />
      <span><Expand /></span>
    </button>
    <figcaption class="w-row"><span class="w-note">{{ bodyOf(block) }}</span><span class="w-mono">{{ block.props.credit }}</span></figcaption>
    <dialog ref="dialog" class="lightbox" aria-label="照片大图" @click="dialog?.close()">
      <img :src="src" :alt="block.props.alt">
      <button type="button" aria-label="关闭大图"><X /></button>
    </dialog>
  </figure>
</template>

<style scoped>
.zoom { display: block; width: 100%; position: relative; overflow: hidden; border-radius: var(--tile-radius) }
.zoom img { height: min(60cqw,62cqh); transition: transform .36s }
.zoom:hover img { transform: scale(1.026) }
.zoom span, .lightbox button { color: white; display: grid; place-items: center; position: absolute; top: 1em; right: 1em; width: 2.46em; height: 2.46em; background: #141519ab; border-radius: 50% }
figcaption { margin-top: .92em; gap: .6em }
dialog.lightbox { width: 96vw; height: 92dvh; max-width: 96vw; max-height: 92dvh; border: none; padding: 0; background: transparent; overflow: hidden; font-size: 18px }
dialog.lightbox::backdrop { background: #06080aee }
.lightbox img { display: block; width: 100%; height: 100%; object-fit: contain }
.zoom, .lightbox img { box-shadow: var(--elevation) }
.zoom span,.lightbox button { border: 1px solid #fffa; background: #08121e63; backdrop-filter: blur(.65em) saturate(1.5); box-shadow: 0 .18em .5em #0003, inset 0 .05em 0 #fff6; transition: scale .3s var(--spring) }
.zoom:hover span, .lightbox button:hover { scale: 1.11 }
.lightbox[open] img { animation: canvas-focus .38s var(--glide) backwards }
figcaption .w-mono { font-size: .77em; letter-spacing: .085em }
</style>
