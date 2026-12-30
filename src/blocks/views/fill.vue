<script setup lang="ts">
import { ref, computed } from 'vue'
import { type BlockNode, bodyOf } from '../../engine/model'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const chunks = bodyOf(block).split(/\[\[([^\]\n]+)\]\]/g)
const answers = chunks.filter((_,i)=>i%2===1).map(s=>s.split('|').map(a=>a.trim().toLocaleLowerCase()))
const values = ref(answers.map(()=>''))
const checked = ref(false)
const pass = (i: number) => answers[i].includes(values.value[i].trim().toLocaleLowerCase())
const hits = computed(() => answers.filter((_,i)=>pass(i)).length)
function reset() { values.value.fill(''); checked.value=false }
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title" />
    <div v-if="answers.length" class="sentence">
      <template v-for="(text,i) in chunks" :key="i">
        <input v-if="i%2" v-model="values[(i-1)/2]" autocomplete="off" spellcheck="false" :aria-label="'第 '+((i+1)/2)+' 空'"
          :class="{ checked, correct:checked&&pass((i-1)/2) }" @input="checked=false" @keydown.enter="checked=true">
        <span v-else>{{ text }}</span>
      </template>
    </div>
    <p v-else class="md-fallback">用两层方括号标出答案</p>
    <footer class="w-row">
      <div class="w-note" role="status" v-if="checked">{{ hits }} / {{ answers.length }} 正确
        <span v-if="hits===answers.length" class="w-ok"> · 全部答对</span>
      </div>
      <span v-else class="w-note">{{ block.props.hint }}</span>
      <div class="w-line">
        <button type="button" class="md-action" @click="reset">清空</button>
        <button type="button" class="w-primary" @click="checked=true">检查答案</button>
      </div>
    </footer>
  </section>
</template>

<style scoped>
.sentence { font-size: 1.22em; line-height: 2.72; white-space: pre-wrap; padding-block: .6em }
input { font-size: .92em; color: var(--strong); width: 7em; text-align: center; padding: .15em; border-bottom: .11em solid currentColor; background: var(--faint); margin-inline: .26em; border-radius: .18em .18em 0 0; line-height: 1.7 }
.checked { color: var(--bad) }
.correct { color: var(--good) }
.sentence input { border-radius: .45em; background: var(--muted-panel); border: 1px solid var(--hairline); border-bottom: .11em solid currentColor; padding: .18em .25em; transition: box-shadow .24s, background-color .24s }
.sentence input:focus-visible { background: var(--wash); box-shadow: 0 0 0 .13em var(--wash) }
.sentence input.checked { color: var(--bad); background: color-mix(in srgb,var(--bad) 12%,transparent) }
.sentence input.correct { color: var(--good); background: color-mix(in srgb,var(--good) 12%,transparent); animation: stage-tick .35s var(--glide) }
footer { border-top: 1px solid var(--hairline); padding-top: .86em }
[role=status] { animation: stage-settle .29s var(--glide) }
</style>
