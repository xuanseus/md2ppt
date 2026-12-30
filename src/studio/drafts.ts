import { computed, reactive, ref } from 'vue'

interface Example { name: string; example: string }
type Bookmark = { page: number; cue: number; line: number; caret?: number }
type Snapshot = { text: string; bookmark?: Bookmark }
type State = { past: Snapshot[]; present: string; future: Snapshot[]; group: string; at: number; original: string }
const storageKey = (name: string) => 'md2ppt:v3:draft:' + name

function load(item: Example): State {
  let present = item.example
  try { present = sessionStorage.getItem(storageKey(item.name)) ?? present } catch { /* memory only */ }
  return { past: [], present, future: [], group: '', at: 0, original: item.example }
}

// One history per example. Keep successive keystrokes and range drags together,
// but treat insertion and reset as individually reversible changes.
export function useDrafts(current: () => Example, position?: () => Bookmark) {
  const records = new Map<string,State>()
  const available = ref(true)
  const state = computed(() => {
    const item = current()
    let record = records.get(item.name)
    // Track a changing project file until the author changes the working copy.
    if (!record || record.original !== item.example && record.present === record.original) {
      record = reactive(load(item))
      records.set(item.name,record)
    }
    return record
  })
  const source = computed(() => state.value.present)
  const canUndo = computed(() => state.value.past.length > 0)
  const canRedo = computed(() => state.value.future.length > 0)
  const changed = computed(() => source.value !== current().example)
  const diverged = computed(() => changed.value && state.value.original !== current().example)
  function persist() {
    if (!changed.value) state.value.original = current().example
    try {
      const key = storageKey(current().name)
      if (changed.value) sessionStorage.setItem(key,source.value)
      else sessionStorage.removeItem(key)
      available.value = true
    } catch { available.value = false }
  }
  function snapshot(s: State, caret?: number): Snapshot {
    const bookmark = position?.()
    if (bookmark) bookmark.caret = caret
    return { text:s.present, bookmark }
  }
  function write(text: string, group = '', caret?: number) {
    const s = state.value
    if (s.present === text) return
    const now = Date.now()
    if (!group || s.group !== group || now-s.at > 650) {
      s.past.push(snapshot(s,caret))
      const limit = Math.min(60,Math.max(1,Math.floor(2_000_000 / Math.max(1,text.length))))
      if (s.past.length > limit) s.past.splice(0,s.past.length-limit)
    }
    s.group = group
    s.at = now
    s.present = text
    s.future = []
    persist()
  }
  function travel(direction: 'undo' | 'redo', caret?: number) {
    const s = state.value
    const previous = direction === 'undo'
    const value = (previous?s.past:s.future).pop()
    if (value === undefined) return
    const here = snapshot(s,caret)
    if (previous) s.future.push(here)
    else s.past.push(here)
    s.group = ''
    s.present = value.text
    persist()
    return value.bookmark
  }
  return { source, available, canUndo, canRedo, changed, diverged, write, travel }
}
