<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { command, isFormat } from '../library/keys'
import { format, selection } from '../library/format'
import { Check, CodeXml, Copy, Download, TriangleAlert, Plus, Undo2, Redo2 } from '@lucide/vue'
import { useCopy } from '../engine/clipboard'
import type { Issue } from '../engine/model'
import { downloadMarkdown } from './download'

const props = defineProps<{
  source: string; issues: Issue[]; filename: string; changed: boolean; selectedLine: number
  canUndo: boolean; canRedo: boolean; available: boolean
}>()
const emit = defineEmits<{
  edit: [text: string, caret?: number]; insert: []; history: [direction:'undo'|'redo', caret?: number]; locate: [row: number]
}>()
const { status, copy } = useCopy()
const input = useTemplateRef('editor')
const offset = ref({ x: 0, y: 0 })
const lines = computed(() => props.source.split('\n').map(line => {
  if (/^\s*:::/i.test(line)) {
    return line.split(/(:::[\w-]*|[a-zA-Z][\w-]*(?=\s*[:：])|"[^"]*"|\b\d+(?:\.\d+)?\b)/g).map((text, i) => {
      const color = i % 2 ? (text.startsWith(':::') ? 'directive' : /^[a-z]/i.test(text) ? 'key' : 'value') : ''
      return { text, color }
    })
  }
  return [{ text: line, color: line.startsWith('#') ? 'directive' : '' }]
}))
function scroll() {
  offset.value = { x: input.value?.scrollLeft ?? 0, y: input.value?.scrollTop ?? 0 }
}
function select() { input.value?.focus(); input.value?.select() }
function locate() {
  const el = input.value
  if (!el || el.selectionStart !== el.selectionEnd) return
  emit('locate',el.value.slice(0,el.selectionStart).split('\n').length)
}
let before: number | undefined
function change(e: Event) {
  emit('edit',(e.target as HTMLTextAreaElement).value,before)
  before = undefined
  if (!(e as InputEvent).isComposing) locate()
}
function caretKey(e: KeyboardEvent) {
  if (!e.isComposing && /^(Arrow\w+|Home|End|PageUp|PageDown)$/.test(e.key)) locate()
}
defineExpose({
  cursor: () => input.value?.selectionStart ?? props.source.length,
  reveal: (line: number) => {
    const el = input.value
    if (!el || !line) return
    const height = parseFloat(getComputedStyle(el).lineHeight)
    el.scrollLeft = 0
    el.scrollTop = Math.max(0,(line - 2) * height)
    const offset = props.source.split('\n').slice(0,line).join('\n').length
    el.setSelectionRange(offset,offset)
    scroll()
  },
  place: (offset: number, focus: boolean) => {
    if (focus) input.value?.focus({ preventScroll: true })
    input.value?.setSelectionRange(offset,offset)
    if (input.value) {
      const row = props.source.slice(0,offset).split('\n').length
      input.value.scrollTop = row * parseFloat(getComputedStyle(input.value).lineHeight) - input.value.clientHeight
    }
  },
})
function historyKey(e: KeyboardEvent) {
  const action=command(e)
  if (input.value && action && isFormat(action)) {
    e.preventDefault()
    const prev=selection(input.value)
    const next=format(action,prev)
    if (prev.text!==next.text) emit('edit',next.text,prev.start)
    void nextTick(()=>input.value?.setSelectionRange(next.start,next.end))
    return
  }
  if (e.isComposing || e.altKey || !(e.ctrlKey || e.metaKey)) return
  const key = e.key.toLowerCase()
  if (key !== 'z' && key !== 'y') return
  e.preventDefault()
  emit('history', key === 'y' || e.shiftKey ? 'redo' : 'undo',input.value?.selectionStart)
}
watch(() => props.filename, () => {
  if (input.value) input.value.scrollTop = input.value.scrollLeft = 0
  scroll()
})
watch(() => props.source, scroll, { flush: 'post' })
</script>

<template>
  <section class="source-card">
    <header>
      <h2><CodeXml /> Markdown<small v-if="changed && available" title="仅保留在本标签页，关闭前请下载或复制">草稿</small></h2>
      <div class="actions">
        <button class="icon-btn" type="button" aria-label="撤销编辑" title="撤销编辑 (Ctrl + Z)" :disabled="!canUndo" @click="emit('history','undo')"><Undo2 /></button>
        <button class="icon-btn" type="button" aria-label="重做编辑" title="重做编辑 (Ctrl + Shift + Z)" :disabled="!canRedo" @click="emit('history','redo')"><Redo2 /></button>
        <button class="text-action insert-btn" type="button" title="插入组件或布局" aria-label="插入组件" @click="emit('insert')"><Plus /><span>插入组件</span></button>
        <button class="icon-btn" type="button" title="下载 Markdown" aria-label="下载 Markdown" @click="downloadMarkdown(filename,source)"><Download /></button>
        <button class="copy-btn" type="button" title="复制 Markdown 代码" @click="copy(source, select)">
          <Check v-if="status === 'copied'" /><Copy v-else />
          <span aria-live="polite">{{ status === 'copied' ? '已复制' : status === 'manual' ? '请手动复制' : '复制代码' }}</span>
        </button>
      </div>
    </header>
    <p v-if="changed && !available" class="diagnostics" role="status">当前浏览器无法暂存草稿，刷新前请复制或下载。</p>
    <div v-if="issues.length" role="status" class="diagnostics">
      <TriangleAlert /><div><p v-for="item in issues.slice(0,3)" :key="item.line+item.message">第 {{ item.line }} 行 · {{ item.message }}</p></div>
    </div>
    <div class="editor-wrap">
      <div class="gutter" aria-hidden="true">
        <div :style="{ transform: 'translateY(-'+offset.y+'px)' }"><div v-for="(_,i) in lines" :key="i"
          :class="{ 'selected-line': i + 1 === selectedLine }">{{ i + 1 }}</div></div>
      </div>
      <div class="editor-code">
        <pre aria-hidden="true" :style="{ transform: 'translate('+-offset.x+'px,'+-offset.y+'px)' }"><span
          v-for="(line, i) in lines" :key="i" class="code-row" :class="{ 'selected-line': i + 1 === selectedLine }"><span v-for="(token,j) in line"
          :key="j" :class="token.color">{{ token.text }}</span></span></pre>
        <textarea ref="editor" :value="source" spellcheck="false" autocomplete="off" autocorrect="off" wrap="off"
          aria-label="编辑 Markdown 源码" @beforeinput="before=input?.selectionStart" @input="change" @scroll="scroll" @keydown="historyKey"
          @click="locate" @keyup="caretKey" @compositionend="locate" />
      </div>
    </div>
  </section>
</template>
