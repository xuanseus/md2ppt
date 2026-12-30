<script setup lang="ts">
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { triples } from '../data'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { step, setStep } = useSteps(block)
const events = triples(block)
const actors = [...new Set(events.flatMap(([from,to])=>[from,to]).filter(Boolean))]
const x = (name:string) => (Math.max(0,actors.indexOf(name))+.5)*100/Math.max(1,actors.length)
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title" :step="step" :count="block.count" @change="setStep" />
    <p v-if="!events.length" class="md-fallback">每行填写「发送方 | 接收方 | 消息」</p>
    <div v-else class="seq">
      <div class="actors"><strong v-for="name in actors" :key="name">{{ name }}</strong></div>
      <div class="track">
        <i v-for="name in actors" :key="name" :style="{left:x(name)+'%'}" />
        <button v-for="([a,b,label],i) in events" :key="i" type="button" :aria-current="step===i?'step':undefined"
          :class="{ future: i>step }" :aria-label="a+' 到 '+b+' '+label" @click="setStep(i)">
          <span :class="{back:x(a)>x(b)}" :style="{left:Math.min(x(a),x(b))+'%',width:Math.max(8,Math.abs(x(a)-x(b)))+'%'}">
            <b>{{ label }}</b><i />
          </span>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.actors { display: flex; align-items: stretch }
.actors strong { flex: 1; min-width: 0; text-align: center; background: var(--faint); border: 1px solid var(--rule); padding: .6em; margin-inline: .32em; border-radius: .66em }
.track { position: relative; display: grid; padding: .3em 0 .6em }
.track > i { position: absolute; inset-block: 0; border-left: 1px dashed var(--rule) }
button { height: 2.95em; position: relative; color: var(--sub); transition: opacity .24s }
button.future { opacity: .45 }
button[aria-current] { color: var(--strong) }
button:hover { opacity: 1 }
span { position: absolute; top: 50%; translate: 0 -55%; display: flex; flex-direction: column; gap: .27em }
span b { font-weight: 530; font-size: .85em }
span i { position: relative; width: 100%; border-top: .12em solid currentColor; transform-origin: left }
button[aria-current] i { animation: w-grow .42s ease-out }
span i::after { content: ''; position: absolute; right: 0; top: -.32em; border-left: .55em solid currentColor; border-block: .27em solid transparent }
.back i { border-top-style: dashed; transform-origin: right }
.back i::after { right: auto; left: 0; transform: rotate(180deg) }
.actors strong { background: var(--muted-panel); border-color: var(--hairline); box-shadow: var(--elevation) }
button.future { opacity: .76 }
.track button[aria-current] { background: linear-gradient(to right,transparent,var(--wash),transparent) }
.track button[aria-current] b { font-weight: 700; animation: stage-settle .25s var(--glide) backwards }
.track button[aria-current] i { animation: stage-scan .5s var(--glide) backwards }
.track button[aria-current] i::before { content: ''; position: absolute; right: 0; top: -.28em; width: .44em; height: .44em; background: currentColor; border-radius: 50% }
.track button[aria-current] .back i::before { left: 0 }
</style>
