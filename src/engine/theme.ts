import { computed, ref, type CSSProperties } from 'vue'
import { onAccent, textTint } from './contrast'

export interface Theme {
  name: string
  label: string
  dark: boolean
  vars: Record<string, string>
}
export interface Kit {
  id: string
  label: string
  themes: Theme[]
}
export const scenes = {
  auto: '跟随页面', plain: '纯色', wave: '流动曲线', orbit: '星轨',
  hills: '远山', mesh: '网格', dots: '点阵', pixels: '像素',
}
export type Scene = keyof typeof scenes
const defaults: Record<string,Scene> = {
  beats:'wave', 'animal-island':'hills', holo:'orbit', pixelium:'pixels', shuimo:'hills', cyberpunk:'mesh', 'pixel-ui':'pixels',
}
export const isScene = (name:string): name is Scene => Object.hasOwn(scenes,name)
export function resolveScene(kit:string, preferred:Scene, page:string, prominent:boolean): Scene {
  const scene = isScene(page) ? page : preferred
  if (scene !== 'auto') return scene
  if (prominent) return defaults[kit] ?? 'wave'
  if (kit === 'holo' || kit === 'cyberpunk') return 'mesh'
  if (kit === 'animal-island') return 'dots'
  return 'plain'
}

const palettes = import.meta.glob<Theme>('../kits/*/themes/*.json', { import: 'default', eager: true })

// Keep short presses and the long-press menu in presentation order, independent
// of the file system's alphabetical glob order. New palettes go at the end.
function kit(id: string, label: string, order: string[]): Kit {
  const entries = Object.entries(palettes).filter(([path]) => path.startsWith(`../kits/${id}/themes/`))
  const rank = (t: Theme) => order.includes(t.name) ? order.indexOf(t.name) : order.length
  return { id, label, themes: entries.map(([, t]) => t).sort((a, b) => rank(a) - rank(b)) }
}

export const kits = [
  kit('beats', 'Realtime Beats', ['simple-dark','simple-light','xuanzi-dark','xuanzi-light','emerald-dark','sunset-dark']),
  kit('animal-island', 'Animal Island', ['island-light','island-dark','forest-light','forest-dark','ocean-light','coral-dark']),
  kit('holo', 'Holo Sci-Fi', ['neon-dark','neon-light','amber-dark','matrix-dark','neon-violet','neon-green']),
  kit('pixelium', 'Pixel Island', ['ocean-blue','sunset-gold','gameboy-light','gameboy-dark','cherry-light','retrowave-dark']),
  kit('shuimo', '水墨中国', ['ink-black','rice-paper','vermillion','celadon','plum-dark','bamboo-light']),
  kit('cyberpunk', 'Cyberpunk 2077', ['night-city','synthwave','green-terminal','arctic-neon','crimson-dystopia','chrome-future']),
  kit('pixel-ui', 'Pixel Retro', ['8bit-sunset','mono-green','arcade-blue','pastel-pixel','retro-sky','dark-pixel']),
]

const styles = new WeakMap<Theme,CSSProperties>()
export function themeStyle(theme: Theme): CSSProperties {
  const cached = styles.get(theme)
  if (cached) return cached
  const ink = theme.vars['--color-foreground']
  const paper = theme.vars['--color-background']
  const panel = theme.vars['--color-card']
  const accent = theme.vars['--color-accent']
  const style: CSSProperties = {
    ...theme.vars,
    colorScheme: theme.dark ? 'dark' : 'light',
    '--ink': ink,
    '--paper': paper,
    '--accent': accent,
    '--accent-ink': onAccent(accent,theme.vars['--color-accent-foreground']),
    '--panel': panel,
    '--strong': textTint(accent,ink,[paper,panel],.78),
    '--sub': textTint(paper,ink,[paper,panel],.28),
    '--rule': theme.vars['--color-border'],
    '--faint': theme.dark ? '#ffffff0d' : '#0000000a',
    '--shade': theme.dark ? '#00000030' : '#2222330a',
    '--good': theme.dark ? '#62d8ab' : '#0c7352',
    '--bad': theme.dark ? '#ff9482' : '#b72616',
  }
  styles.set(theme,style)
  return style
}

export function usePalette(snapshot?: { theme: string; scene: string }) {
  let stored = snapshot?.theme || ''
  const scene = ref<Scene>(snapshot && isScene(snapshot.scene) ? snapshot.scene : 'auto')
  if (!snapshot) try {
    const choice = localStorage.getItem('md2ppt-scene')
    if (choice && isScene(choice)) scene.value = choice
  } catch { /* use the automatic scene */ }
  function setScene(s: string) {
    if (!isScene(s)) return
    scene.value=s
    if (!snapshot) try { localStorage.setItem('md2ppt-scene',s) } catch { /* session only */ }
  }
  if (!snapshot) try { stored = localStorage.getItem('md2ppt-palette') ?? '' } catch { /* file:// may deny storage */ }
  const name = ref(stored || 'sunset-dark')
  const currentKit = computed(() => kits.find(k => k.themes.some(t => t.name === name.value)) ?? kits[0])
  const theme = computed(() => currentKit.value.themes.find(t => t.name === name.value) ?? currentKit.value.themes[0])
  function setTheme(next: Theme) {
    name.value = next.name
    if (!snapshot) try { localStorage.setItem('md2ppt-palette', next.name) } catch { /* session only */ }
  }
  function nextKit() { setTheme(kits[(kits.indexOf(currentKit.value) + 1) % kits.length].themes[0]) }
  function nextTheme() {
    const themes = currentKit.value.themes
    setTheme(themes[(themes.indexOf(theme.value) + 1) % themes.length])
  }
  return { currentKit, theme, setTheme, nextKit, nextTheme, scene, setScene }
}
export type Palette = ReturnType<typeof usePalette>
