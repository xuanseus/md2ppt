<script setup lang="ts">
import { vTravel } from '../../engine/feedback'
import FrameSwap from '../FrameSwap.vue'
import type { BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { imageUrl } from '../../engine/markdown'
import { mediaItems } from '../data'
import StepControls from '../StepControls.vue'

const { block } = defineProps<{ block: BlockNode }>()
const items = mediaItems(block)
const { step, setStep } = useSteps(block)
</script>

<template>
  <section class="gallery" aria-roledescription="轮播图" :aria-label="block.props.title || '图片轮播'">
    <template v-if="items[step]">
      <figure>
        <FrameSwap :index="step">
          <img :src="imageUrl(items[step].src)" :alt="items[step].alt"
          :style="{ objectFit: block.props.fit === 'contain' ? 'contain' : 'cover' }">
        </FrameSwap>
        <figcaption aria-live="polite">
          <span v-if="block.props.title">{{ block.props.title }}</span>
          <strong :key="step">{{ items[step].caption }}</strong>
        </figcaption>
      </figure>
      <footer>
        <div class="filmstrip" v-travel="step" data-stagger>
          <button v-for="(item,i) in items" type="button" :key="i" :aria-pressed="i === step"
            :aria-label="'第 '+(i+1)+' 张，'+item.caption" @click="setStep(i)">
            <img :src="imageUrl(item.src)" alt="">
            <i v-if="step===i" data-travel="print" aria-hidden="true" />
          </button>
        </div>
        <StepControls :step="step" :count="block.count" @change="setStep" />
      </footer>
    </template>
    <p v-else class="md-fallback">每行写入一张 Markdown 图片和说明</p>
  </section>
</template>
<style scoped>
.gallery { display: grid; gap: 1.02em; min-width: 0; grid-template-columns: minmax(0,1fr) }
figure { border-radius: var(--tile-radius); position: relative; margin: 0; width: 100%; height: min(52cqw, 55cqh); overflow: hidden; background: var(--panel) }
img { width: 100%; height: 100%; display: block; object-fit: cover; object-position: 50% 35% }
figure { box-shadow: var(--elevation) }
figcaption { display: grid; gap: .28em; color: white; padding: 3em 1.7em 1.3em; position: absolute; inset: auto 0 0; background: linear-gradient(transparent, #080c15b5) }
figcaption span { font-size: .88em; letter-spacing: .12em }
figcaption strong { font-size: 1.68em; animation: appear-up .35s both }
footer, .filmstrip { display: flex; align-items: center; gap: 1em; flex-wrap: wrap }
footer { justify-content: space-between }
.filmstrip { gap: .8em; margin-left: .28em }
.filmstrip button { width: 4.8em; aspect-ratio: 1.6; border-radius: .55em; position: relative; opacity: .68; transition: opacity .23s }
.filmstrip button[aria-pressed=true] { opacity: 1 }
.filmstrip button:hover { opacity: 1 }
.filmstrip button img { border-radius: inherit }
.filmstrip button i { position: absolute; inset: -.24em; border: .12em solid var(--strong); border-radius: .72em; pointer-events: none }
figcaption { background: linear-gradient(transparent, #060914d9); gap: .24em; text-shadow: 0 .08em .45em #000a }
figcaption span { display: flex; gap: .66em; align-items: center; font-size: .8em }
figcaption span::before { content: ''; height: .13em; width: 1.8em; background: var(--accent) }
@container (width < 25em) {
  .filmstrip button { width: 3.4em }
  figcaption { padding: 1em }
  figcaption strong { font-size: 1.22em }
}
</style>
