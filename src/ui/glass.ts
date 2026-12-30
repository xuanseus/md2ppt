/** Refraction across a rounded rim. Neutral grey leaves the flat centre
 * undisturbed. The red and green channels encode the local surface normal.
 * This map is rebuilt on resize only, never on pointer movement. */
export function fillGlassMap(pixels: Uint8ClampedArray, width: number, height: number, radius: number) {
  const r = Math.min(width / 2, height / 2, radius)
  const rim = Math.min(11, r)
  for (let y = 0, i = 0; y < height; y++) {
    const dy = y + .5 - height / 2
    const ny = Math.sign(dy) * Math.max(0, Math.abs(dy) - (height / 2 - r))
    for (let x = 0; x < width; x++, i += 4) {
      const dx = x + .5 - width / 2
      const nx = Math.sign(dx) * Math.max(0, Math.abs(dx) - (width / 2 - r))
      const length = Math.sqrt(nx * nx + ny * ny)
      const t = (r - length) / rim
      const lens = t >= 0 && t < 1 && length > 0 ? 123 * (1 - t) ** 2 / length : 0
      pixels[i] = 128 - nx * lens
      pixels[i + 1] = 128 - ny * lens
      pixels[i + 2] = 128
      pixels[i + 3] = 255
    }
  }
}

export function observeGlass(element: HTMLElement, update: (map: string) => void) {
  if (typeof ResizeObserver === 'undefined' || typeof CanvasRenderingContext2D === 'undefined' ||
    !window.CSS?.supports('backdrop-filter', 'url(#glass-lens)') ||
    window.matchMedia?.('(forced-colors: active), (prefers-contrast: more), (prefers-reduced-transparency: reduce)').matches) return
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 0
  const context = canvas.getContext('2d')
  if (!context) return
  const observer = new ResizeObserver(() => {
    const width = element.clientWidth
    const height = element.clientHeight
    // Keep the refraction map small even on an ultrawide display.
    if (!width || !height || (width === canvas.width && height === canvas.height) || width * height > 600000) return
    canvas.width = width
    canvas.height = height
    const frame = context.createImageData(width, height)
    fillGlassMap(frame.data, width, height, parseFloat(getComputedStyle(element).borderTopLeftRadius))
    context.putImageData(frame, 0, 0)
    update(canvas.toDataURL())
  })
  observer.observe(element)
  return observer
}
