export function quartile(values: number[], fraction: number) {
  if (!values.length) return 0
  const index = (values.length-1) * Math.max(0,Math.min(1,fraction))
  const lo = Math.floor(index)
  return values[lo] + (values[Math.ceil(index)] - values[lo]) * (index-lo)
}

export type Datum = { label: string; value: number }
type Box = { x: number; y: number; w: number; h: number }

/** Binary partition. Keep each rectangle's exact fraction of the total area. */
export function treemap(data: Datum[]) {
  const out: (Box & Datum)[] = []
  function divide(points: Datum[], box: Box) {
    if (!points.length) return
    if (points.length === 1) { out.push({ ...points[0], ...box }); return }
    const total = points.reduce((sum,point) => sum+point.value,0)
    let at = 1, left = points[0].value
    while (at < points.length - 1 && left+points[at].value/2 < total/2) left += points[at++].value
    const share = left/total
    const { x,y,w,h } = box
    if (w*1.9 > h) {
      divide(points.slice(0,at), { x,y,w:w*share,h })
      divide(points.slice(at), { x:x+w*share,y,w:w*(1-share),h })
    } else {
      divide(points.slice(0,at), { x,y,w,h:h*share })
      divide(points.slice(at), { x,y:y+h*share,w,h:h*(1-share) })
    }
  }
  divide(data.filter(point => point.value>0).sort((a,b) => b.value-a.value), { x:0,y:0,w:100,h:100 })
  return out
}

export function waterfall(data: Datum[]) {
  let cursor = 0
  const bars = data.map(d => {
    const row = { ...d, start: cursor, end: cursor + d.value, total: false }
    cursor += d.value
    return row
  })
  bars.push({ label:'合计', value:cursor, start:0, end:cursor, total:true })
  return bars
}
