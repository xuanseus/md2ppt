<script setup lang="ts">
import { vShift, vTravel } from '../../engine/feedback'
import { nextTick, useId, useTemplateRef } from 'vue'
import type { BlockNode } from '../../engine/model'
import { changePanel } from '../../engine/motion'
import { usePanels, useRuntime } from '../../engine/runtime'

const { block } = defineProps<{ block: BlockNode }>()
const selected = usePanels(block)
const id = useId()
const scope = useTemplateRef('scope')
const { reduced } = useRuntime()
function selectPanel(index: number, event?: Event) {
  if (selected.value === index) return
  const tab = (event?.currentTarget as HTMLElement | undefined)
  tab?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  changePanel(scope.value, reduced.value, () => {
    selected.value = index
    return nextTick()
  })
}
</script>

<template>
  <section class="md-tile tabs">
    <h2 v-if="block.props.title">{{ block.props.title }}</h2>
    <slot />
    <div role="tablist" v-travel="selected" focusgroup="tablist nomemory" :aria-label="block.props.title || '切换内容'">
      <button v-for="(panel, i) in block.panels" :id="id+'-'+i" :key="i" type="button" role="tab"
        :aria-selected="i === selected" :focusgroupstart="i === selected ? '' : undefined"
        @click="selectPanel(i, $event)" @focus="selectPanel(i, $event)">
        <i v-if="i===selected" class="selection-lens" data-travel="lens" aria-hidden="true" />
        {{ panel.title }}
      </button>
    </div>
    <div ref="scope" class="panels" v-shift:panel="selected">
      <div v-for="(panel, i) in block.panels" :key="i" role="tabpanel" :aria-labelledby="id+'-'+i"
        :hidden="selected !== i" :tabindex="i === selected ? 0 : -1">
        <div class="md-stack"><slot name="panel" :panel="panel" /></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
[role=tab] { max-width: 100% }
[role=tab]:focus-visible { outline-offset: -.14em }
[role=tab]:hover { color: var(--strong) }
.panels { min-height: 6.2em; view-transition-scope: all; padding: .64em .25em .18em }
[role=tabpanel][hidden] { display: none }
</style>
