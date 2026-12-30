<script setup lang="ts">
import { vTravel } from '../../engine/feedback'
import { ref, computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { parts } from '../data'
import { hue } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const versions = block.panels.map(panel=>({
  title: panel.title,
  notes: panel.children.flatMap(n=>n.kind==='markdown'?n.text.split('\n').filter(s=>s.trim()).map(s=>{
    const [category,...description] = parts(s.replace(/^\s*[-*]\s+/,''))
    return description.length?{category,content:description.join(' | ')}:{category:'更新',content:category}
  }):[]),
}))
const tags = [...new Set(versions.flatMap(v=>v.notes.map(n=>n.category)))]
const selected = ref('')
const visible = computed(()=>versions.map(v=>({...v,notes:v.notes.filter(n=>!selected.value||n.category===selected.value)})).filter(v=>v.notes.length))
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title">
      <div class="w-switch" v-travel="selected">
        <button type="button" :aria-pressed="!selected" @click="selected=''"><i v-if="!selected" class="selection-lens" data-travel="lens" aria-hidden="true" />全部</button>
        <button type="button" v-for="tag in tags" :key="tag" :aria-pressed="selected===tag" @click="selected=tag"><i v-if="selected===tag" class="selection-lens" data-travel="lens" aria-hidden="true" />{{ tag }}</button>
      </div>
    </WidgetHead>
    <div class="w-col w-fade" :key="selected" data-stagger>
      <article v-for="(version,i) in visible" :key="i">
        <h3>{{ version.title }}</h3>
        <ul class="w-list">
          <li v-for="(note,j) in version.notes" :key="j">
            <span class="w-tag"><i :style="{background:hue(tags.indexOf(note.category))}"/>{{ note.category }}</span>{{ note.content }}
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>

<style scoped>
article { display: grid; grid-template-columns: 1fr 2.6fr; align-items: baseline; gap: .94em; padding-block: .6em }
article + article { border-top: 1px solid var(--rule); padding-top: 1.2em }
h3 { color: var(--strong); font-size: 1.08em }
li { display: flex; align-items: baseline; gap: .75em }
.w-tag { flex-shrink: 0; color: var(--ink) }
.w-tag i { width: .57em; height: .57em; border-radius: 50% }
@container (width < 25em) { article { grid-template-columns: 1fr } }
</style>
