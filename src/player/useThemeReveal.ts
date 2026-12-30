import { nextTick, onBeforeUnmount, type Ref } from 'vue'

type Stage = HTMLElement & {
  startViewTransition?: (update: () => Promise<void>) => ViewTransition
}

/** Only photograph the slide. A document transition intercepts pointer
 * events on the Dock and can swallow the next theme or navigation click. */
export function useThemeReveal(stage: Readonly<Ref<HTMLElement | null>>, reduced: () => boolean) {
  let current: ViewTransition | undefined
  let fade: Animation | undefined

  function clear() {
    const el = stage.value
    el?.classList.remove('player-reveal')
    for (const key of ['--reveal-x', '--reveal-y', '--reveal-radius']) el?.style.removeProperty(key)
    current = undefined
  }
  function stop() {
    if (current) { current.skipTransition(); clear() }
    fade?.cancel()
    fade = undefined
  }
  onBeforeUnmount(stop)
  return (apply: () => void, origin?: { x: number; y: number }) => {
    stop()
    const el = stage.value as Stage | null
    if (reduced() || !el) { apply(); return }
    if (!el.startViewTransition) {
      apply()
      fade = el.animate?.([{ opacity: .76 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' })
      return
    }
    const rect = el.getBoundingClientRect()
    const x = origin ? origin.x - rect.left : rect.width / 2
    const y = origin ? origin.y - rect.top : rect.height / 2
    const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))
    el.style.setProperty('--reveal-x', x + 'px')
    el.style.setProperty('--reveal-y', y + 'px')
    el.style.setProperty('--reveal-radius', Math.ceil(radius) + 'px')
    el.classList.add('player-reveal')
    const transition = el.startViewTransition(() => { apply(); return nextTick() })
    current = transition
    void transition.ready.catch(() => { /* a rapid second selection can skip the snapshot */ })
    const done = () => { if (current === transition) clear() }
    void transition.finished.then(done, done)
  }
}
