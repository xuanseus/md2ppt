import { computed, ref } from 'vue'
import type { BlockNode } from '../engine/model'
import { useSteps } from '../engine/runtime'

/** In a guided chart, a passing pointer must not seek the presentation.
 * Deliberate clicks still let a speaker skip directly to a data point. */
export function useDataFocus(block: BlockNode, initial = 0) {
  const guided = block.props.advance === 'step'
  const manual = ref(initial)
  const { step, setStep } = useSteps(block)
  const selected = computed(() => guided ? step.value : manual.value)
  const preview = (i: number) => { if (!guided) manual.value = i }
  const select = (i: number) => { if (guided) setStep(i); else manual.value = i }
  return { selected, guided, preview, select }
}
