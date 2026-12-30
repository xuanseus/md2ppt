import { downloadBlob } from '../engine/download'

export function downloadMarkdown(name: string, text: string) {
  downloadBlob(name + '-ppt.md', new Blob([text], { type: 'text/markdown;charset=utf-8' }))
}
