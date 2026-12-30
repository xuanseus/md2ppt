import { onBeforeUnmount, ref } from 'vue'

export function useCopy() {
  const status = ref<'idle' | 'copied' | 'manual'>('idle')
  let timer: ReturnType<typeof setTimeout>
  async function copy(text: string, select?: () => void) {
    clearTimeout(timer)
    try {
      await navigator.clipboard.writeText(text)
      status.value = 'copied'
    } catch {
      select?.()
      status.value = 'manual'
    }
    timer = setTimeout(() => { status.value = 'idle' }, 2400)
  }
  onBeforeUnmount(() => clearTimeout(timer))
  return { copy, status }
}
