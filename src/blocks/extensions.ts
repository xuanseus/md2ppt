import { itemsOf, type Definition } from '../engine/model'
import { advance, range, select, sync, text } from '../engine/registry'
import { hotPoints, mediaItems, pointsOf } from './data'

const title = text('标题')
const unit = text('单位')
const image = text('图片', 'summit', '如 ./assets/peak.webp')
const content = '内容与叙事'
const data = '数据可视化'
const media = '图像与媒体'
const lab = '交互与教学'
const dev = '代码演示'

export const extensions: Definition[] = [
  {
    name: 'timeline', title: '交互时间线', group: content, body: 'list',
    description: '沿时间轴逐站切换，展示每个节点的事件和细节。',
    fields: { title, direction: select('方向', 'horizontal', { horizontal: '横向', vertical: '纵向' }) },
    countCues: b => itemsOf(b).length - 1,
    example: `:::timeline {title: 从日出到日落}
- 05:40 | 营地出发 | 检查相机电量和保暖装备。
- 06:35 | 日照金山 | 第一束晨光落在西侧雪峰。
- 11:20 | 湖边休整 | 在冰湖附近补充饮水和食物。
- 17:10 | 抵达山脊 | 沿山脊小径回到营地。
:::`,
  },
  {
    name: 'compare', title: '方案对比', group: content, body: 'panels',
    description: '用小标题划分方案，点击或逐步切换当前讲解的重点。',
    fields: { title, emphasis: select('突出方式', 'border', { border: '描边', fill: '填充' }) },
    countCues: b => b.panels.length - 1,
    example: `:::compare {title: 如何选择路线？}
#### 湖畔轻徒步
**8 km · 3 小时**

- 爬升 220 m
- 沿湖缓行，适合拍摄倒影
- 午后可以返回营地
#### 山脊穿越
**18 km · 7 小时**

- 爬升 960 m
- 视野开阔，能看到完整山脊
- 需要在日出前出发
:::`,
  },
  {
    name: 'callout', title: '重点提示', group: content, body: 'container',
    description: '区分提示、注意事项与结论，正文可放列表或其他组件。',
    fields: { title, kind: select('类型', 'tip', { tip: '技巧', info: '说明', warning: '注意', success: '完成' }) },
    example: `:::callout {kind: tip, title: 拍摄小技巧}
给明亮的雪山测光，保留高光里的纹理。拍完后，放大查看山脊边缘是否清晰。
:::`,
  },
  {
    name: 'quote', title: '引用金句', group: content, body: 'raw',
    description: '突出一段引文，单独设置作者、出处和文字对齐。',
    fields: { author: text('署名'), source: text('出处'), align: select('对齐', 'left', { left: '居左', center: '居中' }) },
    example: `:::quote {author: 徒步手记, source: 第 04 天}
抵达山顶前，我最后一次回头，看见早晨走过的路正被云海慢慢盖住。
:::`,
  },
  {
    name: 'donut', title: '环形占比', group: data, body: 'list',
    description: '用圆弧比较构成比例，选择图例查看各项的数量与百分比。',
    fields: { title, unit, advance, thickness: range('圆环宽度', 14, 6, 25) },
    countCues: b => b.props.advance === 'step' ? pointsOf(b).filter(p => p.value > 0).length - 1 : 0,
    example: `:::donut {title: 行程时间分配, unit: min, anim: stagger-right, stagger: 75}
- 步行 | 240
- 休整 | 60
- 拍照 | 45
- 用餐 | 35
:::`,
  },
  {
    name: 'radar', title: '能力雷达', group: data, body: 'list',
    description: '比较三个以上维度，选择指标后突出对应的半径和得分。',
    fields: { title, advance, max: range('满分', 100, 1, 1000) },
    countCues: b => b.props.advance === 'step' && pointsOf(b).length >= 3 ? pointsOf(b).length - 1 : 0,
    example: `:::radar {title: 路线体验, max: 100, anim: stagger-wipe, stagger: 65}
- 景观 | 96
- 交通 | 55
- 路况 | 78
- 住宿 | 65
- 摄影 | 92
- 补给 | 70
:::`,
  },
  {
    name: 'funnel', title: '转化漏斗', group: data, body: 'list',
    description: '逐阶段观察人数变化，查看相对上一步和总体的转化率。',
    fields: { title, unit },
    countCues: b => pointsOf(b).filter(p => p.value >= 0).length - 1,
    example: `:::funnel {title: 徒步活动报名, unit: 人}
- 查看路线 | 1200
- 收藏行程 | 860
- 提交报名 | 520
- 完成签到 | 480
:::`,
  },
  {
    name: 'table', title: '交互表格', group: data, body: 'raw',
    description: '粘贴 Markdown 表格，点击列标题排序，点选一行突出重点。',
    fields: { title, sync, density: select('行间距', 'normal', { normal: '标准', compact: '紧凑' }) },
    example: `:::table {title: 四条路线对比}
| 路线 | 里程 (km) | 爬升 (m) | 用时 (h) |
| --- | ---: | ---: | ---: |
| 冰湖 | 12 | 560 | 5 |
| 杉林 | 6 | 180 | 2 |
| 山脊 | 18 | 960 | 7 |
| 河谷 | 9 | 280 | 3 |
:::`,
  },
  {
    name: 'gallery', title: '图片轮播', group: media, body: 'list',
    description: '把多张图片排成故事，支持缩略图直达和逐步切换。',
    fields: { title, fit: select('图片适配', 'cover', { cover: '铺满', contain: '完整' }) },
    countCues: b => mediaItems(b).length - 1,
    example: `:::gallery {title: 一日山行}
- ![第一缕晨光](summit) | 06:35 · 雪峰
- ![高山湖泊](lake) | 11:20 · 湖畔
- ![暮色中的山脊](ridge) | 17:10 · 归途
:::`,
  },
  {
    name: 'hotspot', title: '图片标注', group: media, body: 'list',
    description: '按百分比标出图中位置，逐个讲解细节，也能点选编号查看。',
    fields: { image, title, alt: text('图片描述') },
    countCues: b => hotPoints(b).length - 1,
    example: `:::hotspot {image: summit, title: 观察山体, alt: 清晨的雪山}
- 59,23 | 峰顶 | 山顶最先被晨光照亮。
- 29,44 | 受光面 | 橙色的光线让岩壁纹理更明显。
- 77,47 | 背光面 | 冷色阴影保留了积雪的层次。
:::`,
  },
  {
    name: 'image-compare', title: '图片对照', group: media, body: 'raw',
    description: '拖动分界线比较两张图。只提供右图时，左侧显示它的黑白版本。',
    fields: { before: text('左图', '', '留空使用黑白效果'), after: text('右图', 'lake'),
      left: text('左标签', '调整前'), right: text('右标签', '调整后'), position: range('初始位置', 45, 0, 100, '%') },
    example: `:::image-compare {after: lake, left: 黑白影调, right: 自然色彩, position: 42}
拖动观察湖水与秋草的色彩对比
:::`,
  },
  {
    name: 'checklist', title: '任务清单', group: lab, body: 'list',
    description: '用 Markdown 任务列表记录完成情况，勾选时同步更新进度。',
    fields: { title },
    example: `:::checklist {title: 出发前检查}
- [x] 下载离线地图
- [x] 检查相机电量
- [ ] 准备饮水和食物
- [ ] 确认当天的天气预报
:::`,
  },
  {
    name: 'countdown', title: '课堂计时器', group: lab, body: 'raw',
    description: '可暂停、继续或重置。最后 10 秒数字变红，归零响铃并停在本页。',
    fields: { title, seconds: range('计时长度', 90, 1, 3600, 's') },
    example: `:::countdown {title: 小组讨论, seconds: 90}
如何把沿途采集的海拔数据变成一张图？
:::`,
  },
  {
    name: 'diff', title: '代码对比', group: dev, body: 'raw',
    description: '用加减号标注修改，切换差异、修改前与修改后的完整片段。',
    fields: { title, mode: select('默认视图', 'diff', { diff: '差异', before: '修改前', after: '修改后' }) },
    example: [
      ':::diff {title: progress.js}', '```diff',
      'function progress(km, total) {',
      '-  return km / total * 100',
      '+  if (total <= 0) return 0',
      '+  const percent = km / total * 100',
      '+  return Math.max(0, Math.min(100, percent))',
      '}', '```', ':::',
    ].join('\n'),
  },
  {
    name: 'file-tree', title: '项目文件树', group: dev, body: 'list',
    description: '按文件路径生成可展开的目录，点选文件查看用途。',
    fields: { title },
    example: `:::file-tree {title: trek-app}
- src/main.ts | 创建应用并挂载到页面。
- src/components/Map.vue | 显示徒步线路。
- src/components/Profile.vue | 绘制海拔剖面。
- src/data/routes.json | 保存路线坐标。
- index.html | 浏览器打开的入口文件。
- package.json | 项目依赖和开发命令。
:::`,
  },
]
