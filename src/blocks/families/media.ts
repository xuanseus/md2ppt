import { type Definition, itemsOf } from '../../engine/model'
import { text, range, select } from '../../engine/registry'

const group = '图像与媒体'
const title = text('标题')

export default [
  {
    name: 'photo', title: '可放大照片', group, body: 'raw',
    description: '点击照片进入大图浏览，可查看来源和拍摄说明。',
    fields: { image: text('图片','lake'), alt: text('描述'), credit: text('署名') },
    example: `:::photo {image: lake, alt: 早晨的冰湖, credit: ALPINE JOURNAL}
金色的草甸和远处的雪峰，一同映在湖里。
:::`,
  },
  {
    name: 'magnifier', title: '局部放大镜', group, body: 'raw',
    description: '用鼠标或触摸移动镜头，方向键微调观察位置。',
    fields: { image: text('图片','summit'), zoom: range('放大倍率',2.4,1.2,5,'×',.1), size: range('镜头直径',34,18,60,'%') },
    example: `:::magnifier {image: summit, zoom: 2.6, size: 34}
移动放大镜，观察岩壁与积雪交界的细节。
:::`,
  },
  {
    name: 'panorama', title: '全景平移', group, body: 'raw',
    description: '水平拖动浏览长图，也能用滑杆定位取景区域。',
    fields: { image: text('图片','ridge'), position: range('起始位置',35,0,100,'%'), zoom: range('放大倍率',1.9,1.1,3,'×',.1) },
    example: `:::panorama {image: ridge, position: 20, zoom: 2}
从近处山脊向远处的雪峰移动
:::`,
  },
  {
    name: 'story', title: '图文故事', group, body: 'list',
    description: '同步切换照片和讲述，按步骤推进一组图片故事。',
    fields: { title, side: select('图片位置','left',{left:'左侧',right:'右侧'}) },
    countCues: b => itemsOf(b).length - 1,
    example: `:::story {title: 山行手记}
- summit | 晨光 | 清晨六点，雪山最先接住阳光。
- lake | 倒影 | 风停下来，湖面变成了一面镜子。
- ridge | 回程 | 日落前，最后一缕光照亮回营的路。
:::`,
  },
] satisfies Definition[]
