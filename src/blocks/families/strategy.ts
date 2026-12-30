import { type Definition, itemsOf } from '../../engine/model'
import { text, range } from '../../engine/registry'

const group = '分析框架'
const title = text('标题')

export default [
  {
    name: 'swot', title: 'SWOT 分析', group, body: 'list',
    description: '分四个象限展示内外部因素，逐步聚焦优势、劣势、机会和威胁。',
    fields: { title },
    countCues: b => Math.min(4,itemsOf(b).length) - 1,
    example: `:::swot {title: 徒步社群的新路线}
- 优势 | 本地向导经验丰富，熟悉林间近路。
- 劣势 | 团队规模有限，接待人数少。
- 机会 | 周末短途活动需求增加。
- 威胁 | 季节变化影响高山步道的开放。
:::`,
  },
  {
    name: 'quadrant', title: '优先级矩阵', group, body: 'list',
    description: '用两个百分制维度定位任务，点选任务查看优先级和说明。',
    fields: { title, x: text('横轴','紧急程度'), y: text('纵轴','重要程度') },
    example: `:::quadrant {title: 发布前先做什么？}
- 修复登录 | 78 | 85 | 影响用户进入系统
- 性能优化 | 22 | 75 | 分阶段完成
- 更新海报 | 75 | 23 | 可以交给设计同事
- 调整配色 | 24 | 32 | 排入后续版本
:::`,
  },
  {
    name: 'venn', title: '集合关系', group, body: 'list',
    description: '选择左右区域或交集，查看两个概念的共性与差异。',
    fields: { title, left: text('左集合','摄影'), right: text('右集合','徒步') },
    countCues: b => Math.min(3,itemsOf(b).length) - 1,
    example: `:::venn {title: 摄影与徒步}
- 光影 | 观察色温和明暗，寻找画面的层次。
- 观察 | 保持好奇，主动留意周围的变化。
- 路线 | 估算距离和耗时，记录沿途地形。
:::`,
  },
  {
    name: 'pyramid', title: '层级金字塔', group, body: 'list',
    description: '从基础向上逐层构建结构，点击层级查看说明。',
    fields: { title },
    countCues: b => itemsOf(b).length - 1,
    example: `:::pyramid {title: 让照片讲故事}
- 记录 | 先准确记录时间、地点和人物。
- 取舍 | 明确画面主体，舍弃干扰元素。
- 关系 | 通过前景和背景建立空间联系。
- 表达 | 让每一次选择服务于主题。
:::`,
  },
  {
    name: 'gantt', title: '项目甘特图', group, body: 'list',
    description: '输入开始周期和持续时长，点击任务查看排期与负责人。',
    fields: { title, unit: text('周期前缀','W'), periods: range('总周期',8,3,24) },
    example: `:::gantt {title: 路线应用排期, periods: 8, unit: W}
- 调研 | 1 | 2 | 林晓
- 设计 | 2 | 3 | 杨帆
- 开发 | 4 | 4 | 李元
- 测试 | 6 | 2 | 江川
- 上线 | 8 | 1 | 运营组
:::`,
  },
  {
    name: 'fishbone', title: '因果鱼骨图', group, body: 'list',
    description: '把问题放在主轴末端，逐支梳理可能的原因。',
    fields: { title, result: text('结果','问题') },
    countCues: b => itemsOf(b).length - 1,
    example: `:::fishbone {title: 为什么延迟出发？, result: 行程延误}
- 人员 | 集合地点通知不清楚
- 设备 | 相机出发前才开始充电
- 路线 | 临时调整爬升计划
- 车辆 | 接驳车到达时间晚
- 天气 | 等候晨雾散去
- 物资 | 补给品未提前分装
:::`,
  },
  {
    name: 'cycle', title: '循环流程', group, body: 'list',
    description: '围绕中心问题循环讲解，一键回到起点。',
    fields: { title },
    countCues: b => itemsOf(b).length - 1,
    example: `:::cycle {title: 产品迭代}
- 观察 | 收集用户遇到的实际问题。
- 假设 | 提出一个可以验证的改进想法。
- 验证 | 邀请用户试用新版本。
- 复盘 | 对照结果，决定下一次改进方向。
:::`,
  },
  {
    name: 'org', title: '组织结构', group, body: 'panels',
    description: '用小标题建立团队分支，选择分支查看成员和职责。',
    fields: { title },
    example: `:::org {title: 山野项目组}
#### 内容组
- 文案 · 林晓
- 摄影 · 叶子
#### 研发组
- 前端 · 杨帆
- 后端 · 江川
#### 运营组
- 行程 · 方木
- 活动 · 陆原
:::`,
  },
] satisfies Definition[]
