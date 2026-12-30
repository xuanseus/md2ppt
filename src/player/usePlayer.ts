import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import type { Deck } from '../engine/model'
import { autoplayHold } from '../engine/runtime'
import { keyboardCommand, navigate, type Command } from '../engine/playback'

export const transitions = { auto: '跟随页面', glide: '平移', dissolve: '淡化', depth: '推进', cut: '直接切换' }
export type TransitionName = keyof typeof transitions
export const zooms = [1, 1.25, 1.5]
export const defaultZoom = zooms[1]
export const scaleLabel = (n: number) => n + '×'

// The original player stores a step index, including on file:// when allowed.
function initialZoom() {
  try {
    const index = localStorage.getItem('content-scale')
    if (index && /^[012]$/.test(index)) return zooms[Number(index)]
  } catch { /* private or restricted file context */ }
  return defaultZoom
}
export const playerControls = 'dialog, button, input, label, select, textarea, summary, a, video, audio, [contenteditable], [role="button"], [role="slider"], [data-interactive]'
const target = (event: Event) => event.target instanceof Element ? event.target : undefined

// An icon may already be gone when the slide handler runs (play → pause).
// The original dispatch path still contains its button, unlike target.closest().
export function controlClick(event: MouseEvent) {
  return event.defaultPrevented || event.composedPath().some(node =>
    node instanceof Element && node.matches(playerControls))
}

interface PlayerHooks {
  deck: () => Deck
  page: (index: number) => void
  close: () => void
  showOverview: () => void
  nextKit: () => void
  nextTheme: () => void
  wake: () => void
}

