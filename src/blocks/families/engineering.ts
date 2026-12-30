import { type Definition, itemsOf } from '../../engine/model'
import { text, range, select, advance, panelCues } from '../../engine/registry'
import { triples } from '../data'

const group = '开发图解'
const title = text('标题')

export default [
  {
    name: 'code-tabs', title: '多文件代码', group, body: 'panels',
    description: '以文件名分组，切换后高亮对应语言并支持复制。',
    fields: { title, advance },
    countCues: panelCues,
    example: `:::code-tabs {title: 一张问候卡}
#### index.html
\`\`\`html
<article class="greeting">
  <h1>早上好</h1>
  <p>今天也从一次小练习开始。</p>
</article>
\`\`\`
#### style.css
\`\`\`css
.greeting {
  border-radius: 18px;
  padding: 24px;
  background: #ffe9df;
}
\`\`\`
:::`,
  },
  {
    name: 'request', title: '请求与响应', group, body: 'panels',
    description: '分步展示预设请求和返回结果，所有内容只在本地展示。',
    fields: { method: select('方法','GET',{GET:'GET',POST:'POST',PUT:'PUT',DELETE:'DELETE'}), path:text('请求路径'), status:range('状态码',200,100,599) },
    countCues: b => b.panels.length >= 2 ? 1 : 0,
    example: `:::request {method: GET, path: /routes/7, status: 200}
#### 请求信息
\`\`\`http
GET /routes/7
Accept: application/json
\`\`\`
#### 返回结果
\`\`\`json
{
  "id": 7,
  "name": "冰湖"
}
\`\`\`
:::`,
  },
  {
    name: 'sequence', title: '消息时序图', group, body: 'list',
    description: '每行写下发送方、接收方和消息，逐步展示调用关系。',
    fields: { title },
    countCues: b => triples(b).length - 1,
    example: `:::sequence {title: 加载路线详情}
- 浏览器 | 服务端 | 请求路线
- 服务端 | 数据库 | 查询编号
- 数据库 | 服务端 | 返回记录
- 服务端 | 浏览器 | 返回页面
:::`,
  },
  {
    name: 'schema', title: '数据表关系', group, body: 'panels',
    description: '用小标题区分表结构，点选同名字段了解关联。',
    fields: { title },
    example: `:::schema {title: 向导与路线}
#### guides
- guide_id | int | PK
- name | text
- city | text
#### routes
- route_id | int | PK
- guide_id | int | FK
- title | text
:::`,
  },
  {
    name: 'json-viewer', title: 'JSON 浏览器', group, body: 'raw',
    description: '展开或收起对象和数组，查看字段、类型和嵌套数据。',
    fields: { title, depth:range('展开层数',2,0,8) },
    example: `:::json-viewer {title: 路线数据, depth: 2}
\`\`\`json
{
  "route": "冰湖",
  "distance": 12,
  "open": true,
  "stops": ["溪流", "松林", "湖畔"]
}
\`\`\`
:::`,
  },
  {
    name: 'call-stack', title: '函数调用栈', group, body: 'list',
    description: '用 push 和 pop 描述函数的调用和返回，分步演示栈的变化。',
    fields: { title },
    countCues: b => itemsOf(b).length - 1,
    example: `:::call-stack {title: 查询路线}
- push | main() | 进入主函数
- push | loadRoute() | 读取路线信息
- push | parse() | 解析数据
- pop | parse() | 返回解析结果
- pop | loadRoute() | 返回路线信息
- pop | main() | 主函数执行完毕
:::`,
  },
  {
    name: 'git-graph', title: 'Git 分支图', group, body: 'list',
    description: '按时间列出分支、提交和来源分支，逐步演示分叉与合并。',
    fields: { title },
    countCues: b => itemsOf(b).length - 1,
    example: `:::git-graph {title: 一次功能迭代}
- main | 初始化
- map | 新建地图页面 | main
- main | 更新文档
- map | 增加路线图层
- main | 合并地图功能 | map
:::`,
  },
  {
    name: 'logs', title: '日志筛选', group, body: 'list',
    description: '用级别和关键词过滤日志，示例来自静态文本。',
    fields: { title },
    example: `:::logs {title: 路线导入日志}
- 09:00:01 | INFO | 开始加载 24 条路线
- 09:00:02 | WARN | 路线 07 缺少封面
- 09:00:03 | ERROR | 路线 11 的坐标格式不正确
- 09:00:05 | INFO | 导入完成，23 条成功
:::`,
  },
] satisfies Definition[]
