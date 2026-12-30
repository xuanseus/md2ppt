<script setup lang="ts">
import { shallowRef, onMounted } from 'vue'
import { plainLines, highlight } from '../engine/highlight'
import { useRuntime } from '../engine/runtime'
const { code, lang } = defineProps<{ code: string; lang: string }>()
const { thumbnail } = useRuntime()
const lines = shallowRef(plainLines(code))
onMounted(async () => { if(!thumbnail) lines.value = await highlight(code, lang) })
</script>
<template>
  <pre class="w-code"><code v-for="(line,i) in lines" :key="i"><span class="number">{{ i+1 }}</span><span><span v-for="(token,j) in line"
    :key="j" :style="{ color:token.color }">{{ token.content }}</span></span></code></pre>
</template>
<style scoped>
code { display: grid; grid-template-columns: 2.5em minmax(0,1fr); min-height: 1.7em }
.number { user-select: none; color: #818797 }
</style>
