import { type Definition } from '../../engine/model'
import { text, range, select, demoSync } from '../../engine/registry'

const group = '布局与卡片'
const title = text('标题')

export default [
  {
    name: 'split', title: '可调分栏', group, body: 'panels',
    description: '拖动分隔条调整左右比例，两栏都能容纳其他组件。',
    fields: { ratio: range('左栏宽度',54,25,75,'%') },
    example: `:::split {ratio: 54}
#### 拍摄地点
:::card {image: lake, title: 冰湖, label: LOCATION}
海拔 3,240 m
:::
#### 取景笔记
逆光时让雪峰落在画面上方，给湖面留出倒影的空间。
:::`,
  },
  {
    name: 'stack', title: '层叠卡组', group, body: 'panels',
    description: '多张卡片叠放，按讲解顺序翻出下一张。',
    fields: { title, depth: range('堆叠距离',10,3,20,'px') },
    countCues: b => b.panels.length - 1,
    example: `:::stack {title: 路线信息卡}
#### 01 / 路线
全程 **18.6 km**，沿途设置四个休息点。
#### 02 / 装备
带好外套、地图、相机和水。
#### 03 / 集合
日出前一小时，在北门集合。
:::`,
  },
  {
    name: 'expander', title: '伸缩面板', group, body: 'panels',
    description: '将标题收窄成侧栏，点击任意标题展开该组内容。',
    fields: { title, active: range('默认面板',1,1,10) },
    example: `:::expander {title: 沿途风景}
#### 雪峰
:::card {image: summit, title: 第一束光}
:::
#### 冰湖
:::card {image: lake, title: 水天一色}
:::
#### 山脊
:::card {image: ridge, title: 归途}
:::
:::`,
  },
  {
    name: 'browser', title: '浏览器画框', group, body: 'container',
    description: '双语示例支持改写问候语、查看源码和下载网页。用 sync 关联同页的 steps 或 code-focus，每推进一步切换一次语言，点击网页按钮也可推进讲解。地址栏只显示文字。',
    fields: { url: text('显示地址','localhost:5173'),
      mode: select('浏览器内容','slot',{ slot:'嵌套组件', greeting:'双语网页示例' }),
      greeting: text('初始标题','Hello World'), alternate: text('切换后标题','你好，世界！'),
      sync: demoSync, edit: select('现场改写问候语','hide',{ show:'显示', hide:'隐藏' }),
      tools: select('示例工具栏','show',{ show:'显示', hide:'隐藏' }) },
    example: `:::browser {url: trek.example/routes}
:::card {title: 去山里走走, label: WEEKEND, image: lake}
周末徒步路线精选
:::
:::`,
  },
  {
    name: 'phone', title: '手机画框', group, body: 'container',
    description: '模拟移动端界面，可嵌入真实交互组件与说明。',
    fields: { title, time: text('状态栏','09:41') },
    example: `:::phone {title: 行程概览}
:::card {image: ridge, title: 山脊路线}
:::
:::progress {title: 今日进度, value: 73, type: bar}
:::
:::`,
  },
] satisfies Definition[]
