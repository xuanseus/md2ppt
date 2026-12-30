import { onScopeDispose, ref } from 'vue'
import baked, { fileName } from 'virtual:slides'

export function useDocument() {
  const source = ref(baked)
  const name = fileName.replace(/\.md$/i, '')
  let polling: number | undefined
  let disposed = false
  const update = (md: string) => { if (!disposed) source.value = md }

  // Vite sends the new source without remounting the workbench. A packaged
  // server has no HMR channel, so poll only there and keep the baked fallback.
  if (import.meta.hot) import.meta.hot.on('md2ppt:document', update)
  if (import.meta.env.PROD && /^https?:$/.test(location.protocol)) {
    const read = async () => {
      try {
        if (!document.hidden) {
          const response = await fetch('./' + encodeURIComponent(fileName), { cache: 'no-store' })
          if (response.ok && !response.headers.get('content-type')?.includes('text/html'))
            update(await response.text())
        }
      } catch { /* server closed; continue presenting from memory */ }
      if (!disposed) polling = window.setTimeout(read, 500)
    }
    void read()
  }
  onScopeDispose(() => {
    disposed = true
    clearTimeout(polling)
    import.meta.hot?.off('md2ppt:document', update)
  })
  return { source, name }
}
