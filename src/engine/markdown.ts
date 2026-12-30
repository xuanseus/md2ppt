import DOMPurify from 'dompurify'
import { Marked } from 'marked'
import summit from '../assets/summit.webp'
import lake from '../assets/lake.webp'
import ridge from '../assets/ridge.webp'
import { resolveMedia } from '../export/media'

const md = new Marked({ breaks: true, gfm: true })

/** Author content is data. Do not compile MD as Vue templates or execute scripts. */
export function renderMarkdown(source: string, inline = false) {
  // The compiler removes top-level [TOC]. Preserve it as literal text in code.
  const html = inline ? md.parseInline(source, { async: false }) : md.parse(source, { async: false })
  const body = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'em', 'strong', 'b', 'i', 'u', 's', 'del', 'a', 'img', 'video', 'audio', 'source', 'mark',
      'code', 'pre', 'blockquote', 'li', 'ul', 'ol', 'br', 'hr', 'small', 'span', 'sub', 'sup',
      'table', 'thead', 'th', 'tr', 'td', 'tbody', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'kbd'],
    ALLOWED_ATTR: ['href', 'title', 'src', 'alt', 'controls', 'poster', 'type', 'start', 'align', 'class'],
    ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false, RETURN_DOM: true,
  })
  if (!body) return ''
  for (const el of body.querySelectorAll('[class]')) {
    // Keep only the language hint added by marked. User classes must never
    // activate application layout or editor rules.
    const language = el.matches('pre > code') && el.className.match(/^language-([a-zA-Z0-9_+#.-]{1,16})$/)
    if (language) el.setAttribute('data-code-language',language[1].toLowerCase())
    el.removeAttribute('class')
  }
  for (const link of body.querySelectorAll('a')) {
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
  }
  for (const player of body.querySelectorAll<HTMLMediaElement>('audio, video')) player.controls = true
  for (const media of body.querySelectorAll('img,video,audio,source')) {
    for (const key of ['src','poster']) {
      const raw = media.getAttribute(key)
      if (!raw) continue
      const url = Object.hasOwn(photos,raw) ? photos[raw] : resolveMedia(raw)
      if (url) media.setAttribute(key,url)
      else media.removeAttribute(key)
    }
  }
  return body.innerHTML
}

const photos: Record<string, string> = { summit, lake, ridge }

/** Navigation and screen readers should not announce formatting markers. */
export function plainLabel(raw: string) {
  if (!/[*`_\[<&~]/.test(raw)) return raw
  const template = document.createElement('template')
  template.innerHTML = renderMarkdown(raw,true)
  return template.content.textContent || raw
}

export function linkUrl(raw: string) {
  try {
    const url = new URL(raw)
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : ''
  } catch { return '' }
}

/** Built-in sample photos are bundled as data URLs and work from file://. */
export function imageUrl(value: string) {
  if (Object.hasOwn(photos, value)) return photos[value]
  if (!value || /[\u0000-\u001f]/.test(value)) return ''
  if (/^[a-z][\w+.-]*:/i.test(value.trim()) && !/^https?:\/\//i.test(value.trim())) return ''
  return resolveMedia(value.trim())
}
