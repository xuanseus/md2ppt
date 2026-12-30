<script setup lang="ts">
import { computed, type Directive } from 'vue'
import { renderMarkdown } from '../engine/markdown'
import { highlight } from '../engine/highlight'
import { useRuntime } from '../engine/runtime'
const props = defineProps<{ text: string; inline?: boolean }>()
const html = computed(() => renderMarkdown(props.text, props.inline))
const { thumbnail } = useRuntime()

// Style the already sanitized code using text nodes. In particular, HTML in
// a fence must remain literal, and a slow tokenizer must not replace new text.
function decorate(el: HTMLElement) {
  if (props.inline || thumbnail) return
  for (const node of el.querySelectorAll<HTMLElement>('pre > code[data-code-language]')) {
    const lang = node.dataset.codeLanguage!
    const text = node.textContent ?? ''
    node.parentElement!.dataset.lang = lang
    void highlight(text.replace(/\n$/, ''),lang).then(lines => {
      if (!el.contains(node) || node.textContent !== text) return
      const fragment = document.createDocumentFragment()
      for (const [i,line] of lines.entries()) {
        if (i) fragment.append('\n')
        for (const token of line) {
          const span = document.createElement('span')
          if (token.color) span.style.color = token.color
          span.textContent = token.content
          fragment.append(span)
        }
      }
      if (text.endsWith('\n')) fragment.append('\n')
      node.replaceChildren(fragment)
    })
  }
}
const vCode: Directive<HTMLElement,string> = {
  mounted: decorate,
  updated(el,{value,oldValue}) { if (value !== oldValue) decorate(el) },
}
</script>

<template>
  <component :is="inline ? 'span' : 'div'" class="md-prose" v-code="html" v-html="html" />
</template>
