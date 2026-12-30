<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import {
  ChevronDown, ChevronLeft, ChevronRight, LayoutGrid, Maximize, Minimize, Pause, Play, RotateCcw,
  Settings2, X, TriangleAlert, SearchX, Contrast, Keyboard,
} from '@lucide/vue'
import type { Deck, Slide } from '../engine/model'
import { library } from '../blocks/catalog'
import { plainLabel } from '../engine/markdown'
import { kits, type Palette } from '../engine/theme'
import { usePlayer, transitions, zooms, defaultZoom, scaleLabel, playerControls } from './usePlayer'
import { useThemeReveal } from './useThemeReveal'
import { opaque } from '../ui/appearance'
import DockSwitches, { type DockChange } from './DockSwitches.vue'
import LiquidGlass from '../ui/LiquidGlass.vue'
import SearchBox from '../ui/SearchBox.vue'
import SlideStage from '../stage/SlideStage.vue'
import ThemePicker from '../studio/ThemePicker.vue'
import './player.css'
import './dock.css'

const props = defineProps<{ deck: Deck; title: string; start: number; palette: Palette; reduced: boolean; canClose?: boolean }>()
const emit = defineEmits<{ close: [index: number]; page: [index: number] }>()
const overview = useTemplateRef('overview')
const settings = useTemplateRef('settings')
const overviewActive = ref(false)
const search = useTemplateRef('pageSearch')
const query = ref('')
const awake = ref(false)
let timer: number | undefined
function wake() {
  awake.value = true
  clearTimeout(timer)
  timer = window.setTimeout(() => { awake.value = false }, 1000)
}
function pointerMoved(event: PointerEvent) {
  // A slider drag, drawing stroke or link hover is part of the slide. Leave
  // it undisturbed. The bottom edge and the dock itself still reveal controls.
  if (event.buttons || event.pointerType === 'touch') return
  const distance = window.innerHeight - event.clientY
  if (distance > (window.innerWidth <= 600 ? 152 : 100)) return
  const el = event.target instanceof Element ? event.target : undefined
  if (distance > 12 && el?.closest('.md-stage') && el.closest(playerControls)) return
  wake()
}
function close() {
  pause()
  if (!props.canClose) return
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
  emit('close',position.value.page)
}
function caption(page: Slide) {
  const first = page.nodes[0]
  return plainLabel(page.caption || page.title || (first?.kind === 'component'
    ? first.props.title || library.get(first.name)?.title : first?.text.split('\n')[0].slice(0,45)) || '未命名页面')
}
const pageEntries = computed(() => props.deck.pages.map((page,index)=>({ page, index, label: caption(page) })))
const results = computed(() => {
  const term = query.value.trim().toLowerCase()
  if (!term) return pageEntries.value
  if (/^\d+$/.test(term)) return pageEntries.value.filter(item=>item.index+1===Number(term))
  return pageEntries.value.filter(item=>item.label.toLowerCase().includes(term))
})
function showOverview() {
  pause()
  query.value = ''
  overviewActive.value = true
  overview.value?.showModal()
  void nextTick(() => {
    if (!overview.value?.open) return
    const active = overview.value.querySelector<HTMLElement>('.page-tile > button[aria-current=page]')
    // Let desktop users type right away without opening a touch keyboard.
    if (window.matchMedia?.('(min-width: 601px) and (hover: hover) and (pointer: fine)').matches) search.value?.focus()
    else active?.focus({ preventScroll: true })
    active?.parentElement?.scrollIntoView?.({ block: 'nearest' })
  })
}
function openSettings() { pause(); settings.value?.showModal() }
function choose(index: number) { move({ page: index }); overview.value?.close() }

const stageScreen = useTemplateRef<HTMLDivElement>('stageScreen')
const reveal = useThemeReveal(stageScreen, () => props.reduced)
function changeAppearance({kind,value,origin}: DockChange) {
  if (kind === 'scale') {
    if (value) setScale(Number(value))
    else cycleScale()
    return
  }
  const palette = props.palette
  reveal(() => {
    if (value) {
      const theme = kind === 'kit'
        ? kits.find(k => k.id === value)?.themes[0]
        : palette.currentKit.value.themes.find(t => t.name === value)
      if (theme) palette.setTheme(theme)
    } else if (kind === 'kit') palette.nextKit()
    else palette.nextTheme()
    announce(kind === 'kit' ? palette.currentKit.value.label : palette.theme.value.label)
  },origin)
}

