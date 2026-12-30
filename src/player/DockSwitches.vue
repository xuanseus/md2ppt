<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, useTemplateRef } from 'vue'
import { Box, Check, Moon, Sun } from '@lucide/vue'
import { kits, type Palette, type Theme } from '../engine/theme'
import { scaleLabel, zooms } from './usePlayer'
import LiquidGlass from '../ui/LiquidGlass.vue'

export type SwitchKind = 'kit' | 'theme' | 'scale'
export interface DockChange {
  kind: SwitchKind
  value?: string
  origin?: { x: number; y: number }
}
interface Choice {
  value: string
  label: string
  current: boolean
  sample?: Theme
}
const props = defineProps<{ palette: Palette; scale: number }>()
const emit = defineEmits<{ change: [action: DockChange]; wake: []; pause: [] }>()
const switches = computed(() => [
  { kind:'kit', title:'套件', key:'K', label:props.palette.currentKit.value.label },
  { kind:'theme', title:'主题', key:'T', label:props.palette.theme.value.label },
  { kind:'scale', title:'缩放', key:'S', label:scaleLabel(props.scale) },
] as const)
const menu = ref<SwitchKind>()
const pressed = ref<SwitchKind>()
const active = ref(-1)
const choices = computed<Choice[]>(() => {
  const palette = props.palette
  if (menu.value === 'kit') return kits.map(k => ({
    value:k.id, label:k.label, current:k === palette.currentKit.value, sample:k.themes[0],
  }))
  if (menu.value === 'theme') return palette.currentKit.value.themes.map(t => ({
    value:t.name, label:t.label, current:t === palette.theme.value, sample:t,
  }))
  return zooms.map(n => ({value:String(n),label:scaleLabel(n),current:n === props.scale}))
})
const panelId = 'quick-' + useId()
const panel = useTemplateRef('panel')
const anchorX = ref(0)
const anchorBottom = ref(0)
let trigger: HTMLButtonElement | undefined
let pointer: number | undefined
let timeout: number | undefined

function reset(restoreFocus = false) {
  clearTimeout(timeout)
  window.removeEventListener('pointermove',track,true)
  window.removeEventListener('pointerup',release,true)
  window.removeEventListener('pointercancel',cancelPointer,true)
  window.removeEventListener('keydown',keys,true)
  window.removeEventListener('blur',cancel)
  window.removeEventListener('resize',cancel)
  document.removeEventListener('visibilitychange',cancel)
  const target = trigger
  const id = pointer
  pointer = trigger = undefined
  pressed.value = menu.value = undefined
  active.value = -1
  if (id !== undefined && target?.hasPointerCapture?.(id)) target.releasePointerCapture(id)
  if (restoreFocus) target?.focus({ preventScroll:true })
}
function cancel() { reset(); emit('wake') }
function cancelPointer(event: PointerEvent) {
  if (pointer === event.pointerId) cancel()
}
function begin(element: HTMLButtonElement) {
  trigger = element
  window.addEventListener('keydown',keys,true)
  window.addEventListener('blur',cancel)
  window.addEventListener('resize',cancel)
  document.addEventListener('visibilitychange',cancel)
  emit('pause')
  emit('wake')
}
function show(kind: SwitchKind) {
  if (!trigger) return
  const rect = trigger.getBoundingClientRect()
  anchorX.value = rect.left + rect.width / 2
  anchorBottom.value = window.innerHeight - rect.top + 16
  menu.value = kind
  if (pointer === undefined) focus(choices.value.findIndex(item => item.current))
}
function press(kind: SwitchKind, event: PointerEvent) {
  if (event.button !== 0 || event.isPrimary === false || trigger) return
  const button = event.currentTarget as HTMLButtonElement
  begin(button)
  pressed.value = kind
  pointer = event.pointerId
  // Capture keeps a touch drag owned by the Dock, even above the slide.
  // Window listeners also work with hosts without pointer capture.
  if (button.setPointerCapture) {
    try { button.setPointerCapture(pointer) } catch { /* pointer already left the window */ }
  }
  window.addEventListener('pointermove',track,true)
  window.addEventListener('pointerup',release,true)
  window.addEventListener('pointercancel',cancelPointer,true)
  timeout = window.setTimeout(() => show(kind),500)
}
function buttons() {
  return Array.from(panel.value?.querySelectorAll<HTMLButtonElement>('[role=menuitemradio]') ?? [])
}
function within(el: HTMLElement, e: PointerEvent, tolerance = 0) {
  const r = el.getBoundingClientRect()
  return e.clientX >= r.left-tolerance && e.clientX <= r.right+tolerance &&
    e.clientY >= r.top-tolerance && e.clientY <= r.bottom+tolerance
}
function track(e: PointerEvent) {
  if (e.pointerId !== pointer || !trigger) return
  if (menu.value) active.value = buttons().findIndex(el => within(el,e))
  else if (!within(trigger,e,8)) cancel()
}
function select(index: number) {
  const kind = menu.value
  const item = choices.value[index]
  const origin = { x:anchorX.value, y:window.innerHeight-anchorBottom.value+34 }
  reset(pointer === undefined)
  emit('wake')
  if (kind && item && !item.current) emit('change',{ kind, value:item.value, origin })
}
function release(e: PointerEvent) {
  if (e.pointerId !== pointer || !trigger || !pressed.value) return
  if (menu.value) {
    select(buttons().findIndex(el => within(el,e)))
    return
  }
  const kind = pressed.value
  const over = within(trigger,e,5)
  cancel()
  if (over) emit('change',{ kind, origin:{ x:e.clientX, y:e.clientY } })
}
function activate(kind: SwitchKind, event: MouseEvent) {
  // Physical clicks were already handled by pointerup, including long holds.
  if (event.detail === 0 && !trigger) { emit('wake'); emit('change',{ kind }) }
}
function focus(index: number) {
  const n = choices.value.length
  active.value = (index+n)%n
  void nextTick(() => buttons()[active.value]?.focus({ preventScroll:true }))
}
function openMenu(kind: SwitchKind, event: Event) {
  if (trigger) return
  begin(event.currentTarget as HTMLButtonElement)
  show(kind)
}
function keys(event: KeyboardEvent) {
  if (event.key === 'Tab') { reset(true); emit('wake'); return }
  event.stopPropagation()
  if (event.key === 'Escape') { event.preventDefault(); select(-1); return }
  if (event.ctrlKey || event.altKey || event.metaKey) return
  event.preventDefault()
  if (!menu.value || pointer !== undefined) return
  switch (event.key) {
    case 'ArrowDown': case 'ArrowRight': focus(active.value + 1); break
    case 'ArrowUp': case 'ArrowLeft': focus(active.value - 1); break
    case 'Home': focus(0); break
    case 'End': focus(choices.value.length-1); break
    case ' ': case 'Enter': select(active.value); break
  }
}
onBeforeUnmount(() => reset())
</script>

