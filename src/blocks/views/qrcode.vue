<script setup lang="ts">
import { Copy } from '@lucide/vue'
import { type BlockNode, bodyOf } from '../../engine/model'
import { useCopy } from '../../engine/clipboard'
import MarkdownText from '../../stage/MarkdownText.vue'

const { block } = defineProps<{ block: BlockNode }>()
import QRCode from 'qrcode'

const { copy, status } = useCopy()
function encode(value: string) {
  try {
    const { size, data } = QRCode.create(value,{ errorCorrectionLevel: 'M' }).modules
    let path = ''
    data.forEach((bit,i) => { if (bit) path += 'M'+(i%size)+' '+Math.floor(i/size)+'h1v1h-1z' })
    return { path, view: '-4 -4 '+(size+8)+' '+(size+8) }
  } catch { return null }
}
const qr = encode(block.props.value)
</script>

<template>
  <section class="md-tile share">
    <svg v-if="qr" :viewBox="qr.view" :style="{width:block.props.size+'em'}" aria-label="二维码" role="img" shape-rendering="crispEdges">
      <path :d="qr.path" fill="black" />
    </svg>
    <div class="w-col">
      <h2>{{ block.props.title }}</h2>
      <MarkdownText v-if="bodyOf(block)" :text="bodyOf(block)" />
      <small>{{ block.props.value }}</small>
      <button v-if="qr" type="button" class="md-action" @click="copy(block.props.value)"><Copy /> {{ status==='copied'?'已复制':status==='manual'?'请手动复制上方内容':'复制内容' }}</button>
      <p v-else class="md-fallback">扫码内容为空或过长</p>
    </div>
  </section>
</template>

<style scoped>
.share { display: flex; flex-direction: row; gap: 2em; align-items: center; justify-content: start; padding: 2em }
.share > svg { flex: none; background: white; max-width: 50%; aspect-ratio: 1; border-radius: .54em }
small { color: var(--sub); font-family: var(--mono); overflow-wrap: anywhere }
button { align-self: start; margin-top: .5em }
@container (width < 26em) { .share { flex-direction: column; padding: 1.35em; gap: 1.3em } .share > svg { max-width: 72% } }
.share > svg { box-shadow: 0 .38em 1.3em #0002; outline: 1px solid var(--hairline) }
.share .w-col { gap: .84em }
.share small { font-family: var(--mono); overflow-wrap: anywhere }
.share .md-action { align-self: flex-start }
@container stage (aspect-ratio < 1/1) {
  @container (22em <= width < 26em) {
    .md-grid > .md-node > .share { flex-direction: row; gap: 1em; padding: 1em }
    .md-grid .share > svg { max-width: 46% }
    .md-grid .share .w-col { min-width: 0 }
  }
}
</style>
