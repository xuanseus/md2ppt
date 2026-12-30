<script setup lang="ts">
import { ref } from 'vue'
import { Database } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { parts } from '../data'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const schemas = block.panels.map(panel => ({
  name: panel.title,
  fields: panel.children.filter(n=>n.kind==='markdown').flatMap(n => n.text.split('\n').filter(s=>s.trim()).map(v=>parts(v.trim().replace(/^[-*] /,'')))),
}))
const selected = ref('')
function select(name: string) { selected.value = selected.value===name?'':name }
</script>

<template>
  <section>
    <WidgetHead :title="block.props.title" />
    <div class="w-responsive tables" data-stagger>
      <div class="schema w-border" v-for="(table,i) in schemas" :key="i">
        <h3><Database /> {{ table.name }}</h3>
        <button v-for="([field,type,key],j) in table.fields" :key="j" type="button" :aria-pressed="selected===field" @click="select(field)">
          <code>{{ field }}</code><small>{{ type }}</small><b v-if="key">{{ key }}</b>
        </button>
      </div>
    </div>
    <p class="w-note">{{ selected?'同名字段 · '+selected:'点击字段查看表之间的关联' }}</p>
  </section>
</template>

<style scoped>
.tables { margin-block: 1.65em 1.25em }
.schema { overflow: hidden; background: var(--panel); padding-bottom: .45em }
h3,button { display: flex; align-items: center; gap: .54em; padding: .72em .9em; width: 100%; text-align: left }
h3 { background: var(--faint); margin-bottom: .38em; font: 600 1.1em var(--mono) }
h3 svg { color: var(--strong) }
button { font-size: .91em; transition: background .22s }
button:hover { background: var(--faint) }
[aria-pressed=true] { color: var(--strong); background: color-mix(in srgb,var(--accent) 15%,transparent) }
small { margin-left: auto; color: var(--sub) }
b { color: var(--strong); font-size: .77em }
p { text-align: center }
.schema { box-shadow: var(--elevation); border-radius: min(var(--tile-radius),.87em) }
.schema:has([aria-pressed=true]) { border-color: var(--wash-edge) }
.schema:has([aria-pressed=true]) h3 svg { animation: stage-tick .32s var(--glide) }
.schema [aria-pressed=true] { box-shadow: inset .18em 0 var(--accent) }
.schema [aria-pressed=true] code { animation: stage-settle .28s var(--glide) }
.schema b { padding: .16em .44em; border-radius: .38em; background: var(--wash) }
</style>
