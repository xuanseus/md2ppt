<script setup lang="ts">
import { computed } from 'vue'
import { type Slide, numberIn } from '../engine/model'
import type { Kit, Theme } from '../engine/theme'
import { themeStyle, resolveScene, type Scene } from '../engine/theme'
import Backdrop from './Backdrop.vue'
import { columns, fillLastRow, gridStyle, pageColumns } from '../engine/layout'
import { provideRuntime } from '../engine/runtime'
import { vEntry } from '../engine/motion'
import { vFit } from './fit'
import BlockList from './BlockList.vue'
import MarkdownText from './MarkdownText.vue'
import './workshop.css'

const props = withDefaults(defineProps<{
  slide: Slide
  kit: Kit
  theme: Theme
  cue?: number
  reduced?: boolean
  thumbnail?: boolean
  scale?: number
  pages?: number
  index?: number
  scene?: Scene
}>(), { cue: 0, scale: 1, pages: 1, index: 0, scene: 'auto' })
const emit = defineEmits<{ seek: [cue: number]; jump: [page: number] }>()
const reduced = computed(() => props.thumbnail || props.reduced)
provideRuntime(props.slide, {
  cue: computed(() => props.cue), reduced, thumbnail: props.thumbnail, seek: n => emit('seek', n),
  pages: props.pages, jump: page => emit('jump', page),
})

const opts = computed(() => props.slide.options)
const home = computed(() => Number(opts.value.home))
const showHome = computed(() => Number.isInteger(home.value) && home.value > 0 && home.value <= props.pages && home.value !== props.index+1)
const layout = computed(() => {
  if (opts.value.layout && opts.value.layout !== 'auto') return opts.value.layout
  if (props.slide.nodes.some(n => n.kind === 'component')) return 'stack'
  return props.slide.level === 1 ? 'cover' : 'content'
})
const grid = computed(() => columns.has(layout.value))
const article = computed(() => !props.slide.nodes.length || props.slide.nodes.some(n=>n.kind==='markdown'))
const prominent = computed(() => /^(cover|section|quote)/.test(layout.value))
const scene = computed(() => resolveScene(props.kit.id, props.scene, opts.value.scene, prominent.value))
const cols = computed(() => pageColumns(opts.value))
const fillEnd = computed(() => fillLastRow(props.slide))
const standalone = computed(() => props.slide.nodes.length === 1 && props.slide.nodes[0].kind === 'component')
const entry = computed(() => ({
  name: opts.value.anim || 'none', active: true, reduced: reduced.value,
  duration: numberIn(opts.value.duration, 100, 2000, 500), delay: numberIn(opts.value.delay, 0, 2000, 0),
  ease: opts.value.ease, stagger: numberIn(opts.value.stagger, 0, 300, 75),
}))
</script>

<template>
  <article class="md-stage" :data-kit="kit.id" :data-theme="theme.name" :data-light="!theme.dark || undefined" :data-layout="layout" :data-design="opts.design"
    :class="{ 'md-still': reduced, 'md-thumbnail': thumbnail, 'md-article': article }" :data-scene="scene"
    :style="{ ...themeStyle(theme), '--scale': scale, colorScheme: theme.dark ? 'dark' : 'light' }">
    <Backdrop v-if="scene !== 'plain'" :scene="scene" :prominent="prominent || !!opts.scene || props.scene!=='auto'" />
    <div v-fit v-entry="entry" class="md-sheet" :class="{ 'only-block': standalone && !slide.title }">
      <div class="md-content">
        <header v-if="slide.title" class="md-heading">
          <span v-if="(article || opts.design==='workshop') && !prominent && pages > 1 && layout!=='content-centered'" class="md-folio" aria-hidden="true">
            {{ String(index+1).padStart(2,'0') }} <i /> {{ String(pages).padStart(2,'0') }}
          </span>
          <div v-if="opts.label || opts.num || opts.icon || showHome" class="md-kicker">
            <button v-if="showHome" type="button" class="md-return"
              :aria-label="'返回第 ' + home + ' 页目录'" title="返回目录" @click="emit('jump',home-1)">
              <svg viewBox="0 0 18 18" aria-hidden="true" fill="currentColor">
                <rect x="1" y="1" width="6.6" height="6.6" rx="1.5"/><rect x="10.4" y="1" width="6.6" height="6.6" rx="1.5"/>
                <rect x="1" y="10.4" width="6.6" height="6.6" rx="1.5"/><rect x="10.4" y="10.4" width="6.6" height="6.6" rx="1.5"/>
              </svg>
            </button>
            {{ opts.label || opts.num || opts.icon }}
          </div>
          <h1><MarkdownText inline :text="slide.title" /></h1>
        </header>
        <div v-if="slide.nodes.length" class="md-body" data-stagger
          :class="{ 'md-grid': grid, 'md-single': standalone, 'md-bento': layout === 'bento', 'md-wide-end': fillEnd }"
          :style="grid ? gridStyle(cols, numberIn(opts.gap, 0, 40, 14)) : undefined">
          <BlockList :nodes="slide.nodes" :cols="cols" :bento="layout === 'bento'" :fill-end="fillEnd" :motion="!opts.anim && !grid" />
        </div>
      </div>
    </div>
  </article>
</template>
