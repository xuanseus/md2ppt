import type { Definition } from '../../engine/model'
import { reviewsOf } from '../data'
import { text, range, sync } from '../../engine/registry'

const group = '项目与运营'
const title = text('标题')

export default [
  {
    name: 'kanban', title: '任务看板', group, body: 'panels',
    description: '用小标题分列，点任务下方的箭头移动卡片，同步更新各列数量。',
    fields: { title },
    example: `:::kanban {title: 本周迭代}
#### 待处理
- 规划离线包
- 调研投影设备
#### 进行中
- 整理教学素材
- 校对演示文稿
#### 已完成
- 确认课程大纲
:::`,
  },
  {
    name: 'pricing', title: '价格方案', group, body: 'list',
    description: '切换月付与年付，自动计算年付折扣。可指定重点推荐的方案。',
    fields: { title, currency:text('货币','¥'), discount:range('年付优惠',20,0,95,'%'), featured:range('推荐方案',2,1,6) },
    example: `:::pricing {title: 为团队选个计划, featured: 2, discount: 20}
- 体验版 | 0 | 个人空间,公开文稿,基础组件
- 创作版 | 30 | 私密文稿,全部组件,离线演示
- 协作版 | 90 | 多人协作,团队素材库,版本记录
:::`,
  },
  {
    name: 'team', title: '团队名片', group, body: 'list',
    description: '点选成员查看分工，最后一列可填写头像路径。',
    fields: { title },
    example: `:::team {title: 山野工作室}
- 林晓 | 内容策划 | 确定拍摄主题与叙事路线。
- 顾晨 | 摄影 | 记录雪山日出与沿途的植被。
- 郑清 | 视觉设计 | 负责版面编排、配色和插画。
- 陈默 | 开发 | 制作交互式地图并发布网站。
:::`,
  },
  {
    name: 'reviews', title: '用户评价', group, body: 'list',
    description: '按星级计算均分，用圆点切换评价或跟随放映顺序逐条展示。',
    fields: { title },
    countCues: b => reviewsOf(b).length - 1,
    example: `:::reviews {title: 他们怎么说}
- 李薇 · 讲师 | 5 | 学员能在同一页里读代码、看输出，问题一下就具体了。
- 周宁 · 设计师 | 4 | 两个方案放在一起拉动对比，大家更容易看出区别。
- 罗杰 · 开发者 | 5 | 第一次用 Markdown 就做出了能现场调参数的演示。
:::`,
  },
  {
    name: 'kpi', title: '指标趋势卡', group, body: 'list',
    description: '按时间顺序填入多期数值，点击小图查看上期、本期和变化量。',
    fields: { title, sync },
    example: `:::kpi {title: 学习周报}
- 活跃学员 | 315,402,378,489,583,621 | 人
- 提交作业 | 98,84,128,168,141,182 | 份
- 平均用时 | 32,39,34,37,33,27 | 分钟
:::`,
  },
  {
    name: 'budget', title: '预算分配', group, body: 'list',
    description: '拖动各项开支，实时查看占比、剩余金额或超支金额。',
    fields: { title, target:range('总预算',10000,1,1000000), unit:text('单位','元') },
    example: `:::budget {title: 课程制作预算, target: 10000, unit: 元}
- 场地 | 2500
- 设备 | 3500
- 设计 | 1800
- 交通 | 800
:::`,
  },
  {
    name: 'calendar', title: '日程月历', group, body: 'list',
    description: '根据年月生成月历，高亮活动日期，点选任意一天查看安排。',
    fields: { title, year:range('年份',2026,1900,2200), month:range('月份',6,1,12) },
    example: `:::calendar {title: 六月活动日历, year: 2026, month: 6}
- 3 | 10:00 | 讲师碰头会
- 3 | 15:00 | 设备调试
- 11 | 第一讲 · 网页基础
- 18 | 第二讲 · 交互设计
- 25 | 作品展示
:::`,
  },
  {
    name: 'changelog', title: '版本日志', group, body: 'panels',
    description: '用小标题划分版本，按自定义类型筛选更新。',
    fields: { title },
    example: `:::changelog {title: 产品更新}
#### v3.1 · 6 月
- 新增 | 现场互动投票
- 优化 | 放映页面的触控操作
#### v3.0 · 5 月
- 新增 | 可视化组件中心
- 修复 | 窄屏上的标题换行
#### v2.9 · 4 月
- 优化 | 预览图的加载速度
:::`,
  },
] satisfies Definition[]