const {
  position, first, last, backward, revision, autoplay, scale, transition, activeTransition, jump, hint, full, slide,
  pause, play, move, replay, announce, cycleScale, setScale, fullscreen, wheel, touchStart, touchEnd, clickSlide,
} = usePlayer(props.start, {
  deck: () => props.deck, close, showOverview, wake, page: index => emit('page', index),
  nextKit: () => changeAppearance({kind:'kit'}),
  nextTheme: () => changeAppearance({kind:'theme'}),
})
const count = computed(() => props.deck.pages.length)
const progress = computed(() => count.value ? (position.value.page + (position.value.cue + 1) / ((slide.value?.cues ?? 0) + 1)) / count.value : 0)
const waiting = computed(() => slide.value && !slide.value.title && slide.value.nodes.every(
  node => node.kind === 'component' && node.props.trigger === 'step' && node.start > position.value.cue,
))
onMounted(() => { if (props.canClose) wake() })
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <main class="presenter" :class="{ awake, backward }" :aria-label="title" @pointermove="pointerMoved" @wheel="wheel"
    :data-skin="palette.theme.value.dark ? 'dark' : 'light'" :data-opaque="opaque || undefined" :data-still="reduced || undefined">
    <div ref="stageScreen" class="screen" @touchstart.passive="touchStart" @touchend.passive="touchEnd"
      @pointerdown="pause" @click="clickSlide">
      <Transition :name="'turn-'+activeTransition" :css="!reduced && activeTransition !== 'cut'">
        <div v-if="slide" :key="position.page" class="present-page">
          <SlideStage :key="revision" :slide="slide" :cue="position.cue" :theme="palette.theme.value"
            :kit="palette.currentKit.value" :pages="count" :index="position.page" :scene="palette.scene.value" :reduced="reduced" :scale="scale/defaultZoom"
            @seek="move({cue:$event})" @jump="move({page:$event})" />
          <button v-if="waiting" type="button" class="await-step" @click="move('next')"><Play /> 点击显示下一步</button>
        </div>
        <div v-else class="no-pages">
          <p>文稿中还没有可放映的内容</p>
          <button v-if="canClose" class="dock-label" type="button" @click="close">退出放映</button>
        </div>
      </Transition>
    </div>
    <div class="dock-hit" :class="{ 'light-glass': !palette.theme.value.dark, 'dock-still': reduced }"
      :style="{ '--dock-accent': palette.theme.value.vars['--color-accent'] }" @focusin="wake" @pointermove="wake">
      <nav class="player-dock" aria-label="放映控制">
        <LiquidGlass class="dock-transport">
          <button type="button" title="上一步 (←)" aria-label="上一步" :disabled="first" @click="move('prev')"><ChevronLeft /></button>
          <button class="page-info" type="button" aria-label="选择页面" title="选择页面 (O)" @click="showOverview">
            <b>{{ slide ? position.page + 1 : 0 }}</b><span>/</span>{{ count }}
            <small v-if="slide?.cues">步 {{ position.cue }}/{{ slide.cues }}</small>
          </button>
          <button type="button" title="下一步 (→)" aria-label="下一步" :disabled="last" @click="move('next')"><ChevronRight /></button>
          <i />
          <button type="button" :title="full ? '退出全屏 (F)' : '全屏 (F)'" :aria-label="full ? '退出全屏' : '全屏'" @click="fullscreen">
            <Minimize v-if="full" /><Maximize v-else />
          </button>
          <button type="button" title="全局预览 (O)" aria-label="全局预览" @click="showOverview"><LayoutGrid /></button>
          <button type="button" :title="autoplay ? '暂停 (P)' : '自动播放 (P)'" :aria-label="autoplay ? '暂停' : '自动播放'"
            :aria-pressed="autoplay" :disabled="!slide" @click="play"><Pause v-if="autoplay" /><Play v-else /></button>
          <button type="button" title="重播本页 (R)" aria-label="重播本页" @click="replay"><RotateCcw /></button>
          <button type="button" title="放映设置" aria-label="放映设置" @click="openSettings">
            <Settings2 /><span v-if="deck.issues.length" class="has-issues" />
          </button>
          <button v-if="canClose" type="button" title="退出放映 (Esc)" aria-label="退出放映" @click="close"><X /></button>
        </LiquidGlass>
        <DockSwitches :palette="palette" :scale="scale" @pause="pause" @wake="wake" @change="changeAppearance" />
      </nav>
    </div>
    <div class="page-progress" :style="{ transform: 'scaleX('+progress+')', background:palette.theme.value.vars['--color-accent'] }" />
    <div v-if="jump || hint" class="player-hint" role="status">{{ jump ? '跳至第 ' + jump + ' 页' : hint }}</div>
    <span v-if="slide" class="sr-only" aria-live="polite">第 {{ position.page+1 }} 页 {{ caption(slide) }}，进度 {{ position.cue }}/{{ slide.cues }}</span>
    <dialog class="overview frosted" ref="overview" aria-label="全局预览" @click.self="overview?.close()" @close="overviewActive = !!overview?.open; wake()">
      <section>
        <header>
          <h2>全局预览 <small aria-live="polite">{{ query.trim() ? results.length+' / ' : '' }}{{ count }} 页</small></h2>
          <SearchBox ref="pageSearch" v-model="query" label="搜索标题或页码" clear-label="清空页面搜索"
            @update:model-value="overview?.scrollTo?.(0,0)" @confirm="results.length===1 && choose(results[0].index)" />
          <button type="button" class="icon-btn" aria-label="关闭预览" autofocus @click="overview?.close()"><X /></button>
        </header>
        <div v-if="overviewActive" class="thumbnails">
          <div v-for="{page,index:i,label} in results" :key="page.line+'-'+revision" class="page-tile">
            <div class="thumb" inert aria-hidden="true">
              <SlideStage :slide="page" :kit="palette.currentKit.value" :theme="palette.theme.value" :cue="page.cues"
                :scene="palette.scene.value" :pages="count" :index="i" thumbnail />
            </div>
            <button type="button" :aria-current="position.page === i ? 'page' : undefined" @click="choose(i)" :title="label">
              <b>{{ i + 1 }}</b> <span>{{ label }}</span>
            </button>
          </div>
          <div v-if="!results.length" class="search-empty" role="status">
            <SearchX />没有匹配的页面
            <button type="button" @click="search?.clear()">查看全部页面</button>
          </div>
        </div>
      </section>
    </dialog>
    <dialog class="play-settings frosted" ref="settings" aria-label="放映设置" @click.self="settings?.close()" @close="wake">
      <section>
        <header>
          <h2>放映设置 <small>{{ palette.theme.value.label }}</small></h2>
          <button type="button" class="icon-btn" aria-label="关闭设置" @click="settings?.close()"><X /></button>
        </header>
        <div class="player-fields">
          <ThemePicker :palette="palette" />
          <label class="property-line"><span>转场效果</span>
            <span class="select-box"><select v-model="transition" aria-label="转场效果" :disabled="reduced">
              <option v-for="(label,name) in transitions" :key="name" :value="name">{{ label }}</option>
            </select><ChevronDown /></span>
          </label>
          <div class="property-line"><span>内容缩放</span>
            <div class="segments" role="group" aria-label="内容缩放">
              <button v-for="n in zooms" :key="n" type="button" :aria-pressed="scale===n" @click="setScale(n)">{{ scaleLabel(n) }}</button>
            </div>
          </div>
          <button class="transparency-switch" role="switch" type="button" :aria-checked="opaque" @click="opaque=!opaque">
            <Contrast />减少透明度<span aria-hidden="true" />
          </button>
          <p v-if="reduced">已跟随系统设置，减少动态效果。</p>
          <details class="presenter-help">
            <summary><Keyboard /> 放映快捷键 <ChevronDown /></summary>
            <p>底栏的套件、主题和缩放可短按切换，也可按住半秒滑到目标选项再松手。</p>
            <dl>
              <dt>分步讲解</dt><dd>← / → / 空格</dd>
              <dt>整页翻页</dt><dd>PageUp / PageDown</dd>
              <dt>套件、主题、缩放</dt><dd>K / T / S</dd>
              <dt>总览、全屏</dt><dd>O / F</dd>
              <dt>自动播放、重播</dt><dd>P / R</dd>
              <template v-if="canClose"><dt>退出放映</dt><dd>Esc</dd></template>
            </dl>
          </details>
          <details v-if="deck.issues.length">
            <summary><TriangleAlert /> 文稿提示 ({{ deck.issues.length }})</summary>
            <p v-for="(issue,i) in deck.issues" :key="i">第 {{ issue.line }} 行 · {{ issue.message }}</p>
          </details>
        </div>
      </section>
    </dialog>
  </main>
</template>
