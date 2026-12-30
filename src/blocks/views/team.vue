<script setup lang="ts">
import { ref, computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { imageUrl } from '../../engine/markdown'
import { rowsOf, hue } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const members = rowsOf(block)
const selected = ref(0)
const current = computed(()=>members[selected.value])
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><small>{{ members.length }} 人</small></WidgetHead>
    <div class="people" data-stagger>
      <button v-for="([name,role,,picture],i) in members" :key="i" type="button" :aria-pressed="selected===i"
        @focus="selected=i" @click="selected=i">
        <img v-if="imageUrl(picture)" :src="imageUrl(picture)" alt="">
        <span v-else :style="{background:hue(i)}">{{ name.slice(0,1) }}</span>
        <b>{{ name }}</b><small>{{ role }}</small>
      </button>
    </div>
    <p v-if="current" class="w-panel w-fade" :key="selected"><strong>{{ current[0] }}　</strong>{{ current[2] }}</p>
  </section>
</template>

<style scoped>
.people { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(7.1em,100%),1fr)); gap: .55em; margin-block: .8em }
button { display: grid; justify-items: center; gap: .48em; padding: 1em .34em; border-radius: .8em; transition: background-color .26s }
button:hover, [aria-pressed=true] { background: var(--faint) }
img,button span { width: 2.14em; height: 2.14em; border-radius: 50%; display: grid; place-items: center; object-fit: cover; font-size: 1.8em; font-weight: 690; margin-bottom: .33em; color: #1b1c20 }
[aria-pressed=true] :is(span,img) { outline: .09em solid var(--accent); outline-offset: .09em }
small,p { color: var(--sub) }
p strong { color: var(--ink) }
.people button { border-radius: min(.9em,var(--tile-radius)); border: 1px solid transparent; transition: background .25s, border-color .25s }
.people [aria-pressed=true] { background: var(--wash); border-color: var(--wash-edge) }
.people [aria-pressed=true] :is(img,span) { animation: stage-tick .33s var(--glide); outline: .06em solid var(--accent); outline-offset: .12em }
.people + .w-panel { padding: 1.1em 1.36em; background: var(--muted-panel) }
</style>
