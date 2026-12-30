import { numberIn, type Definition, type Field, type Options } from './model'

export const text = (label: string, initial = '', placeholder?: string): Field =>
  ({ type: 'text', label, initial, placeholder })
export const range = (label: string, initial: number, min: number, max: number, unit = '', step = 1): Field =>
  ({ type: 'range', label, initial, min, max, unit, step })
export const select = (label: string, initial: string, choices: Record<string, string>): Field =>
  ({ type: 'select', label, initial, choices })
export const sync = text('同页联动组', '', '组名相同，按标签或表格首列联动')
export const demoSync = text('网页演示联动组', '', '双语网页跟随同名 steps 或 code-focus')
export const advance = select('切换方式', 'manual', { manual: '手动选择', step: '跟随讲解，从首项开始' })
export const panelCues: Definition['countCues'] = block => block.props.advance === 'step' ? block.panels.length - 1 : 0

export const motionNames = {
  'fade-up': '向上浮现', fade: '淡入', 'slide-left': '自右滑入', 'slide-right': '自左滑入', 'slide-down': '向下滑入',
  scale: '轻盈缩放', 'zoom-out': '远景拉回', pop: '弹性入场', tilt: '倾斜归位', flip: '上下翻转', turn: '左右翻转',
  blur: '模糊聚焦', wipe: '横向揭幕', curtain: '纵向展开', iris: '圆形扩散',
  lens: '镜头合焦', glide: '侧滑归位', aperture: '对开展幕', 'sweep-up': '上推揭幕',
  'stagger-up': '依次浮现', 'stagger-scale': '依次缩放', 'stagger-left': '依次左移',
  'stagger-right': '依次右移', 'stagger-pop': '依次弹入',
  'stagger-focus': '逐层合焦', 'stagger-center': '从中间铺开',
  'stagger-wipe': '逐行揭示', 'stagger-cascade': '交错落位',
  none: '无动画',
}
export const easeNames = {
  auto: '跟随预设', smooth: '平滑减速', inout: '先慢后快再慢', spring: '轻微回弹', linear: '匀速',
}
export const motionFields: Record<string, Field> = {
  anim: select('入场效果', 'fade-up', motionNames),
  duration: range('持续时间', 520, 100, 1600, 'ms', 20),
  delay: range('延迟', 0, 0, 2000, 'ms', 20),
  ease: select('缓动曲线', 'auto', easeNames),
  stagger: range('逐项间隔', 75, 0, 300, 'ms', 5),
  trigger: select('触发方式', 'auto', { auto: '自动入场', step: '演示时分步出现' }),
}
export const placementFields: Record<string, Field> = {
  span: range('占用列数', 1, 1, 6),
  rows: range('占用行数', 1, 1, 4),
}

const common = { ...motionFields, ...placementFields }
const aliases: Options = {
  'fade-in': 'fade', 'fade-in-up': 'fade-up', 'fade-in-down': 'slide-down',
  'fade-in-left': 'slide-left', 'fade-in-right': 'slide-right', 'slide-in-up': 'fade-up',
  'slide-in-left': 'slide-left', 'slide-in-right': 'slide-right', 'zoom-in': 'scale',
  'bounce-in': 'pop', 'stagger-fade-up': 'stagger-up', 'flip-in-x': 'flip', 'flip-in-y': 'turn',
  'stagger-fade-left': 'stagger-left', 'stagger-fade-right': 'stagger-right',
  'stagger-bounce': 'stagger-pop', 'fade-out': 'fade', 'slide-out-left': 'slide-left',
}
export function motionName(name: string) {
  return Object.hasOwn(aliases, name) ? aliases[name] : name
}

export function createRegistry(definitions: Definition[]) {
  const byName = new Map<string, Definition>()
  for (const def of definitions) {
    if (!/^[a-z][\w-]*$/.test(def.name) || byName.has(def.name)) {
      throw new Error('组件名称无效或重复 ' + def.name)
    }
    byName.set(def.name, def)
  }

  function resolve(name: string, attrs: Options, issue: (msg: string) => void) {
    const spec = byName.get(name)
    const props: Options = Object.create(null)
    if (!spec) {
      issue('未注册的组件 ' + name)
      return props
    }
    const fields = { ...common, ...spec.fields }
    for (const [key, field] of Object.entries(fields)) {
      let value = Object.hasOwn(attrs, key) ? attrs[key] : String(field.initial)
      if (key === 'anim') value = motionName(value)
      if (field.type === 'range') {
        const n = numberIn(value, field.min, field.max, field.initial)
        if (n !== Number(value) || !value.trim()) issue(`${field.label}应在 ${field.min} 和 ${field.max} 之间`)
        value = String(field.step && field.step < 1 ? n : Math.round(n))
      } else if (field.type === 'select' && !Object.hasOwn(field.choices, value)) {
        issue(`${field.label}不支持「${value}」，已使用默认值`)
        value = field.initial
      }
      props[key] = value
    }
    for (const key of Object.keys(attrs)) {
      if (!Object.hasOwn(fields, key)) issue(`${name} 没有参数 ${key}`)
    }
    return props
  }

  return { definitions, get: (name: string) => byName.get(name), resolve }
}
export type Registry = ReturnType<typeof createRegistry>
