import type { Directive } from 'vue'

// Component feedback belongs to the changed control. Leave GSAP's entrance
// transform and the fit/zoom transform of its ancestors alone.
const playing = new WeakMap<Element, Animation>()
function stop(el: Element) {
  playing.get(el)?.cancel()
  playing.delete(el)
}

function run(el: HTMLElement, frames: Keyframe[], duration: number) {
  stop(el)
  if (!el.animate || el.closest('.md-still, [hidden], .is-waiting')) return
  const animation = el.animate(frames, { duration, easing: 'cubic-bezier(.2,.76,.22,1)' })
  playing.set(el, animation)
  animation.onfinish = () => {
    if (playing.get(el) === animation) playing.delete(el)
  }
}

/** v-shift:panel="index" uses the direction of navigation even on rewind. */
export const vShift: Directive<HTMLElement, unknown> = {
  updated(el, { value, oldValue, arg }) {
    if (el.closest('.md-still')) { stop(el); return }
    if (Object.is(value, oldValue)) return
    const dir = typeof value === 'number' && typeof oldValue === 'number' && value < oldValue ? -1 : 1
    if (arg === 'tick') {
      if (value) run(el, [{ scale: '.78' }, { scale: '1.08', offset: .55 }, { scale: '1' }], 300)
      else stop(el)
    } else if (arg === 'value') {
      run(el, [{ translate: `0 ${dir * .27}em`, opacity: .45 }, { translate: '0 0', opacity: 1 }], 230)
    } else {
      run(el, [{ translate: `${dir * 1.15}em 0`, opacity: .35 }, { translate: '0 0', opacity: 1 }], 340)
    }
  },
  beforeUnmount: stop,
}

type Positions = Map<string, DOMRect>
const origins = new WeakMap<HTMLElement, Positions>()
const movable = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>('[data-travel]'))
  .filter(el => el.closest('[data-travel-group]') === root)

/** Match pieces even when Vue has moved them across lists or recreated them.
 * Capture the currently displayed position so a quick second action is smooth. */
export const vTravel: Directive<HTMLElement, unknown> = {
  mounted(el) { el.dataset.travelGroup = '' },
  beforeUpdate(el, { value, oldValue }) {
    if (value === oldValue || !el.animate || el.closest('.md-still')) return
    const items = movable(el)
    origins.set(el, new Map(items.map(item => [item.dataset.travel!, item.getBoundingClientRect()])))
    items.forEach(stop)
  },
  updated(el) {
    const old = origins.get(el)
    origins.delete(el)
    if (el.closest('.md-still')) { movable(el).forEach(stop); return }
    if (!old || !el.offsetWidth) return
    const scale = el.getBoundingClientRect().width / el.offsetWidth
    if (!scale) return
    const items = movable(el).map(item => ({ item, to: item.getBoundingClientRect() }))
    for (const { item, to } of items) {
      const from = old.get(item.dataset.travel!)
      if (!from?.width || !to.width || !to.height) continue
      const x = (from.x - to.x + (from.width - to.width) / 2) / scale
      const y = (from.y - to.y + (from.height - to.height) / 2) / scale
      if (Math.abs(x) + Math.abs(y) + Math.abs(from.width - to.width) < 1) continue
      run(item, [
        { translate: `${x}px ${y}px`, scale: String(from.width / to.width) + ' 1' },
        { translate: '0 0', scale: '1 1' },
      ], 390)
    }
  },
  beforeUnmount(el) { origins.delete(el); movable(el).forEach(stop) },
}

// Keep native keyboard, focus and touch handling. Read the browser's clamped
// range value after Vue has updated both v-model and the min/max attributes.
function paintRail(el: HTMLInputElement) {
  const min = +el.min, max = el.max ? +el.max : 100
  const portion = max > min ? (+el.value - min) / (max - min) : 0
  el.style.setProperty('--portion', Math.max(0, Math.min(1, portion)) * 100 + '%')
}
export const vRail: Directive<HTMLInputElement> = { mounted: paintRail, updated: paintRail }
