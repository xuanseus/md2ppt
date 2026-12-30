import { type Definition, itemsOf } from '../../engine/model'
import { text, range, select } from '../../engine/registry'

const group = '演示结构'
const title = text('标题')

export default [
  {
    name: 'hero', title: '海报封面', group, body: 'container',
    description: '全幅照片、满屏海报或左右图文封面。支持页内跳转，主视觉模式可强调文字。',
    fields: { title, image: text('图片','ridge'), label: text('眉题'), byline: text('署名'), shade: range('暗角',65,10,90,'%'),
      variant: select('画面布局','poster',{ poster: '全幅照片', cinema: '满屏海报', product: '主视觉' }),
      position: range('纵向取景', 50, 0, 100, '%'), action: text('跳转按钮'), page: range('跳转页码',2,1,999) },
    example: `:::hero {variant: cinema, title: 沿着晨光出发, image: ridge, label: ALPINE JOURNAL / 01, byline: 山野工作室 · 徒步摄影, anim: stagger-focus, stagger: 120, duration: 740}
从一条步道开始，记录日出与山影。
:::`,
  },
  {
    name: 'chapter', title: '章节过场', group, body: 'raw',
    description: '用章节序号和主题词标出讲解内容的转折。',
    fields: { title, number: text('章节序号','01'), label: text('章节标签','CHAPTER') },
    example: `:::chapter {number: 02, title: 在高山湖畔停留, anim: stagger-up}
从路线选择到拍摄时机
:::`,
  },
  {
    name: 'agenda', title: '可跳转目录', group, body: 'list',
    description: '按项目浏览章节摘要，放映多页文稿时可直达目标页。',
    fields: { title },
    example: `:::agenda {title: 今日行程}
- 2 | 冰湖小径 | 沿溪流进入高山森林
- 4 | 日出拍摄 | 寻找适合的机位
- 6 | 徒步复盘 | 记录距离和海拔变化
:::`,
  },
  {
    name: 'outline', title: '分层大纲', group, body: 'raw',
    description: '用缩进表达层级，单独收起或展开每个主题。',
    fields: { title, open: select('默认状态','all',{all:'全部展开',first:'只展开第一项',none:'全部收起'}) },
    example: `:::outline {title: 如何准备一次徒步？}
- 规划路线
  - 标记补给点和集合点
  - 下载离线地图
- 整理器材
  - 装好相机与镜头
  - 备齐存储卡和电池
- 记录旅途
  - 保存照片、坐标与文字
:::`,
  },
  {
    name: 'profile', title: '讲者名片', group, body: 'raw',
    description: '用姓名、角色、简介与专长标签介绍讲者。',
    fields: { title, role: text('身份'), avatar: text('头像'), tags: text('专长标签') },
    example: `:::profile {title: 林晓, role: 户外摄影师, avatar: summit, tags: "徒步,风光摄影,数字后期"}
用照片记录高山环境与光线的变化，分享从选址到成片的实地经验。
:::`,
  },
  {
    name: 'credits', title: '鸣谢名单', group, body: 'list',
    description: '按分工排列参与者，可逐行点亮每组贡献。',
    fields: { title, note: text('落款') },
    countCues: b => itemsOf(b).length - 1,
    example: `:::credits {title: 感谢同行, note: 山野工作室}
- 路线策划 | 林晓 · 叶子
- 摄影记录 | 沈川 · 小舒
- 数据整理 | 方木
- 视觉设计 | 何青
:::`,
  },
  {
    name: 'cta', title: '行动按钮', group, body: 'raw',
    description: '为阅读资料或报名页面提供可访问链接，支持一键复制。',
    fields: { title, label: text('按钮文案','打开链接'), url: text('地址') },
    example: `:::cta {title: 继续学习, label: 阅读 Vue 指南, url: https://cn.vuejs.org/guide/introduction.html}
试着用 Vue 做一个自己的登山里程计。
:::`,
  },
  {
    name: 'qrcode', title: '分享二维码', group, body: 'raw',
    description: '在本地将网址或文本编码为可扫描的二维码，支持复制原文。',
    fields: { title, value: text('扫码内容'), size: range('显示宽度',13,7,18,'em') },
    example: `:::qrcode {title: 扫码查看项目, value: https://github.com/xuanseus/md2ppt}
打开项目主页，获取源码和使用说明。
:::`,
  },
] satisfies Definition[]