export function usePlayer(start: number, hooks: PlayerHooks) {
  const pages = computed(() => hooks.deck().pages)
  const position = ref(navigate(pages.value, { page: 0, cue: 0 }, { page: start }))
  const slide = computed(() => pages.value[position.value.page])
  const first = computed(() => position.value.page === 0 && position.value.cue === 0)
  const last = computed(() => !slide.value || (position.value.page === pages.value.length - 1 && position.value.cue === slide.value.cues))
  const backward = ref(false)
  const revision = ref(0)
  const autoplay = ref(false)
  const scale = ref(initialZoom())
  const transition = ref<TransitionName>('auto')
  const activeTransition = computed(() => {
    if (transition.value !== 'auto') return transition.value
    const effect = slide.value?.options.transition
    return effect && effect !== 'auto' && Object.hasOwn(transitions,effect) ? effect : 'glide'
  })
  const jump = ref('')
  const hint = ref('')
  const full = ref(!!document.fullscreenElement)
  let jumpTimer: number | undefined
  let hintTimer: number | undefined

  function pause() { autoplay.value = false }
  const holds = new Set<symbol>()
  provide(autoplayHold, (owner, active) => {
    if (active) {
      holds.add(owner)
      pause()
    } else holds.delete(owner)
  })
  function move(command: Command, automatic = false) {
    if (automatic && (!autoplay.value || holds.size)) return
    if (!automatic) pause()
    const next = navigate(pages.value, position.value, command)
    backward.value = next.page < position.value.page
    position.value = next
    if (last.value) pause()
  }
  watch(hooks.deck, () => {
    move(position.value)
    revision.value++
  })
  watch(() => position.value.page, n => hooks.page(n), { immediate: true })
  watch(autoplay, (playing, _, cleanup) => {
    if (!playing) return
    const id = window.setInterval(() => move('next', true), 3000)
    cleanup(() => clearInterval(id))
  })
  function play() {
    if (!slide.value) return
    if (holds.size) return announce('倒计时进行中，自动播放已暂停')
    if (last.value) move('first')
    autoplay.value = !autoplay.value
  }
  function replay() { move({ cue: 0 }); revision.value++ }
  function announce(message: string) {
    clearTimeout(hintTimer)
    hint.value = message
    hintTimer = window.setTimeout(() => { hint.value = '' }, 1600)
  }
  function setScale(value: number) {
    const index = zooms.indexOf(value)
    if (index < 0) return
    scale.value = value
    try { localStorage.setItem('content-scale',String(index)) } catch { /* session only */ }
    announce('缩放 · ' + scaleLabel(value))
  }
  function cycleScale() { setScale(zooms[(zooms.indexOf(scale.value) + 1) % zooms.length]) }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen()
      else announce('此浏览器暂不支持全屏')
    } catch { announce('浏览器未允许全屏，请使用系统全屏快捷键') }
  }
  function changeFullscreen() { full.value = !!document.fullscreenElement }
  function goToPage() {
    if (jump.value) move({ page: +jump.value - 1 })
    jump.value = ''
    clearTimeout(jumpTimer)
  }
  function key(event: KeyboardEvent) {
    const el = target(event)
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.isComposing ||
      document.querySelector('dialog[open]')) return
    const k = event.key
    if (k !== 'Escape' && el?.closest('input, select, textarea, video, audio, [contenteditable], [role=slider]')) return
    if (el?.closest('[role=tablist]') && (/^Arrow/.test(k) || ['Home','End'].includes(k))) return
    if (el?.closest(playerControls) && (k === ' ' || k === 'Enter')) return
    const command = keyboardCommand(k)
    if (command) move(command)
    else if (/^\d$/.test(k)) {
      jump.value = (jump.value + k).slice(-Math.max(3, String(pages.value.length).length))
      clearTimeout(jumpTimer)
      jumpTimer = window.setTimeout(goToPage, 850)
    } else if (k === 'Enter' && jump.value) goToPage()
    else if (k === 'Escape') {
      if (jump.value) { jump.value = ''; clearTimeout(jumpTimer) }
      else if (!document.fullscreenElement) hooks.close()
    } else if (k.toLowerCase() === 'o' || (k === 'Tab' && !event.shiftKey &&
      !document.querySelector('.presenter .md-stage :is(a,button,input,summary,audio,video,[tabindex])') && el === document.body)) {
      hooks.showOverview()
    } else {
      switch (k.toLowerCase()) {
        case 'p': play(); break
        case 'r': replay(); break
        case 'f': void fullscreen(); break
        case 'k': hooks.nextKit(); break
        case 't': hooks.nextTheme(); break
        case 'a': {
          const keys = Object.keys(transitions) as TransitionName[]
          transition.value = keys[(keys.indexOf(transition.value) + 1) % keys.length]
          announce('转场 · ' + transitions[transition.value])
          break
        }
        case 's': cycleScale(); break
        default: return
      }
    }
    event.preventDefault()
    if (k.toLowerCase()==='p') hooks.wake()
  }

  // Treat a wheel gesture like one click, including the inertial tail of a
  // trackpad fling. Reversing direction starts a fresh gesture immediately.
  let wheelConsumed = false
  let wheelSum = 0
  let wheelLast = -Infinity
  function wheel(event: WheelEvent) {
    if (event.ctrlKey || event.metaKey || target(event)?.closest('dialog, .dock-hit')) return
    event.preventDefault()
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    const delta = event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? window.innerHeight : 1)
    const now = performance.now()
    if (now - wheelLast > 190 || delta * wheelSum < 0) {
      wheelSum = 0
      wheelConsumed = false
    }
    wheelLast = now
    if (wheelConsumed) return
    wheelSum += delta
    if (Math.abs(wheelSum) < 36) return
    move(wheelSum > 0 ? 'next' : 'prev')
    wheelConsumed = true
  }

  let touch: { x: number; y: number; dock: boolean } | undefined
  let swiped = -Infinity
  function touchStart(event: TouchEvent) {
    const point = event.touches[0]
    touch = event.touches.length === 1 && !target(event)?.closest(playerControls)
      ? { x:point.clientX, y:point.clientY, dock:point.clientY >= window.innerHeight - Math.min(72,window.innerHeight*.13) }
      : undefined
    if (touch?.dock) hooks.wake()
  }
  function touchEnd(event: TouchEvent) {
    if (!touch) return
    const end = event.changedTouches[0]
    const dx = touch.x - end.clientX
    const dy = touch.y - end.clientY
    // A tap on the lower edge reveals the controls. Do not also treat the
    // compatibility click generated by the browser as a slide advance.
    if (touch.dock) swiped = performance.now()
    touch = undefined
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swiped = performance.now()
      move(dx > 0 ? 'next' : 'prev')
    }
  }
  function clickSlide(event: MouseEvent) {
    if (controlClick(event) || !window.getSelection()?.isCollapsed || performance.now() - swiped < 450) return
    move('next')
  }
  function visibility() { if (document.hidden) pause() }
  onMounted(() => {
    window.addEventListener('keydown', key)
    document.addEventListener('fullscreenchange', changeFullscreen)
    document.addEventListener('visibilitychange', visibility)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', key)
    document.removeEventListener('fullscreenchange', changeFullscreen)
    document.removeEventListener('visibilitychange', visibility)
    clearTimeout(jumpTimer)
    clearTimeout(hintTimer)
  })
  return {
    position, first, last, backward, revision, autoplay, scale, transition, activeTransition, jump, hint, full, slide,
    pause, play, move, replay, announce, setScale, cycleScale, fullscreen, wheel, touchStart, touchEnd, clickSlide,
  }
}
