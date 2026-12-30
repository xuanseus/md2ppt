import type { Directive } from 'vue'

const observers = new WeakMap<HTMLElement, ResizeObserver>()

// Do not use getBoundingClientRect here. A slide can be in the middle of a
// reveal or a drag. Offsets describe the layout that will remain afterwards.
// A persistent wrapper reserves room for short-lived controls like Skip.
function lastControl(content: HTMLElement) {
  // Workshop instructions and captions often follow the last button.
  // Keep the entire lesson clear of the Dock, except for full-bleed covers.
  if (content.closest('.md-stage[data-design=workshop]') && !content.querySelector('.md-single > [data-block=hero]'))
    return content.offsetHeight
  let edge = 0
  const controls = content.querySelectorAll('button, input, select, textarea, summary, a[href], [data-interactive], [data-dock-clearance], [role=slider], video[controls]')
  for (const el of controls) {
    const target = el instanceof HTMLElement ? el : el.parentElement
    if (!target?.offsetHeight) continue
    let y = target.offsetHeight
    let node: Element | null = target
    while (node instanceof HTMLElement && node !== content) {
      y += node.offsetTop
      node = node.offsetParent
    }
    if (node === content) edge = Math.max(edge, y)
  }
  return edge
}

/**
 * A slide always fits a single frame. Use layout dimensions, not transformed
 * bounds, so entrance tweens and card hovers never change the page scale.
 * Only the dedicated wrapper is scaled. Its intrinsic size stays observable.
 */
export const vFit: Directive<HTMLElement> = {
  mounted(sheet) {
    const content = sheet.firstElementChild as HTMLElement
    const dock = sheet.closest('.present-page')?.closest('.presenter')?.querySelector<HTMLElement>(':scope > .dock-hit')
    const fit = () => {
      const { clientHeight, clientWidth } = sheet
      const { offsetHeight, offsetWidth } = content
      if (!clientHeight || !clientWidth || !offsetHeight || !offsetWidth) return
      const css = getComputedStyle(sheet)
      const top = parseFloat(css.paddingTop)
      const bottom = parseFloat(css.paddingBottom)
      const height = clientHeight - top - bottom
      const width = clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)
      // The dock stays measurable even when hidden. Keep the same stage
      // position as it fades in and out. A cinema hero moves its caption
      // independently so its photograph can still cover the whole viewport.
      const clearance = Math.min(clientHeight * .35, dock?.offsetHeight ?? 0)
      const cinema = content.querySelector('.md-single > [data-block=hero] > .cinema')
      if (cinema) content.style.setProperty('--dock-gap', clearance + 'px')
      const edge = clearance && !cinema ? lastControl(content) : 0
      const limit = edge ? (clientHeight * .983 - clearance) / edge : Infinity
      const fit = Math.min(1, height / offsetHeight, width / offsetWidth, limit)
      if (fit <= 0) return
      const base = fit < .997 ? fit : 1
      // Magnify the already composed frame into its outer margins. Enlarging
      // the type before fitting can wrap a line and make a dense slide smaller.
      const room = (frame: number, size: number) => Math.max(1, .966 * frame / (size * base))
      content.style.setProperty('--fit', String(base))
      content.style.setProperty('--zoom-width', String(room(clientWidth, offsetWidth)))
      const vertical = Math.min(room(clientHeight, offsetHeight), Math.max(1, limit / base))
      content.style.setProperty('--zoom-height', String(vertical))
      // Slide up into unused top margin only when a control would be obscured.
      // A zoom change interpolates the same correction in CSS.
      content.style.setProperty('--dock-limit', (clientHeight + bottom - top) / 2 - clearance + 'px')
      content.style.setProperty('--action-offset', (edge - offsetHeight / 2) * base + 'px')
    }
    fit()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(fit)
    observer.observe(sheet)
    observer.observe(content)
    if (dock) observer.observe(dock)
    observers.set(sheet, observer)
  },
  beforeUnmount(sheet) {
    observers.get(sheet)?.disconnect()
    observers.delete(sheet)
  },
}
