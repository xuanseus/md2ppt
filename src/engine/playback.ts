import type { Slide } from './model'

export type Position = { page: number; cue: number }
export type Command = 'next' | 'prev' | 'page-next' | 'page-prev' | 'first' | 'last'
  | { page: number; cue?: number } | { cue: number }

function clamp(n: number, end: number) {
  return Math.max(0, Math.min(Number.isFinite(n) ? Math.trunc(n) : 0, end))
}

/** Same pure reducer for the presenter, studio preview, autoplay and touch input. */
export function navigate(pages: Pick<Slide, 'cues'>[], from: Position, command: Command): Position {
  const jump = (index: number, step = 0) => {
    const page = clamp(index, pages.length - 1)
    return { page, cue: clamp(step, pages[page]?.cues ?? 0) }
  }
  const { page, cue } = jump(from.page, from.cue)
  if (typeof command === 'object') return jump('page' in command ? command.page : page, command.cue)
  switch (command) {
    case 'first': return jump(0)
    case 'last': return jump(pages.length - 1)
    case 'page-next': return page < pages.length - 1 ? jump(page + 1) : jump(page, cue)
    case 'page-prev': return page > 0 ? jump(page - 1) : jump(page, cue)
    case 'next':
      if (cue < (pages[page]?.cues ?? 0)) return jump(page, cue + 1)
      return page < pages.length - 1 ? jump(page + 1) : jump(page, cue)
    case 'prev':
      if (cue) return jump(page, cue - 1)
      return jump(page - 1, pages[page - 1]?.cues)
  }
}

export function keyboardCommand(key: string): Command | undefined {
  switch (key) {
    case 'ArrowRight': case 'ArrowDown': case ' ': return 'next'
    case 'ArrowLeft': case 'ArrowUp': return 'prev'
    case 'PageDown': return 'page-next'
    case 'PageUp': return 'page-prev'
    case 'Home': return 'first'
    case 'End': return 'last'
  }
}
