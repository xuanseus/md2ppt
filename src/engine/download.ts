export function downloadBlob(name: string, data: Blob) {
  const url = URL.createObjectURL(data)
  const anchor = document.createElement('a')
  anchor.download = name
  anchor.href = url
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}
