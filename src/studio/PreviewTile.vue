<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { Star } from '@lucide/vue'
import { compile } from '../engine/compile'
import { library } from '../blocks/catalog'
import type { Palette } from '../engine/theme'
import SlideStage from '../stage/SlideStage.vue'
import type { Choice } from './collection'
const props = defineProps<{ example: Choice; palette: Palette; saved: boolean }>()
defineEmits<{ choose: []; save: [] }>()
const host = useTemplateRef('host')
const showing = ref(false)
let io: IntersectionObserver | undefined
const slide = computed(() => compile(props.example.example, library).pages[0])
onMounted(() => {
  if (!host.value || !('IntersectionObserver' in window)) { showing.value = true; return }
  io = new IntersectionObserver(entries => { showing.value = entries[0].isIntersecting }, { rootMargin: '220px' })
  io.observe(host.value)
})
onBeforeUnmount(() => io?.disconnect())
</script>
<template>
  <div class="example-tile" ref="host">
    <div class="tile-target">
      <div class="mini-stage" inert aria-hidden="true">
        <SlideStage v-if="showing && slide" :slide="slide" :kit="palette.currentKit.value" :theme="palette.theme.value"
          thumbnail :cue="slide.cues" :scene="palette.scene.value" />
      </div>
      <div class="tile-caption">
        <button type="button" :title="example.description" @click="$emit('choose')">{{ example.title }}</button>
        <small>{{ 'category' in example ? example.category : example.group }}</small>
      </div>
    </div>
    <button type="button" class="tile-star icon-btn" :aria-label="'收藏'+example.title" :aria-pressed="saved" @click="$emit('save')">
      <Star :fill="saved ? 'currentColor' : 'none'" />
    </button>
  </div>
</template>
