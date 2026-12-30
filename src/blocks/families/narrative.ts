import { type Definition, itemsOf } from '../../engine/model'
import { text, range, select } from '../../engine/registry'

const group = '内容与叙事'
const title = text('标题')

export default [
  {
    name: 'typewriter', title: '打字标题', group, body: 'raw',
    description: '逐字展示一句话，支持跳过和重新播放。',
    fields: { title, speed: range('打字间隔',75,15,240,'ms'),
      size: select('文字大小','headline',{ headline:'标题', paragraph:'段落' }) },
    example: `:::typewriter {title: 一句话介绍, speed: 85}
用 Markdown 写内容，用交互讲清楚。
:::`,
  },
  {
    name: 'definition', title: '术语释义', group, body: 'raw',
    description: '显示术语、原文、分类与释义，可按需展开例句。',
    fields: { title, term: text('英文名称'), label: text('分类'), example: text('例句') },
    example: `:::definition {title: 组件, term: Component, label: 前端开发, example: 搜索框可以在多个页面复用。}
一个独立的界面单元，封装自己的外观、数据和交互逻辑。
:::`,
  },
  {
    name: 'bullets', title: '图标要点', group, body: 'list',
    description: '每行设置图标、标题和说明，快速生成多列要点列表。',
    fields: { title, cols: range('列数',2,1,4) },
    example: `:::bullets {title: 出发前的四件事, anim: stagger-up}
- 路 | 规划路线 | 确认里程与爬升
- 装 | 整理装备 | 按天气增减衣物
- 时 | 确认时间 | 提前到达集合点
- 伴 | 邀请伙伴 | 和队友分享行程
:::`,
  },
  {
    name: 'mindmap', title: '思维导图', group, body: 'list',
    description: '从中心主题展开多条分支，点击节点查看关联关键词。',
    fields: { title },
    countCues: b => itemsOf(b).length - 1,
    example: `:::mindmap {title: 网页开发}
- 结构 | 标题,链接,表格
- 样式 | 颜色,排版,动画
- 交互 | 状态,事件,请求
- 发布 | 构建,部署,监控
:::`,
  },
  {
    name: 'spotlight', title: '逐句聚焦', group, body: 'list',
    description: '将段落分成短句，讲到哪一句就点亮哪一句。',
    fields: { title, dim: range('其他句亮度',35,10,90,'%') },
    countCues: b => itemsOf(b).length - 1,
    example: `:::spotlight {title: 怎样做出一场好演示？}
- 先写下听众最想知道的问题。
- 再用一个例子把问题讲清楚。
- 最后让听众亲自试一次。
:::`,
  },
] satisfies Definition[]
