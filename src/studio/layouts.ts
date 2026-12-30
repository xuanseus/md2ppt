import { library } from '../blocks/catalog'

export interface Layout {
  name: string
  title: string
  category: string
  description: string
  example: string
  shape: number
}

// Keep layouts as ordinary, editable Markdown. Reuse component examples where
// useful, so a correction to their syntax also reaches the layout gallery.
const example = (name: string) => library.get(name)!.example
const lines = (...content: string[]) => content.join('\n')
// Put the composition, timing and headings in the Markdown itself. The
// standalone player and pasted snippets need no knowledge of gallery IDs.
const grid = (cols: number, options: string, ...cells: string[]) =>
  lines(':::grid {cols: ' + cols + ', ' + options + '}', ...cells, ':::')
const section = (category: string) =>
  (name: string, title: string, description: string, shape: number, ...blocks: string[]): Layout =>
    ({ name, title, description, category, shape, example: lines(...blocks) })

const image = section('图文叙事')
const stage = section('开场与收尾')
const data = section('数据报告')
const plan = section('方案汇报')
const code = section('开发讲解')
const classwork = section('课堂互动')

export const layouts: Layout[] = [
  image('field', '山野图鉴', '右侧保留湖面全景，先读左侧分段距离，再看总里程和进度。', 0,
    `:::bento {cols: 4, gap: 12, radius: 21, direction: right, anim: stagger-focus, duration: 720, stagger: 115}
:::card {image: lake, title: 徒步至冰湖, label: FIELD NOTES / 02, position: 47, effect: tilt}
抵达时，水面刚好平静下来。
:::
:::chart {type: bar, title: 分段距离, unit: km, advance: step}
- 营地 | 1.4
- 林间 | 3.2
- 河谷 | 1.8
- 碎石坡 | 2.6
- 湖畔 | 3
:::
:::metric {title: 总里程, value: 12, unit: km, tone: accent}
:::
:::progress {title: 计划完成, value: 80}
:::
:::`),
  image('lesson', '左右对照', '左栏展示场景，右栏讲解拍摄步骤。', 2,
    grid(5, 'gap: 14, frame: sheet, title: 拍下第一束光, label: FIELD CLASS / 01, anim: none',
      `:::card {image: summit, title: 日照金山, label: 06.35, span: 2, position: 25, anim: lens, duration: 800}
留住清晨的第一缕光。
:::`, `:::steps {title: 拍摄流程, span: 3, anim: stagger-up, delay: 160, stagger: 80}
- 构图 | 把峰顶放在画面上方。
- 对焦 | 选取岩石的边缘。
- 曝光 | 留住雪面上的细节。
- 等待 | 在第一束光出现时按下快门。
:::`)),
  image('triptych', '三联画廊', '三张并列图卡串起一天的时间线。', 3,
    grid(3, 'title: 一天的光线, label: CONTACT SHEET / 03, gap: 16, anim: stagger-cascade, stagger: 130, duration: 680',
      `:::card {image: summit, label: 06 / 35, title: 雪峰, treatment: print, position: 22, height: 13}
黎明 · 北坡
:::`, `:::card {image: lake, label: 11 / 20, title: 湖畔, treatment: print, height: 13}
正午 · 山谷
:::`, `:::card {image: ridge, label: 17 / 10, title: 山脊, treatment: print, height: 13}
傍晚 · 归途
:::`)),
  image('lightroom', '影调工作台', '对照彩色与黑白照片，拖动分隔条调整两栏宽度。', 2,
    `:::split {ratio: 55, anim: aperture, duration: 680}
#### 观察光影
${example('image-compare')}
#### 观察清单
:::checklist {title: 试着回答, anim: stagger-wipe, delay: 280, stagger: 85}
- [ ] 先看到的是山还是湖？
- [ ] 远山和近草谁更亮？
- [ ] 颜色改变了视线的落点吗？
:::
:::`),
  image('lens-notes', '局部与全景', '同一张照片分别用放大镜和文字标注讲解。', 1,
    grid(5, 'gap: 20, label: FIELD CLASS / 02, title: 怎样看清雪线？, anim: stagger-right, stagger: 160',
      `:::magnifier {image: summit, size: 43, zoom: 2.8, span: 2}
沿着积雪和岩壁的交界处移动镜头。
:::`,
      example('hotspot').replace('{image:', '{span: 3, image:'))),

  stage('opening', '横幅开场', '用一张宽幅风景照开场，沿着下缘读完海拔、时长与观察点。', 1,
    `:::grid {cols: 3, gap: 12, radius: 20, frame: sheet, anim: stagger-center, stagger: 130, duration: 660}
:::card {title: 走进高山, label: ALPINE SCHOOL / VOL. 01, image: ridge, span: 3, position: 39, height: 15, anim: aperture, duration: 760}
第一次山地摄影实践课
:::
:::metric {title: 集合海拔, value: 2450, unit: m}
:::
:::metric {title: 课程时长, value: 4, unit: 小时, tone: accent}
:::
:::metric {title: 观察地点, value: 3, unit: 处}
:::
:::`),
  stage('speaker', '讲者与议程', '用一张讲者名片搭配能跳转页码的目录。', 2,
    grid(5, 'gap: 24, label: ALPINE SCHOOL / 01, anim: none',
      example('profile').replace('{title:', '{span: 2, anim: glide, title:'), `:::agenda {title: 本次分享, span: 3, anim: stagger-focus, delay: 170, stagger: 105}
- 2 | 路线 | 怎样挑选机位
- 3 | 光线 | 从日出到黄昏
- 4 | 作品 | 现场看图交流
:::`)),
  stage('chapter-break', '章节分隔', '左侧以大号章节数字转场，右侧折叠本节提纲。', 2,
    grid(2, 'gap: 28, anim: none',
      `:::chapter {number: 03, title: 去山里拍照, label: FIELD WORK, anim: stagger-right, stagger: 140}
把相机带出教室
:::`, `:::outline {title: 本节要点, open: first, anim: stagger-wipe, delay: 260, stagger: 95}
- 选择拍摄位置
  - 识别前景和远景
  - 观察太阳方位
- 记录光线变化
  - 固定机位与焦距
  - 比较不同时刻的照片
- 复盘与选片
  - 为系列照片确定顺序
:::`)),
  stage('hook', '问题开场', '打字标题引入悬念，再用图片卡片揭晓答案。', 5,
    `:::typewriter {title: 构图小测验, speed: 75, anim: fade, duration: 360}
没有天空，能拍到雪山吗？
:::`,
    `:::card {image: lake, label: ANSWER, title: 看向水面, height: 14, position: 72, trigger: step, anim: sweep-up, duration: 740}
让山峰的倒影成为画面主角。
:::`),
  stage('thank-you', '鸣谢与资料', '左侧依次感谢参与者，右侧放置可扫描的资料链接。', 2,
    grid(2, 'label: ALPINE SCHOOL / END, gap: 26, anim: none',
      example('credits').replace('{title:', '{anim: stagger-up, stagger: 110, title:'),
      example('qrcode').replace('{title:', '{anim: scale, delay: 320, title:'))),

  data('metrics', '数据看板', '先读周总量和目标达成率，再沿柱状图讲解每天的学习时间。', 1,
    grid(3, 'gap: 14, label: STUDY LOG / 07, title: 周末两天学了 145 分钟, anim: stagger-up, stagger: 140',
      `:::metric {title: 本周累计, value: 319, unit: min, tone: accent}
:::`, `:::chart {title: 每日学习时长, unit: min, type: bar, span: 2, rows: 2, advance: step}
- 周一 | 22
- 周二 | 51
- 周三 | 27
- 周四 | 40
- 周五 | 34
- 周六 | 65
- 周日 | 80
:::`, `:::progress {title: 目标 400 分钟, value: 80, type: bar}
:::`)),
  data('capacity', '联动仪表台', '拖动滑块，同时更新仪表、估算功耗与横向进度。', 0,
    `:::slider {title: 服务器负载, bind: load, value: 68, unit: %, anim: fade, duration: 420}
:::grid {cols: 2, gap: 12, radius: 20, anim: stagger-focus, delay: 140, stagger: 120}
:::gauge {title: 实时负载, bind: load, rows: 2, unit: %}
:::
:::metric {title: 估算功耗, bind: load, factor: 1.5, unit: W, tone: accent}
:::
:::progress {title: 负载比例, bind: load, type: bar}
:::
:::
:::`),
  data('sample-report', '图表与明细', '点选路线或表格行，左右同步高亮。按里程排序后仍保留选择。', 2,
    grid(2, 'label: ROUTE DATA / 04, title: "路线越长，爬升就越多吗？", gap: 16, frame: sheet, anim: stagger-right, stagger: 160',
      `:::scatter {title: 里程与爬升, x: 距离 (km), y: 爬升 (m), sync: route}
- 冰湖 | 12 | 560
- 杉林 | 6 | 180
- 山脊 | 18 | 960
- 河谷 | 9 | 280
:::`, example('table').replace('{title:', '{sync: route, density: compact, title:'))),
  data('insights', '多维报告', '切换同一批路线的类型分布、月度访问变化和报名转化。', 5,
    `:::tabs {title: 路线运营月报, advance: step, anim: glide, duration: 560}
#### 类型
${example('treemap')}
#### 访问量
${example('slope')}
#### 转化
${example('funnel')}
:::`),
  data('training-report', '四象限周报', '用四块区域排布总量、完成度、时间分配和目标。', 4,
    grid(2, 'gap: 12, radius: 20, label: TRAINING / WEEK 08, anim: stagger-center, stagger: 120',
      `:::metric {title: 本周运动, value: 176, unit: km, tone: accent}
:::`, `:::progress {title: 里程完成度, value: 89, type: bar}
:::`, `:::donut {title: 用时分布, unit: min, advance: step, thickness: 16}
- 徒步 | 320
- 慢跑 | 180
- 骑行 | 225
- 游泳 | 160
:::`, example('target'))),

  plan('comparison-layout', '双栏对比', '左侧依次描出趋势，右侧并排比较相同样本的数值差距。', 2,
    grid(2, 'gap: 18, frame: ruled, title: "同一组访问量，要看趋势还是差距？", anim: stagger-focus, stagger: 180',
      `:::card {title: 折线图, label: 01 / LINE}
强调连续变化，适合观察趋势和转折。
:::chart {title: 月度趋势, type: line, advance: step}
- 3 月 | 260
- 4 月 | 160
- 5 月 | 380
- 6 月 | 420
:::
:::`, `:::card {title: 柱状图, label: 02 / BAR, tone: soft}
强调数值差异，适合比较不同分类。
:::chart {title: 各月对比, type: bar, anim: scale, delay: 360}
- 3 月 | 260
- 4 月 | 160
- 5 月 | 380
- 6 月 | 420
:::
:::`)),
  plan('roadmap', '排期与里程碑', '用跨列甘特图排期，右侧卡片逐一说明验收标准。', 0,
    grid(3, 'gap: 21, label: PROJECT ROADMAP / 08, title: 八周完成路线应用首版, anim: none',
      example('gantt').replace('{title:', '{span: 2, anim: stagger-wipe, stagger: 65, title:'),
      `:::stack {title: 验收, depth: 13, anim: glide, delay: 260}
#### 第 2 周
访谈 **5 位** 向导，确认使用场景。
#### 第 4 周
完成交互原型，测试地图缩放。
#### 第 8 周
核验离线路线，发布首版。
:::`)),
  plan('launch-plan', '发布会议', '把任务状态、变更记录和上线检查放入三个面板。', 5,
    `:::tabs {title: 发布前最后一周, advance: step, anim: scale, duration: 460}
#### 看板
${example('kanban').replace('{title:', '{anim: stagger-cascade, stagger: 100, title:')}
#### 更新
${example('changelog')}
#### 验收
:::checklist {title: 发布清单}
- [x] 核对版本号
- [x] 检查链接
- [ ] 验证离线放映
- [ ] 更新产品说明
:::
:::`),
  plan('product', '跨端产品展示', '桌面浏览器与手机并排展示，说明同一行程在不同终端的体验。', 0,
    grid(3, 'gap: 18, label: TREK / WEB + MOBILE, anim: none',
      `:::browser {url: trek.example/routes, span: 2, anim: slide-right, duration: 680}
:::card {image: ridge, label: EXPLORE, title: 山脊路线, position: 36, height: 15}
全程 18 km，累计爬升 960 m。
:::
:::progress {title: 今日进度, type: bar, value: 73}
:::
:::`, example('phone').replace('{title:', '{anim: sweep-up, delay: 220, duration: 660, title:'))),
  plan('workshop-budget', '预算与决策', '试调各项预算，查看右侧可选的开支策略。', 2,
    grid(5, 'gap: 18, label: STUDIO / BUDGET, title: 一万元怎样分配？, anim: none',
      example('budget').replace('{title:', '{span: 3, anim: slide-right, title:'),
      `:::accordion {title: 方案备选, mode: single, active: 1, span: 2, anim: stagger-up, delay: 180, stagger: 90}
#### 设备
沿用现有机位，设备费降至 **2,000 元**。
#### 场地
使用自有教室，场地费降至 **500 元**。
#### 设计
先用内置模板，保留海报制作预算。
:::`)),

  code('workshop', '代码课堂', '结合逐行讲解和模拟终端，演示一段程序。', 2,
    grid(2, 'gap: 18, label: JAVASCRIPT / 01, title: 从两行代码到第一句问候, anim: none',
      lines(':::code-focus {title: hello.js, lines: 1|2, notes: 把问候语存入变量|在终端输出这句话, anim: slide-right}', '```js',
      'const greeting = "Hello!"', 'console.log(greeting)', '```', ':::'),
    `:::terminal {title: ~/demo, trigger: step, anim: sweep-up, duration: 460, speed: 42}
$ node hello.js
Hello!
:::`)),
  code('source-result', '源码与效果', '切换 HTML 和 CSS 文件，右侧提供对应的界面示意。', 2,
    grid(2, 'label: WEB LAB / PREVIEW, gap: 18, anim: none',
      example('code-tabs').replace('{title:', '{advance: step, anim: glide, title:'),
      `:::browser {url: localhost:5173, anim: lens, delay: 260, duration: 720}
:::card {title: 早上好, label: GREETING, tone: soft, effect: spotlight, radius: 18}
今天也从一次小练习开始。
:::
:::`)),
  code('api-flow', '接口全程', '沿时序图跟踪消息，在右侧查看请求与返回内容。', 2,
    grid(2, 'gap: 14, title: 一次请求怎样拿到路线详情？, frame: sheet, anim: stagger-right, stagger: 200',
      example('sequence'), example('request'))),
  code('data-contract', '字段与样例', '对照关联表和实际 JSON，检查字段含义。', 1,
    grid(3, 'gap: 20, label: DATA MODEL / 02, title: 一条路线怎样关联向导？, anim: none',
      example('schema').replace('{title:', '{span: 2, anim: stagger-right, stagger: 120, title:'),
      lines(':::json-viewer {title: 示例记录, depth: 2, anim: sweep-up, delay: 280}', '```json',
        '{"route_id": 7, "guide_id": 3, "title": "冰湖"}', '```', ':::'))),
  code('debugging', '故障复盘', '先看日志定位问题，再展示原因与修复建议。', 0,
    grid(5, 'gap: 16, label: DEBUG / 11, title: 哪条路线导入失败了？, anim: none',
      example('logs').replace('{title:', '{span: 3, anim: fade, title:'),
      `:::steps {title: 排查过程, span: 2, mode: hide, anim: slide-left, delay: 180}
- 筛选 | 仅显示 ERROR
- 定位 | 检查路线 11
- 修复 | 统一经纬度格式
- 回归 | 重试导入
:::`)),

  classwork('quiz-slide', '随堂练习', '先选择答案，再翻卡查看一个实际例子。', 2,
    grid(5, 'gap: 18, label: QUIZ / 01, anim: none',
      example('quiz').replace('{answer:', '{span: 3, anim: stagger-up, stagger: 70, answer:'),
      `:::reveal {question: 举一个交互的例子, span: 2, anim: turn, delay: 310, effect: flip}
用户点击「提交」后，页面显示答题结果。
:::`)),
  classwork('group-time', '限时讨论', '倒计时控制节奏，白板同步收集小组思路。', 0,
    grid(3, 'gap: 15, title: 画出一次浏览器请求, label: GROUP WORK / 02 MIN, frame: sheet, anim: stagger-scale, stagger: 150',
      `:::countdown {title: 小组讨论, seconds: 120}
浏览器和服务端怎样交换数据？
:::`, example('whiteboard').replace('{title:', '{span: 2, title:'))),
  classwork('practice', '闯关复习', '从术语记忆到补全句子，最后验证多选答案。', 5,
    `:::tabs {title: 前端基础复习, advance: step, anim: aperture, duration: 580}
#### 01 记一记
${example('flashcards')}
#### 02 填一填
${example('fill')}
#### 03 选一选
${example('multi-quiz')}
:::`),
  classwork('random-test', '概率小实验', '观察掷骰频数，翻面验证理论概率。', 2,
    grid(3, 'gap: 16, title: 骰子掷得越多会发生什么？, label: PROBABILITY / 01, anim: none',
      example('probability').replace('{title:', '{span: 2, anim: scale, title:'),
      `:::reveal {question: 每个点数都一样多吗？, anim: glide, delay: 270, effect: flip}
每个点出现的理论概率是 **1/6**。实际次数会波动。多掷几轮，比较频率和虚线的距离。
:::`)),
  classwork('signups', '人数联动', '增减报名人数，同时查看饮水、座位和练习材料用量。', 1,
    `:::counter {title: 报名人数, value: 12, max: 20, unit: 人, bind: people, anim: fade}
:::grid {cols: 3, gap: 14, radius: 20, anim: stagger-center, delay: 140, stagger: 160}
:::metric {title: 饮用水, bind: people, unit: 瓶, factor: 2, tone: accent}
每人两瓶
:::
:::progress {title: 座位使用率, bind: people, factor: 5}
:::
:::metric {title: 练习纸, bind: people, unit: 张, factor: 3}
每人三张
:::
:::
:::`),
]

export const layoutCategories = [...new Set(layouts.map(item => item.category))]
export const findLayout = (name: string) => layouts.find(item => item.name === name)
