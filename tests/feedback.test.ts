import { afterEach, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref, withDirectives, type App } from 'vue'
import { vShift, vTravel } from '../src/engine/feedback'

let app: App | undefined
afterEach(() => {
  app?.unmount()
  app = undefined
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

// jsdom does not implement Web Animations. Use the real directive lifecycle
// and record only the frames sent to the browser.
function observeMotion(el: HTMLElement) {
  const cancellations: ReturnType<typeof vi.fn>[] = []
  const animate = vi.fn((_frames: Keyframe[]) => {
    const cancel = vi.fn()
    cancellations.push(cancel)
    return { cancel, onfinish: null }
  })
  Object.defineProperty(el, 'animate', { value: animate, configurable: true })
  return { animate, cancellations }
}

it('interrupts panel motion and reverses direction without affecting the entrance transform', async () => {
  const active = ref(0)
  const reduced = ref(false)
  const root = document.body.appendChild(document.createElement('main'))
  app = createApp(() => h('article', { class: reduced.value ? 'md-still' : '' }, [
    withDirectives(h('div', { style: { transform:'scale(.86)' } }, String(active.value)), [[vShift, active.value, 'panel']]),
  ]))
  app.mount(root)
  const panel = root.querySelector('div')!
  const { animate, cancellations } = observeMotion(panel)
  active.value = 2
  await nextTick()
  expect(animate.mock.calls[0][0][0].translate).toBe('1.15em 0')
  active.value = 1
  await nextTick()
  expect(cancellations[0]).toHaveBeenCalledOnce()
  expect(animate.mock.calls[1][0][0].translate).toBe('-1.15em 0')
  reduced.value = true
  active.value = 3
  await nextTick()
  expect(cancellations[1]).toHaveBeenCalledOnce()
  expect(animate).toHaveBeenCalledTimes(2)
  expect(panel.style.transform).toBe('scale(.86)')
  expect(panel.textContent).toBe('3')
})

it('tracks a moving selection within a scaled stage and stops on unmount', async () => {
  const active = ref(0)
  const root = document.body.appendChild(document.createElement('main'))
  app = createApp(() => withDirectives(h('div', [
    h('span', { 'data-travel':'lens' }, String(active.value)),
  ]), [[vTravel, active.value]]))
  app.mount(root)
  const group = root.querySelector('div')!
  const item = root.querySelector('span')!
  observeMotion(group)
  const { animate, cancellations } = observeMotion(item)
  Object.defineProperty(group, 'offsetWidth', { value: 400 })
  group.getBoundingClientRect = () => new DOMRect(0, 0, 200, 60)
  item.getBoundingClientRect = () => item.textContent === '0'
    ? new DOMRect(0, 10, 60, 24) : new DOMRect(60, 10, 80, 24)
  active.value = 1
  await nextTick()
  expect(animate.mock.calls[0][0]).toEqual([
    { translate: '-140px 0px', scale: '0.75 1' }, { translate: '0 0', scale: '1 1' },
  ])
  app.unmount()
  app = undefined
  expect(cancellations[0]).toHaveBeenCalledOnce()
})
