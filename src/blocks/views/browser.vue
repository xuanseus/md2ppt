<script setup lang="ts">
import { Lock, Ellipsis, FileCode2, Languages, Download, Code2, X, Copy, RotateCcw } from '@lucide/vue'
import { computed, ref, useTemplateRef } from 'vue'
import { useGreetingDemo } from '../../engine/runtime'
import { type BlockNode } from '../../engine/model'
import { downloadBlob } from '../../engine/download'
import { greetingPage } from '../greeting'
import CodeLines from '../CodeLines.vue'
import { useCopy } from '../../engine/clipboard'

const { block } = defineProps<{ block: BlockNode }>()
const demo = block.props.mode === 'greeting'
const { alternate, toggle } = useGreetingDemo(block)
const editable = demo && block.props.edit === 'show'
const first = ref(block.props.greeting)
const second = ref(block.props.alternate)
const greeting = computed(() => first.value.trim() || block.props.greeting)
const translation = computed(() => second.value.trim() || block.props.alternate)
const viewer = useTemplateRef('viewer')
const part = ref(0)
const opened = ref(false)
const { copy, status } = useCopy()
const example = computed(() => demo ? greetingPage(greeting.value, translation.value) : null)
function preview(other: boolean) {
  if (alternate.value !== other) toggle()
}
function reset() {
  first.value = block.props.greeting
  second.value = block.props.alternate
  preview(false)
}
function openCode() {
  status.value = 'idle'
  part.value = 0
  opened.value = true
  viewer.value?.showModal()
}
function save() {
  if (example.value) downloadBlob('index.html', new Blob([example.value.html], { type: 'text/html;charset=utf-8' }))
}
</script>

<template>
  <section class="browser w-border" :class="{ demo, editable }">
    <div class="chrome"><i aria-hidden="true" /><span><FileCode2 v-if="demo" /><Lock v-else />{{ block.props.url }}</span><Ellipsis /></div>
    <template v-if="example">
      <div v-if="editable" class="phrases" role="group" aria-label="改写问候语">
        <label :class="{ active: !alternate }">初始文字
          <input v-model="first" :placeholder="block.props.greeting" maxlength="24" autocomplete="off"
            @focus="preview(false)" @input="preview(false)">
        </label>
        <label :class="{ active: alternate }">切换后
          <input v-model="second" :placeholder="block.props.alternate" maxlength="24" autocomplete="off"
            @focus="preview(true)" @input="preview(true)">
        </label>
        <button type="button" aria-label="还原问候语" title="还原问候语" @click="reset"><RotateCcw /></button>
      </div>
      <div class="example">
        <div class="mark" aria-hidden="true">&lt;/&gt;</div>
        <div aria-live="polite">
          <h2 :key="Number(alternate)">{{ alternate ? translation : greeting }}</h2>
        </div>
        <button type="button" :aria-pressed="alternate" @click="toggle"><Languages /> 切换语言</button>
      </div>
      <footer v-if="block.props.tools==='show'">
        <button type="button" @click="openCode"><Code2 />查看源码</button>
        <button type="button" @click="save"><Download />下载 index.html</button>
      </footer>
      <dialog v-if="block.props.tools==='show'" ref="viewer" class="source-view" aria-label="网页源码"
        @close="opened=false" @click.self="viewer?.close()">
        <div class="source-body">
          <header>
            <b>index.html</b>
            <button type="button" @click="copy(example.html)">
              <Copy />{{ status==='copied' ? '已复制' : status==='manual' ? '请下载文件查看' : '复制完整网页' }}
            </button>
            <button type="button" aria-label="关闭源码" @click="viewer?.close()"><X /></button>
          </header>
          <nav aria-label="按功能查看源码">
            <button v-for="(item,i) in example.parts" :key="item.lang" type="button"
              :aria-pressed="part===i" @click="part=i">{{ item.name }}</button>
          </nav>
          <CodeLines v-if="opened" class="w-fade" :key="part" :code="example.parts[part].code" :lang="example.parts[part].lang" />
        </div>
      </dialog>
    </template>
    <div v-else class="w-col contents"><slot /></div>
  </section>
</template>

