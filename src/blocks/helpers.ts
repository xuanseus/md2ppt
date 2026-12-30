import { itemsOf, type BlockNode } from '../engine/model'
import { parts } from './data'

export const rowsOf = (block: BlockNode) => itemsOf(block).map(parts)
export const num = (s: unknown, fallback = 0) => {
  const n = Number(s)
  return Number.isFinite(n) && String(s).trim() ? n : fallback
}
export const bounded = (n: number, min = 0, max = 100) => Math.max(min,Math.min(max,num(n,min)))
export const fmt = (n: number, precision = 2) =>
  Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: precision }) : '—'
export const percent = (n: number, total: number) => total ? fmt(n / total * 100,1) + '%' : '—'
export const tagList = (raw = '') => raw.split(/[,，、;；]/).map(t => t.trim()).filter(Boolean)
export const parseNumbers = (s = '') => s.trim().split(/[\s,，、]+/).filter(Boolean).map(Number).filter(Number.isFinite)
export const sortedNumbers = (s: string) => parseNumbers(s).sort((a,b) => a-b)
export function hue(i: number) {
  const colors = ['var(--accent)', '#53b0a1', '#8c84eb', '#e8ac56', '#638dde', '#ce76a4', '#9bae54']
  return colors[i % colors.length]
}
export function spark(values: number[], w = 100, h = 36) {
  const max = Math.max(...values), min = Math.min(...values)
  return values.map((n,i) => [i*w/Math.max(1,values.length-1), max>min ? h-(n-min)/(max-min)*h : h/2].join(',')).join(' ')
}
export function shuffled<T>(original: readonly T[]) {
  const values = [...original]
  for (let i=values.length-1; i>0; i--) {
    const p = Math.floor(Math.random()*(i+1))
    ;[values[i],values[p]] = [values[p],values[i]]
  }
  return values
}
