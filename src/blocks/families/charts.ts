import { type Definition } from '../../engine/model'
import { text, range, sync } from '../../engine/registry'

const group = '进阶图表'
const title = text('标题')

export default [
  {
    name: 'scatter', title: '散点图', group, body: 'list',
    description: '每个样本给出两个数值，悬停或聚焦查看数据坐标。',
    fields: { title, sync, x:text('横轴'), y:text('纵轴') },
    example: `:::scatter {title: 里程与爬升, x: 距离 (km), y: 爬升 (m)}
- 杉林 | 4 | 160
- 河谷 | 8 | 250
- 北坡 | 10 | 650
- 冰湖 | 12 | 560
- 山脊 | 18 | 920
- 南岭 | 16 | 530
- 峰顶 | 20 | 1200
:::`,
  },
  {
    name: 'heatmap', title: '热力图', group, body: 'list',
    description: '根据二维数据的大小显示色块深浅，点选格子读数。',
    fields: { title, columns:text('列名'), unit:text('单位') },
    example: `:::heatmap {title: 每周练习时长, columns: "一,二,三,四,五,六,日", unit: 分钟}
- 第 1 周 | 30,20,5,10,42,70,65
- 第 2 周 | 0,22,15,18,21,35,48
- 第 3 周 | 30,18,65,24,25,80,95
- 第 4 周 | 64,78,54,24,53,12,30
:::`,
  },
  {
    name: 'waterfall', title: '瀑布图', group, body: 'list',
    description: '自动计算正负变动后的累计值和最终合计。',
    fields: { title, unit: text('单位') },
    example: `:::waterfall {title: 本月社群人数, unit: 人}
- 期初 | 320
- 活动新增 | 160
- 推荐加入 | 70
- 退出 | -80
- 回归 | 35
:::`,
  },
  {
    name: 'boxplot', title: '箱线图', group, body: 'list',
    description: '输入每组原始观测值，按线性插值计算四分位数，两端为最小和最大值。',
    fields: { title, unit:text('单位') },
    example: `:::boxplot {title: 每组完赛用时, unit: 分钟}
- A 组 | 28,31,32,35,42,45,52
- B 组 | 35,41,45,48,50,54,55
- C 组 | 17,21,35,41,45,56,67
:::`,
  },
  {
    name: 'treemap', title: '矩形树图', group, body: 'list',
    description: '用矩形面积比较不同类别的占比，点击查看精确数据。',
    fields: { title, sync, unit:text('单位') },
    example: `:::treemap {title: 路线类型分布, unit: 条}
- 森林 | 34
- 湖畔 | 24
- 河谷 | 16
- 山脊 | 13
- 草甸 | 8
- 城郊 | 5
:::`,
  },
  {
    name: 'slope', title: '变化斜率图', group, body: 'list',
    description: '用连线比较前后两个时期的数值，突出变化方向和差值。',
    fields: { title, sync, from:text('起点','上月'), to:text('终点','本月'), unit:text('单位') },
    example: `:::slope {title: 热门路线月访问量, unit: 次}
- 冰湖 | 90 | 55
- 河谷 | 52 | 100
- 杉林 | 21 | 40
- 山脊 | 35 | 14
:::`,
  },
  {
    name: 'gauge', title: '仪表盘', group, body: 'raw',
    description: '将读数映射到半圆刻度，支持绑定同页滑块。',
    fields: { title, value:range('读数',68,0,1000), max:range('量程',100,1,1000), unit:text('单位'), bind:text('绑定变量') },
    example: `:::gauge {title: 设备负载, value: 68, unit: %}
:::`,
  },
  {
    name: 'target', title: '目标达成图', group, body: 'list',
    description: '比较实际值和目标线，切换为各项目的完成比例。',
    fields: { title, unit:text('单位') },
    example: `:::target {title: 训练计划, unit: km}
- 徒步 | 51 | 60
- 慢跑 | 32 | 30
- 骑行 | 85 | 100
- 游泳 | 8 | 8
:::`,
  },
] satisfies Definition[]