<style scoped>
.browser { overflow: hidden; background: var(--paper) }
.chrome { display: flex; align-items: center; justify-content: space-between; gap: 1em; background: var(--panel); padding: .72em 1.2em; color: var(--sub); border-bottom: 1px solid var(--rule) }
i { display: block; border-radius: 50%; background: #ff6a5e; width: .68em; height: .68em; box-shadow: 1.15em 0 #f1b94d, 2.3em 0 #50bd81; margin-right: 2.3em }
.chrome span { display: flex; justify-content: center; align-items: center; gap: .65em; min-width: 54%; font-size: .77em; padding: .35em .82em; border-radius: .6em; background: var(--faint) }
.contents { padding: .8em; min-height: 11em; justify-content: center }
.contents :deep(.md-node:only-child) { flex: 1 }
.contents :deep(.feature-card) { min-height: 15em }
.demo { display:flex; flex-direction: column; border-radius: .9em }
.demo .chrome { font-size: .93em }
.example {
  display: grid; flex: 1; justify-items: center; align-content: center; gap: 1em; min-height: 13em;
  color: #251f1b; background-color: #fff7eb;
  background-image: radial-gradient(#c6783733 .047em,transparent .056em); background-size: .92em .92em;
  padding: 1.7em;
}
.mark { font: 750 1.35em var(--mono); color: #e1500a; letter-spacing: -.09em }
.example h2 { letter-spacing: -.055em; font-size: min(10cqw,3.15em); line-height: 1.3; text-align: center }
.example button,footer button { display: flex; align-items: center; gap: .55em; font-weight: 560 }
.example button { background: #241e19; border-radius: 1.8em; color: #fff; padding: .68em 1.26em; font-size: .85em; transition: transform .18s }
.example button:hover { transform: translateY(-.1em); background: #432510 }
.example button:active { transform: scale(.97) }
dialog.source-view {
  width: min(92vw,60em); max-height: 94dvh; border: 1px solid #ffffff26; padding: 0; color: #f5f5fa;
  background: #1c1d21; border-radius: .9em; font: clamp(12px,min(1.65vw,2.8dvh),32px)/1.5 var(--sans);
  overflow: auto; scrollbar-width: thin; overscroll-behavior: contain;
}
.source-view::backdrop { background: #0b0b0cc9; backdrop-filter: blur(7px) }
.source-body { padding: 1em }
.source-body header, .source-body nav, .source-body button { display: flex; gap: .6em; align-items: center }
.source-body header { margin: 0 .2em .88em }
.source-body b { font-family: var(--mono); margin-right: auto }
.source-body button { border-radius: .45em; padding: .45em .68em; color: #cccfd7 }
.source-body button:hover { background: #ffffff10; color: white }
.source-body [aria-pressed=true] { color: #ffad74; background: #ff80391a }
.source-body :deep(.w-code) { margin-top: 1em; overflow-wrap: anywhere }
@media (max-width: 640px) {
  .source-body { padding: .75em }
  .source-body button { padding: .4em }
  .source-body :deep(.w-code) { font-size: 1em; padding: .6em }
}
footer { display: flex; flex-wrap: wrap; align-items: center; padding: .86em 1.35em; justify-content: space-between; gap: .5em; color: var(--sub); background: var(--panel); font-size: .78em }
footer button:hover { color: var(--strong) }
@media (prefers-reduced-motion: no-preference) {
  .example h2 { animation: hello .35s cubic-bezier(.2,.74,.25,1.12) }
}
@keyframes hello { from { opacity: 0; transform: translateY(.27em) scale(.94) } }
.browser { box-shadow: var(--elevation), 0 1.7em 3.5em var(--shade); border-color: var(--hairline) }
.chrome { display: grid; grid-template-columns: 1fr minmax(0, 3.6fr) 1fr; padding-block: .61em; background: linear-gradient(165deg, var(--shine), transparent 65%), var(--panel) }
.chrome > svg { justify-self: end }
.chrome i { width: .59em; height: .59em; box-shadow: 1em 0 #ffbf49, 2em 0 #38c173, inset 0 1px #fff4 }
.chrome span { font-size: .75em; border-radius: 2em; min-width: 0; padding: .42em 1em; color: var(--ink); background: var(--muted-panel); box-shadow: inset 0 1px .16em var(--shade),0 1px var(--shine) }
.contents { padding: .42em; --tile-radius: .8em; background: var(--panel) }
.contents :deep(.feature-card.photo) { min-height: 17em; border: none }
.contents :deep(.feature-card.photo img) { animation: canvas-focus 1.3s var(--glide) backwards }
.example { background-image: radial-gradient(ellipse at 15% 0%, #ffc28645,transparent 63%),radial-gradient(#c6783738 .047em,transparent .056em); background-size: auto,.92em .92em }
.example button { box-shadow: 0 .22em .7em #4e210326, inset 0 1px #fff5 }
.phrases { display: grid; grid-template-columns: 1fr 1fr auto; align-items: end; gap: .8em; padding: .9em 1.25em 1.1em; font-size: .8em; background: var(--panel) }
.phrases label { display: grid; gap: .4em; min-width: 0; color: var(--sub) }
.phrases .active, .phrases button:hover { color: var(--strong) }
.phrases input { width: 100%; min-width: 0; padding: .48em .65em; font: inherit; color: var(--ink); background: var(--paper); border: 1px solid var(--rule); border-radius: .58em }
.phrases .active input { border-color: var(--strong) }
.phrases button { display: grid; place-items: center; padding: .6em; background: var(--faint); border-radius: .58em }
.editable .example { min-height: 10em; gap: .72em; padding: 1.1em; grid-template-columns: minmax(0,1fr) }
.editable .example h2 { font-size: min(8cqw,2.5em); overflow-wrap: anywhere; text-wrap: balance }
@container (width < 22em) { .chrome { font-size: .8em; grid-template-columns: auto 1fr auto; gap: .5em } }
</style>