<template>
  <LiquidGlass class="dock-switches" role="group" aria-label="演示外观" :data-kit="palette.currentKit.value.id" :data-selecting="menu || pressed">
    <button v-for="entry in switches" :key="entry.kind" type="button" :class="'switch-'+entry.kind"
      :title="entry.title+' · '+entry.label+'　单击切换，长按滑选 ('+entry.key+')'"
      :aria-label="'切换'+entry.title" :aria-description="entry.label+'。短按循环，长按滑选，方向键展开列表。'"
      :aria-keyshortcuts="entry.key" aria-haspopup="menu" :aria-expanded="menu===entry.kind"
      :aria-controls="menu===entry.kind ? panelId : undefined" :data-pressing="pressed===entry.kind || undefined"
      @pointerdown="press(entry.kind,$event)" @lostpointercapture="cancelPointer"
      @click.stop="activate(entry.kind,$event)" @contextmenu.prevent="openMenu(entry.kind,$event)"
      @keydown.down.prevent.stop="openMenu(entry.kind,$event)" @keydown.up.prevent.stop="openMenu(entry.kind,$event)">
      <Box v-if="entry.kind==='kit'" />
      <template v-else-if="entry.kind==='theme'">
        <Moon v-if="palette.theme.value.dark" /><Sun v-else />
        <span class="dock-dot" aria-hidden="true" />
      </template>
      <span class="switch-label">{{ entry.label }}</span>
    </button>
  </LiquidGlass>

  <div v-if="menu" class="dock-shield" @click.stop="cancel" @contextmenu.prevent="cancel" />
  <div v-if="menu" ref="panel" :id="panelId" class="dock-popover" :data-menu="menu"
    :style="{ '--anchor':anchorX+'px', '--lift':anchorBottom+'px', '--items':choices.length }">
    <LiquidGlass class="dock-options" role="menu" :aria-label="'选择'+switches.find(item=>item.kind===menu)?.title">
      <button v-for="(option,i) in choices" :key="option.value" type="button" role="menuitemradio"
        :aria-checked="option.current" :data-highlighted="active===i || undefined" :tabindex="active===i ? 0 : -1"
        @click.stop="select(i)">
        <span v-if="option.sample" class="sample-colors" aria-hidden="true"
          :style="{ '--sample': option.sample.vars['--color-accent'], '--surface-color': option.sample.vars['--color-background'] }" />
        <span>{{ option.label }}</span>
        <Check v-if="option.current" aria-hidden="true" />
      </button>
    </LiquidGlass>
  </div>
</template>
