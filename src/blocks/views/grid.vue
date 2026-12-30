<script setup lang="ts">
import GridTitle from '../GridTitle.vue'
import type { BlockNode } from '../../engine/model'
import { gridStyle } from '../../engine/layout'
const { block } = defineProps<{ block: BlockNode }>()
</script>

<template>
  <GridTitle :label="block.props.label" :title="block.props.title" />
  <div class="md-grid" :data-frame="block.props.frame" :style="gridStyle(+block.props.cols, +block.props.gap, +block.props.radius)" data-stagger>
    <slot :cols="+block.props.cols" />
  </div>
</template>
