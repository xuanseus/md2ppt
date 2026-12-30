import { computed, inject, provide, reactive, ref, type InjectionKey, type Ref } from 'vue'
import { isDemoTrack, walkNodes, type Slide, type BlockNode } from './model'

interface Runtime {
  cue: Readonly<Ref<number>>
  reduced: Readonly<Ref<boolean>>
  thumbnail: boolean
  seek: (cue: number) => void
  pages: number
  jump: (page: number) => void
  values: Map<string, number>
  selections: Map<string, string>
  demoTracks: ReadonlyMap<string, BlockNode>
}
const runtimeKey: InjectionKey<Runtime> = Symbol('slide')
// Only a live presenter supplies this. Multiple timers can share a slide.
export const autoplayHold: InjectionKey<(owner: symbol, active: boolean) => void> = Symbol('autoplay hold')

function controlRange(block: BlockNode) {
  const { min, max, step, value } = block.props
  const floor = +min
  const ceiling = Math.max(floor, +max)
  const stride = Math.max(1, Math.min(+step, ceiling - floor))
  const clamp = (v: number) => {
    const bounded = Math.max(floor, Math.min(ceiling, v))
    if (block.name !== 'slider') return bounded
    // The native range input snaps to a valid step. Publish the exact same
    // value to labels and subscribers, including before the first input.
    const ticks = Math.min(Math.round((bounded-floor)/stride),Math.floor((ceiling-floor)/stride))
    return floor + stride*ticks
  }
  return { floor, ceiling, stride, initial: clamp(+value), clamp }
}

export function provideRuntime(slide: Slide, runtime: Omit<Runtime, 'values' | 'selections' | 'demoTracks'>) {
  // A new slide owns its bindings. No global state leaks between previews.
  const values = reactive(new Map<string, number>())
  const demoTracks = new Map<string, BlockNode>()
  walkNodes(slide.nodes, node => {
    const { sync } = node.props
    if (isDemoTrack(node) && !demoTracks.has(sync)) {
      demoTracks.set(sync, node)
    }
    if ((node.name === 'slider' || node.name === 'counter') && node.props.bind) {
      const { bind } = node.props
      if (!values.has(bind)) values.set(bind, controlRange(node).initial)
    }
  })
  provide(runtimeKey, { ...runtime, values, demoTracks, selections: reactive(new Map<string, string>()) })
}

export function useControl(block: BlockNode) {
  const { values } = useRuntime()
  const { bind } = block.props
  const range = controlRange(block)
  const local = ref(range.initial)
  const current = computed({
    get: () => bind ? range.clamp(values.get(bind) ?? range.initial) : local.value,
    set: (n: number) => {
      if (bind) values.set(bind,range.clamp(n))
      else local.value = range.clamp(n)
    },
  })
  return { ...range, current }
}

export function useRuntime() {
  const runtime = inject(runtimeKey)
  if (!runtime) throw new Error('A component must render inside SlideStage')
  return runtime
}

/** Sibling charts can sort data differently. Match the stable label rather
 * than a row position, and keep each slide's selections independent. */
export function useLinkedIndex(block: BlockNode, labels: string[], initial = 0) {
  const { selections } = useRuntime()
  const group = block.props.sync
  const local = ref(initial)
  if (!group) return local
  if (!selections.has(group) && labels[initial]) selections.set(group, labels[initial])
  return computed({
    get() {
      const label = selections.get(group)
      if (label === undefined) return initial
      if (labels[local.value] === label) return local.value
      const i = labels.indexOf(label)
      return i < 0 ? initial : i
    },
    set(i: number) {
      local.value = i
      if (labels[i]) selections.set(group, labels[i])
      else selections.delete(group)
    },
  })
}

export function useSteps(block: BlockNode) {
  const runtime = useRuntime()
  const local = ref(0)
  const step = computed(() => {
    if (runtime.thumbnail) return block.count
    if (block.start < 0) return local.value
    return Math.min(block.count, Math.max(0, runtime.cue.value - block.start))
  })
  function setStep(n: number) {
    const target = Math.max(0, Math.min(block.count, n))
    if (block.start < 0) local.value = target
    else runtime.seek(block.start + target)
  }
  return { step, setStep }
}

/** Reuse one presenter's timeline in both directions. Panels have local cues,
 * so an embedded example never seeks out of its surrounding tab. */
export function useGreetingDemo(block: BlockNode) {
  const { demoTracks } = useRuntime()
  const track = block.start >= 0 && demoTracks.get(block.props.sync)
  const local = ref(false)
  if (!track) return { alternate: local, toggle: () => { local.value = !local.value } }
  const { step, setStep } = useSteps(track)
  const last = track.count
  const alternate = computed(() => step.value % 2 === 1)
  function toggle() {
    // Keep toggling after the final step without leaving this slide.
    setStep(step.value === last ? last - 1 : step.value + 1)
  }
  return { alternate, toggle }
}

/** Panels normally stay independent. Authors can opt in to presentation
 * cues so a remote control, swipe, click and the tab buttons stay in sync. */
export function usePanels(block: BlockNode) {
  const { step, setStep } = useSteps(block)
  const local = ref(Math.min(Number(block.props.active || 1), block.panels.length) - 1)
  const sequential = block.props.advance === 'step'
  return computed({
    get: () => sequential ? step.value : local.value,
    set: (i: number) => {
      if (sequential) setStep(i)
      else local.value = i
    },
  })
}

export function useValue(block: BlockNode) {
  const { values } = useRuntime()
  return computed(() => {
    const { bind, factor, value } = block.props
    return bind && values.has(bind) ? values.get(bind)! * Number(factor ?? 1) : Number(value)
  })
}
