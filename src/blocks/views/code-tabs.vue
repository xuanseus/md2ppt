<script setup lang="ts">
import { vTravel } from '../../engine/feedback'
import { computed, watch } from 'vue'
import { usePanels } from '../../engine/runtime'
import { Copy, FileCode2 } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { useCopy } from '../../engine/clipboard'
import WidgetHead from '../WidgetHead.vue'
import CodeLines from '../CodeLines.vue'

const { block } = defineProps<{ block: BlockNode }>()
const active = usePanels(block)
const { copy, status } = useCopy()
watch(active, () => { status.value = 'idle' })
const examples = block.panels.map(panel => {
  const raw = panel.children.filter(n => n.kind==='markdown').map(n=>n.text).join('\n').trim()
  const fence = raw.match(/^(?:`{3,}|~{3,})([\w-]*)[^\n]*\n([\s\S]*?)\n\s*(?:`{3,}|~{3,})$/)
  return { title:panel.title, code:fence?.[2] ?? raw, lang:fence?.[1] || panel.title.split('.').pop() || 'text' }
})
const selected = computed(() => examples[active.value])
</script>

<template>
  <section class="md-tile code-tabs">
    <WidgetHead :title="block.props.title">
      <button v-if="selected" type="button" class="md-action" @click="copy(selected.code)">
        <Copy /> {{ status==='copied'?'已复制':status==='manual'?'请选择代码复制':'复制' }}
      </button>
    </WidgetHead>
    <div class="files" v-travel="active">
      <button v-for="(file,i) in examples" :key="i" type="button" :aria-pressed="active===i" @click="active=i">
        <i v-if="active===i" data-travel="line" aria-hidden="true" /><FileCode2 /> {{ file.title }}
      </button>
    </div>
    <CodeLines v-if="selected" :key="active" class="w-fade" :code="selected.code" :lang="selected.lang" />
    <p v-else class="md-fallback">用 #### 文件名区分多个代码块</p>
  </section>
</template>

<style scoped>
.code-tabs { padding: 1.2em; gap: .8em }
.files { display: flex; gap: 1em; flex-wrap: wrap; align-items: center; border-bottom: 1px solid var(--rule) }
.files button { font: .86em var(--mono); display: flex; gap: .5em; padding: .5em .62em .8em; border-bottom: .2em solid transparent; color: var(--sub) }
.files [aria-pressed=true] { color: var(--strong); border-color: var(--accent) }
.md-action { font-size: .81em }
.w-code { min-height: 10em }
.files { gap: .28em; border-bottom: 1px solid var(--hairline) }
.files button { position: relative; border-radius: .62em .62em 0 0; border: none; padding: .62em .86em; transition: background-color .24s }
.files button[aria-pressed=true] { background: var(--wash); color: var(--strong) }
.files i { position: absolute; height: .15em; inset: auto 0 0; background: var(--accent); border-radius: .12em }
.files .lucide { font-size: .96em }
</style>
