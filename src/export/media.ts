/** Shared by the authoring app, offline runtime and Node packager. */
export const samples = ['summit', 'lake', 'ridge']
export const mediaTypes: Record<string, string> = {
  avif: 'image/avif', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
  svg: 'image/svg+xml', gif: 'image/gif', bmp: 'image/bmp', ico: 'image/x-icon',
  mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg', mov: 'video/quicktime',
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4',
}

/** Resolve only file names below the configured public media directory. */
export function assetPath(value: string) {
  const encoded = value.trim().split(/[?#]/,1)[0]
  const unprefixed = encoded.replace(/^(?:\.?\/)?assets\//, '')
  if (unprefixed === encoded) return ''
  let name: string
  try { name = decodeURIComponent(unprefixed) } catch { return '' }
  if (/[\x00-\x1f\\:*?"<>|]/.test(name) || name.split('/').some(p => !p || p === '.' || p === '..' || /[. ]$/.test(p))) return ''
  return mediaType(name) ? name : ''
}

export function mediaType(path: string) {
  const ext = path.match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase()
  return ext && Object.hasOwn(mediaTypes, ext) ? mediaTypes[ext] : ''
}

let embedded: Record<string, string> | undefined
export function installMedia(assets: Record<string, string> | undefined) { embedded = assets }
export function resolveMedia(value: string) {
  if (embedded === undefined || /^data:(?:image|audio|video)\//i.test(value)) return value
  const path = assetPath(value)
  return path && Object.hasOwn(embedded,path) ? embedded[path] + (value.match(/#.*$/)?.[0] || '') : ''
}
