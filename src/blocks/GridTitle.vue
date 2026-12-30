<script setup lang="ts">
defineProps<{ title?: string; label?: string }>()
</script>

<template>
  <header v-if="title || label" class="composition-head">
    <span v-if="label">{{ label }}</span>
    <h2 v-if="title">{{ title }}</h2>
  </header>
</template>

<style scoped>
.composition-head { display: grid; align-content: end; gap: .44em; margin-bottom: 1.22em }
.composition-head span {
  display: flex; align-items: center; gap: 1.05em; text-transform: uppercase; letter-spacing: .1em;
  font: 610 .78em/1.35 var(--sans); color: var(--strong);
}
.composition-head span::after { content: ''; height: 1px; flex: 1; background: var(--hairline) }
.composition-head h2 { font: 730 clamp(1.32em, 4.5cqw, 2.16em)/1.22 var(--heading-font); letter-spacing: -.036em; text-wrap: balance }
@container (width < 23em) { .composition-head { margin-bottom: .8em } }
</style>
