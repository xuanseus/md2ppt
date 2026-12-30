<script setup lang="ts">
import { ref, useId, useTemplateRef, watchEffect } from 'vue'
import { opaque } from './appearance'
import { observeGlass } from './glass'
import './glass.css'

withDefaults(defineProps<{ as?: 'div' | 'nav' | 'section'; bubble?: boolean }>(),{as:'div',bubble:true})
const surface = useTemplateRef<HTMLElement>('surface')
const lens = 'glass-lens-' + useId()
const map = ref('')
watchEffect(onCleanup => {
  const element = surface.value
  if (!element || opaque.value) {
    map.value = ''
    return
  }
  const observer = observeGlass(element, url => { map.value = url })
  onCleanup(() => observer?.disconnect())
})

// The highlight follows the pointer. A separate lighter bubble follows the
// hit target, so the controls themselves never move out from under the user.
function shine(event: PointerEvent) {
  const el = surface.value!
  if (event.pointerType === 'touch' || el.closest('.dock-still,[data-opaque],[data-still]')) return
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--shine-x', event.clientX - rect.left + 'px')
  el.style.setProperty('--shine-y', event.clientY - rect.top + 'px')
}
function light(event: Event) {
  const item = event.target instanceof Element ? event.target.closest('button') : null
  if (!item || item.disabled) return
  const el = surface.value!
  el.style.setProperty('--hover-x', item.offsetLeft + 'px')
  el.style.setProperty('--hover-y', item.offsetTop + 'px')
  el.style.setProperty('--hover-w', item.offsetWidth + 'px')
  el.style.setProperty('--hover-h', item.offsetHeight + 'px')
}
</script>

<template>
  <component :is="as" ref="surface" class="liquid-glass" :style="map ? { '--lens': 'url(#'+lens+')' } : {}"
    @pointermove="shine" @pointerover="bubble && light($event)">
    <svg v-if="map" class="glass-map" aria-hidden="true" width="0" height="0" focusable="false">
      <defs>
        <filter :id="lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
          <feImage :href="map" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="normals" />
          <feDisplacementMap in="SourceGraphic" in2="normals" scale="22" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
    <span v-if="bubble" class="glass-bubble" aria-hidden="true" />
    <slot />
  </component>
</template>
