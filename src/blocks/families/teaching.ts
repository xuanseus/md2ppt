import { type Definition } from '../../engine/model'
import { text, range } from '../../engine/registry'

const group = '课堂练习'
const title = text('标题')

export default [
  {
    name: 'flashcards', title: '记忆卡片', group, body: 'list',
    description: '翻看答案后标记掌握程度，没记住的卡片会回到队尾。',
    fields: { title },
    example: `:::flashcards {title: 前端术语复习}
- HTML | 网页的内容结构
- CSS | 控制页面的样式与布局
- JavaScript | 处理数据与响应事件
:::`,
  },
  {
    name: 'poll', title: '现场计票', group, body: 'list',
    description: '在演示设备上手动累加票数，支持撤回与实时占比。',
    fields: { title },
    example: `:::poll {title: 下次想学什么？}
- 页面设计 | 6
- 动画实践 | 11
- 数据图表 | 8
- 项目部署 | 3
:::`,
  },
  {
    name: 'multi-quiz', title: '多选题', group, body: 'list',
    description: '可同时勾选多个答案，提交后显示正确选项和解释。',
    fields: { answer:text('正确选项','AC'), question:text('题目') },
    example: `:::multi-quiz {answer: AC}
哪些属于浏览器事件？
- A. click
- B. padding
- C. keydown
- D. margin

> 点击和按键会触发事件，另外两项是样式属性。
:::`,
  },
  {
    name: 'fill', title: '填空练习', group, body: 'raw',
    description: '双层方括号标出空格，竖线分隔同义答案。支持多空核对。',
    fields: { title, hint:text('提示') },
    example: `:::fill {title: 补全网页三要素, hint: 使用英文缩写}
[[HTML]] 组织内容，[[CSS]] 负责样式，[[JavaScript|JS]] 处理交互。
:::`,
  },
  {
    name: 'matching', title: '连线配对', group, body: 'list',
    description: '先选左侧词语，再选对应解释，可打乱顺序重新练习。',
    fields: { title },
    example: `:::matching {title: 符号配对}
- # | 标题
- **文字** | 加粗
- > | 引用
- --- | 分页
:::`,
  },
  {
    name: 'reorder', title: '步骤排序', group, body: 'list',
    description: '按正确顺序写下步骤，演示时调整、检查和重新打乱。',
    fields: { title },
    example: `:::reorder {title: 排出一次演示的顺序}
- 编写 Markdown 文稿
- 在组件中心预览
- 构建离线版本
- 打开文件进行放映
:::`,
  },
  {
    name: 'wheel', title: '随机转盘', group, body: 'list',
    description: '从最多 16 个选项中随机选择一项，用于分组或课堂抽题。',
    fields: { title },
    example: `:::wheel {title: 今天谁来分享？}
- 松林组
- 雪山组
- 湖泊组
- 草原组
- 峡谷组
- 星辰组
:::`,
  },
  {
    name: 'whiteboard', title: '互动白板', group, body: 'raw',
    description: '用鼠标或触控笔在画布上书写，支持换色、撤销和擦除。',
    fields: { title, size:range('笔触粗细',5,2,18,'px') },
    example: `:::whiteboard {title: 画出你的思路, size: 5}
试着画出浏览器向服务器发出请求的过程
:::`,
  },
] satisfies Definition[]
