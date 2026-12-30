<script setup lang="ts">
import { ref, computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { codeOf } from '../data'
import WidgetHead from '../WidgetHead.vue'
import TreeValue from '../TreeValue.vue'

const { block } = defineProps<{ block: BlockNode }>()
const root = computed(() => {
  try { return { data: JSON.parse(codeOf(block).code), valid:true } }
  catch { return { data:null, valid:false } }
})
const depth = ref(+block.props.depth)
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title">
      <div class="w-switch"><button type="button" @click="depth=18">展开全部</button><button type="button" @click="depth=0">全部收起</button></div>
    </WidgetHead>
    <div class="json w-panel" v-if="root.valid">
      <TreeValue :key="depth" :value="root.data" name="root" :depth="0" :expand="depth" />
    </div>
    <p v-else class="md-fallback">JSON 格式有误，请检查引号、逗号与括号。</p>
  </section>
</template>

<style scoped>
.json { font: .91em/1.5 var(--mono) }
.json.w-panel { background: var(--muted-panel); padding: 1.24em; border: 1px solid var(--hairline) }
.w-switch button { border-radius: 1em }
</style>
