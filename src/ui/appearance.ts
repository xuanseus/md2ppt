import { computed, inject, onBeforeUnmount, onMounted, provide, ref, watch, type InjectionKey } from 'vue'

function preference(key:string) {
  try { return localStorage.getItem(key) } catch { return null }
}
function remember(key:string,value:string) {
  try { localStorage.setItem(key,value) } catch { /* file URLs and private browsing still work */ }
}

// A presentation always keeps its own colour scheme. The editor's chrome can
// follow the OS or a separate user preference without modifying the document.
function createAppearance() {
  const saved=preference('md2ppt-appearance')
  const mode=ref<'system'|'dark'|'light'>(saved==='light' || saved==='dark' ? saved : 'system')
  watch(mode,value=>remember('md2ppt-appearance',value))
  const query=window.matchMedia?.('(prefers-color-scheme: dark)')
  const night=ref(query?.matches ?? false)
  const sync=() => { night.value = query?.matches ?? false }
  onMounted(()=>query?.addEventListener?.('change',sync))
  onBeforeUnmount(()=>query?.removeEventListener?.('change',sync))
  const skin=computed(()=>mode.value==='system' ? (night.value ? 'dark' : 'light') : mode.value)
  return { mode, skin }
}

const appearance:InjectionKey<ReturnType<typeof createAppearance>>=Symbol('editor appearance')
export function provideAppearance() { provide(appearance,createAppearance()) }
export function useAppearance() { return inject(appearance,null)??createAppearance() }

// The same preference follows a user entering and leaving presentation mode.
export const opaque = ref(preference('md2ppt-opaque')==='true')
watch(opaque,value=>remember('md2ppt-opaque',String(value)))
