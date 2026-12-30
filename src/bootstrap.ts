import './style.css'
import './ui/material.css'
import './stage/stage.css'
import './blocks/widgets.css'
import './blocks/surfaces.css'
import './studio/controls.css'

if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
  void import('@microsoft/focusgroup-polyfill').then(({ polyfillBodyAndObserve }) => polyfillBodyAndObserve())
}
