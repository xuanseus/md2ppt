import { gsap } from 'gsap'
import { onBeforeUnmount, onMounted, ref, watch, type Directive } from 'vue'
import { motionNames } from './registry'

export function useReducedMotion() {
  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const reduced = ref(media?.matches ?? false)
  const sync = () => { reduced.value = media.matches }
  onMounted(() => media?.addEventListener('change', sync))
  onBeforeUnmount(() => media?.removeEventListener('change', sync))
  return reduced
}

type MotionOptions = {
  name: string
  duration: number
  delay: number
  active: boolean
  reduced: boolean
  ease?: string
  stagger?: number
  miniature?: boolean
}

const starts: Record<Exclude<keyof typeof motionNames, 'none'>, gsap.TweenVars> = {
  'fade-up': { y: 18 }, fade: {}, 'slide-left': { x: 42 }, 'slide-right': { x: -42 },
  'slide-down': { y: -26 }, scale: { scale: .91 }, pop: { scale: .78 },
  flip: { rotationX: -55, transformPerspective: 850 }, blur: { filter: 'blur(9px)' },
  wipe: { clipPath: 'inset(0 100% 0 0)' }, 'stagger-up': { y: 18 }, 'stagger-scale': { scale: .86 },
  'zoom-out': { scale: 1.13 }, tilt: { scale: .93, rotation: -5, y: 20 },
  turn: { rotationY: 65, transformPerspective: 780 },
  curtain: { clipPath: 'inset(50% 0% 50% 0%)' }, iris: { clipPath: 'circle(0% at 50% 50%)' },
  'stagger-left': { x: 32 }, 'stagger-right': { x: -32 }, 'stagger-pop': { y: 12, scale: .68 },
  lens: { scale: 1.055, filter: 'blur(7px)' },
  glide: { x: -34, rotation: -1.8, scale: .965 },
  aperture: { clipPath: 'inset(0% 50% 0% 50%)' },
  'sweep-up': { clipPath: 'inset(100% 0% 0% 0%)', y: 14 },
  'stagger-focus': { filter: 'blur(5px)', y: 9, scale: .985 },
  'stagger-center': { scale: .9, y: 14 },
  'stagger-wipe': { clipPath: 'inset(0% 100% 0% 0%)' },
  'stagger-cascade': { x: (i: number) => i % 2 ? 16 : -16, y: -12 },
}
const easing: Record<string,string> = {
  smooth: 'power3.out', inout: 'power2.inOut', spring: 'back.out(1.65)', linear: 'none',
}

// Reverting a context restores the original inline styles even if a replay
// interrupts an in-flight tween. Do not rely on an animationend event.
const contexts = new WeakMap<HTMLElement, gsap.Context>()
function stop(el: HTMLElement) {
  contexts.get(el)?.revert()
  contexts.delete(el)
}

export function playEntry(el: HTMLElement, options: MotionOptions) {
  stop(el)
  const { name, duration, delay, active, reduced } = options
  if (!active || reduced || !Object.hasOwn(starts, name)) return
  const group = name.startsWith('stagger-') ? el.querySelector('[data-stagger]') : null
  // A nested component with its own timing (including a click cue) controls
  // its own opacity and transform. Never let two timelines own that node.
  const targets = group?.children.length
    ? Array.from(group.children).filter(child => !child.hasAttribute('data-own-entry'))
    : [el]
  if (!targets.length) return
  const ctx = gsap.context(() => {
    const timeline = gsap.timeline({ delay: Math.max(0, delay) / 1000 })
    const from: gsap.TweenVars = { ...starts[name as keyof typeof starts], opacity: 0 }
    if (options.miniature) {
      if (typeof from.x === 'number') from.x *= .27
      if (typeof from.y === 'number') from.y *= .4
      if (name === 'stagger-cascade') from.x = (i: number) => i % 2 ? 5 : -5
      if (from.filter) from.filter = 'blur(2px)'
    }
    const preset = name.endsWith('pop') ? easing.spring : easing.smooth
    const each = Math.min((options.stagger ?? 75) / 1000, 1.6 / Math.max(1, targets.length - 1))
    const vars: gsap.TweenVars = {
      duration: duration / 1000,
      ease: options.ease && Object.hasOwn(easing, options.ease) ? easing[options.ease] : preset,
      stagger: name === 'stagger-center' ? { each, from: 'center' } : each,
      clearProps: Object.keys(from).join(','),
    }
    // Browsers report a default clip-path of "none", so give GSAP two
    // compatible shapes for these reveals instead of snapping to the end.
    if (from.clipPath) timeline.fromTo(targets, from, {
      ...vars, opacity: 1, ...(from.y ? { y: 0 } : {}),
      clipPath: name === 'iris' ? 'circle(72% at 50% 50%)' : 'inset(0% 0% 0% 0%)',
    })
    else timeline.from(targets, { ...from, ...vars })
  }, el)
  contexts.set(el, ctx)
}

export const vEntry: Directive<HTMLElement, MotionOptions> = {
  mounted(el, { value }) { playEntry(el, value) },
  updated(el, { value, oldValue }) {
    if (!oldValue || (Object.keys(value) as (keyof MotionOptions)[]).some(k => value[k] !== oldValue[k]))
      playEntry(el, value)
  },
  beforeUnmount: stop,
}

export function useAnimatedNumber(value: () => number, reduced: () => boolean) {
  const current = ref(0)
  let tween: gsap.core.Tween | undefined
  function update(initial = false) {
    tween?.kill()
    const target = value()
    if (reduced()) { current.value = target; return }
    const state = { value: current.value }
    tween = gsap.to(state, {
      value: target, duration: initial ? .85 : .24, ease: 'power2.out',
      onUpdate: () => { current.value = state.value },
    })
  }
  onMounted(() => update(true))
  watch([value, reduced], () => update())
  onBeforeUnmount(() => { tween?.kill() })
  return current
}

type TransitionScope = HTMLElement & {
  startViewTransition?: (update: () => Promise<void>) => { ready: Promise<void> }
}

/** A local switch must never freeze the entire slide or cover the player controls. */
export function changePanel(scope: TransitionScope | null, reduced: boolean, update: () => Promise<void>) {
  if (reduced || !scope?.startViewTransition) { void update(); return }
  const transition = scope.startViewTransition(update)
  void transition.ready.catch(() => { /* superseded by a rapid interaction */ })
}
