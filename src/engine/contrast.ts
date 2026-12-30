// Palette RGB values are six-digit sRGB hex strings. Keep the original brand
// colors, resolving foregrounds independently for filled and unfilled controls.
const channels = (hex:string) => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
function luminance(hex:string) {
  const [r,g,b] = channels(hex).map(v=>{
    const c = v/255
    return c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4
  })
  return .2126*r + .7152*g + .0722*b
}
export function contrast(a:string,b:string) {
  const x=luminance(a), y=luminance(b)
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
}
export function onAccent(accent:string, ink:string) {
  if (contrast(accent,ink) >= 4.5) return ink
  return contrast(accent,'#ffffff') > contrast(accent,'#000000') ? '#ffffff':'#000000'
}

export function textTint(foreground:string, base:string, surfaces:string[], weight:number) {
  const from=channels(foreground), to=channels(base)
  for(let ratio=weight;ratio>0;ratio-=.04) {
    const tint = '#'+from.map((n,i)=>Math.round(n*ratio+to[i]*(1-ratio)).toString(16).padStart(2,'0')).join('')
    if (surfaces.every(s=>contrast(tint,s)>=4.5)) return tint
  }
  return base
}
