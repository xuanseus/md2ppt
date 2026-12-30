import { itemsOf, splitLabel, type BlockNode } from '../engine/model'
export interface FileItem {
  name: string
  path: string
  children: FileItem[]
  description: string
}

/** Paths are display text only. No filesystem access or dynamic imports. */
export function fileTree(node: BlockNode) {
  const roots: FileItem[] = []
  const paths = new Map<string,FileItem>()
  for (const line of itemsOf(node)) {
    const [file, description] = splitLabel(line)
    let nested = roots
    let path = ''
    let current: FileItem | undefined
    for (const name of file.replace(/^\.\//, '').split(/[\\/]/).filter(Boolean).slice(0,20)) {
      path += (path ? '/' : '') + name
      current = paths.get(path)
      if (!current) {
        current = { name, path, children: [], description: '' }
        paths.set(path,current)
        nested.push(current)
      }
      nested = current.children
    }
    if (current) current.description = description
  }
  return { roots, first: [...paths.values()].find(f => !f.children.length) }
}
