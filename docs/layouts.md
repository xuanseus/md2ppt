# MD2PPT · 30 套组合布局

本文由 `npm run docs` 从注册表生成。启动 `npm run dev` 后，可点击标题在本地组件中心预览。如开发端口有变，请替换链接中的 5173。

整段复制即可作为一页。使用 `---` 分页。各个子组件的字段见[组件手册](components.md)。

[图文叙事](#图文叙事) · [开场与收尾](#开场与收尾) · [数据报告](#数据报告) · [方案汇报](#方案汇报) · [开发讲解](#开发讲解) · [课堂互动](#课堂互动)

## 图文叙事

### [山野图鉴](http://localhost:5173/#layout/field) · `field`

右侧保留湖面全景，先读左侧分段距离，再看总里程和进度。

````markdown
:::bento {cols: 4, gap: 12, radius: 21, direction: right, anim: stagger-focus, duration: 720, stagger: 115}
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
:::
````

### [左右对照](http://localhost:5173/#layout/lesson) · `lesson`

左栏展示场景，右栏讲解拍摄步骤。

````markdown
:::grid {cols: 5, gap: 14, frame: sheet, title: 拍下第一束光, label: FIELD CLASS / 01, anim: none}
:::card {image: summit, title: 日照金山, label: 06.35, span: 2, position: 25, anim: lens, duration: 800}
留住清晨的第一缕光。
:::
:::steps {title: 拍摄流程, span: 3, anim: stagger-up, delay: 160, stagger: 80}
- 构图 | 把峰顶放在画面上方。
- 对焦 | 选取岩石的边缘。
- 曝光 | 留住雪面上的细节。
- 等待 | 在第一束光出现时按下快门。
:::
:::
````

### [三联画廊](http://localhost:5173/#layout/triptych) · `triptych`

三张并列图卡串起一天的时间线。

````markdown
:::grid {cols: 3, title: 一天的光线, label: CONTACT SHEET / 03, gap: 16, anim: stagger-cascade, stagger: 130, duration: 680}
:::card {image: summit, label: 06 / 35, title: 雪峰, treatment: print, position: 22, height: 13}
黎明 · 北坡
:::
:::card {image: lake, label: 11 / 20, title: 湖畔, treatment: print, height: 13}
正午 · 山谷
:::
:::card {image: ridge, label: 17 / 10, title: 山脊, treatment: print, height: 13}
傍晚 · 归途
:::
:::
````

### [影调工作台](http://localhost:5173/#layout/lightroom) · `lightroom`

对照彩色与黑白照片，拖动分隔条调整两栏宽度。

````markdown
:::split {ratio: 55, anim: aperture, duration: 680}
#### 观察光影
:::image-compare {after: lake, left: 黑白影调, right: 自然色彩, position: 42}
拖动观察湖水与秋草的色彩对比
:::
#### 观察清单
:::checklist {title: 试着回答, anim: stagger-wipe, delay: 280, stagger: 85}
- [ ] 先看到的是山还是湖？
- [ ] 远山和近草谁更亮？
- [ ] 颜色改变了视线的落点吗？
:::
:::
````

### [局部与全景](http://localhost:5173/#layout/lens-notes) · `lens-notes`

同一张照片分别用放大镜和文字标注讲解。

````markdown
:::grid {cols: 5, gap: 20, label: FIELD CLASS / 02, title: 怎样看清雪线？, anim: stagger-right, stagger: 160}
:::magnifier {image: summit, size: 43, zoom: 2.8, span: 2}
沿着积雪和岩壁的交界处移动镜头。
:::
:::hotspot {span: 3, image: summit, title: 观察山体, alt: 清晨的雪山}
- 59,23 | 峰顶 | 山顶最先被晨光照亮。
- 29,44 | 受光面 | 橙色的光线让岩壁纹理更明显。
- 77,47 | 背光面 | 冷色阴影保留了积雪的层次。
:::
:::
````

## 开场与收尾

### [横幅开场](http://localhost:5173/#layout/opening) · `opening`

用一张宽幅风景照开场，沿着下缘读完海拔、时长与观察点。

````markdown
:::grid {cols: 3, gap: 12, radius: 20, frame: sheet, anim: stagger-center, stagger: 130, duration: 660}
:::card {title: 走进高山, label: ALPINE SCHOOL / VOL. 01, image: ridge, span: 3, position: 39, height: 15, anim: aperture, duration: 760}
第一次山地摄影实践课
:::
:::metric {title: 集合海拔, value: 2450, unit: m}
:::
:::metric {title: 课程时长, value: 4, unit: 小时, tone: accent}
:::
:::metric {title: 观察地点, value: 3, unit: 处}
:::
:::
````

### [讲者与议程](http://localhost:5173/#layout/speaker) · `speaker`

用一张讲者名片搭配能跳转页码的目录。

````markdown
:::grid {cols: 5, gap: 24, label: ALPINE SCHOOL / 01, anim: none}
:::profile {span: 2, anim: glide, title: 林晓, role: 户外摄影师, avatar: summit, tags: "徒步,风光摄影,数字后期"}
用照片记录高山环境与光线的变化，分享从选址到成片的实地经验。
:::
:::agenda {title: 本次分享, span: 3, anim: stagger-focus, delay: 170, stagger: 105}
- 2 | 路线 | 怎样挑选机位
- 3 | 光线 | 从日出到黄昏
- 4 | 作品 | 现场看图交流
:::
:::
````

### [章节分隔](http://localhost:5173/#layout/chapter-break) · `chapter-break`

左侧以大号章节数字转场，右侧折叠本节提纲。

````markdown
:::grid {cols: 2, gap: 28, anim: none}
:::chapter {number: 03, title: 去山里拍照, label: FIELD WORK, anim: stagger-right, stagger: 140}
把相机带出教室
:::
:::outline {title: 本节要点, open: first, anim: stagger-wipe, delay: 260, stagger: 95}
- 选择拍摄位置
  - 识别前景和远景
  - 观察太阳方位
- 记录光线变化
  - 固定机位与焦距
  - 比较不同时刻的照片
- 复盘与选片
  - 为系列照片确定顺序
:::
:::
````

### [问题开场](http://localhost:5173/#layout/hook) · `hook`

打字标题引入悬念，再用图片卡片揭晓答案。

````markdown
:::typewriter {title: 构图小测验, speed: 75, anim: fade, duration: 360}
没有天空，能拍到雪山吗？
:::
:::card {image: lake, label: ANSWER, title: 看向水面, height: 14, position: 72, trigger: step, anim: sweep-up, duration: 740}
让山峰的倒影成为画面主角。
:::
````

### [鸣谢与资料](http://localhost:5173/#layout/thank-you) · `thank-you`

左侧依次感谢参与者，右侧放置可扫描的资料链接。

````markdown
:::grid {cols: 2, label: ALPINE SCHOOL / END, gap: 26, anim: none}
:::credits {anim: stagger-up, stagger: 110, title: 感谢同行, note: 山野工作室}
- 路线策划 | 林晓 · 叶子
- 摄影记录 | 沈川 · 小舒
- 数据整理 | 方木
- 视觉设计 | 何青
:::
:::qrcode {anim: scale, delay: 320, title: 扫码查看项目, value: https://github.com/xuanseus/md2ppt}
打开项目主页，获取源码和使用说明。
:::
:::
````

## 数据报告

### [数据看板](http://localhost:5173/#layout/metrics) · `metrics`

先读周总量和目标达成率，再沿柱状图讲解每天的学习时间。

````markdown
:::grid {cols: 3, gap: 14, label: STUDY LOG / 07, title: 周末两天学了 145 分钟, anim: stagger-up, stagger: 140}
:::metric {title: 本周累计, value: 319, unit: min, tone: accent}
:::
:::chart {title: 每日学习时长, unit: min, type: bar, span: 2, rows: 2, advance: step}
- 周一 | 22
- 周二 | 51
- 周三 | 27
- 周四 | 40
- 周五 | 34
- 周六 | 65
- 周日 | 80
:::
:::progress {title: 目标 400 分钟, value: 80, type: bar}
:::
:::
````

### [联动仪表台](http://localhost:5173/#layout/capacity) · `capacity`

拖动滑块，同时更新仪表、估算功耗与横向进度。

````markdown
:::slider {title: 服务器负载, bind: load, value: 68, unit: %, anim: fade, duration: 420}
:::grid {cols: 2, gap: 12, radius: 20, anim: stagger-focus, delay: 140, stagger: 120}
:::gauge {title: 实时负载, bind: load, rows: 2, unit: %}
:::
:::metric {title: 估算功耗, bind: load, factor: 1.5, unit: W, tone: accent}
:::
:::progress {title: 负载比例, bind: load, type: bar}
:::
:::
:::
````

### [图表与明细](http://localhost:5173/#layout/sample-report) · `sample-report`

点选路线或表格行，左右同步高亮。按里程排序后仍保留选择。

````markdown
:::grid {cols: 2, label: ROUTE DATA / 04, title: "路线越长，爬升就越多吗？", gap: 16, frame: sheet, anim: stagger-right, stagger: 160}
:::scatter {title: 里程与爬升, x: 距离 (km), y: 爬升 (m), sync: route}
- 冰湖 | 12 | 560
- 杉林 | 6 | 180
- 山脊 | 18 | 960
- 河谷 | 9 | 280
:::
:::table {sync: route, density: compact, title: 四条路线对比}
| 路线 | 里程 (km) | 爬升 (m) | 用时 (h) |
| --- | ---: | ---: | ---: |
| 冰湖 | 12 | 560 | 5 |
| 杉林 | 6 | 180 | 2 |
| 山脊 | 18 | 960 | 7 |
| 河谷 | 9 | 280 | 3 |
:::
:::
````

### [多维报告](http://localhost:5173/#layout/insights) · `insights`

切换同一批路线的类型分布、月度访问变化和报名转化。

````markdown
:::tabs {title: 路线运营月报, advance: step, anim: glide, duration: 560}
#### 类型
:::treemap {title: 路线类型分布, unit: 条}
- 森林 | 34
- 湖畔 | 24
- 河谷 | 16
- 山脊 | 13
- 草甸 | 8
- 城郊 | 5
:::
#### 访问量
:::slope {title: 热门路线月访问量, unit: 次}
- 冰湖 | 90 | 55
- 河谷 | 52 | 100
- 杉林 | 21 | 40
- 山脊 | 35 | 14
:::
#### 转化
:::funnel {title: 徒步活动报名, unit: 人}
- 查看路线 | 1200
- 收藏行程 | 860
- 提交报名 | 520
- 完成签到 | 480
:::
:::
````

### [四象限周报](http://localhost:5173/#layout/training-report) · `training-report`

用四块区域排布总量、完成度、时间分配和目标。

````markdown
:::grid {cols: 2, gap: 12, radius: 20, label: TRAINING / WEEK 08, anim: stagger-center, stagger: 120}
:::metric {title: 本周运动, value: 176, unit: km, tone: accent}
:::
:::progress {title: 里程完成度, value: 89, type: bar}
:::
:::donut {title: 用时分布, unit: min, advance: step, thickness: 16}
- 徒步 | 320
- 慢跑 | 180
- 骑行 | 225
- 游泳 | 160
:::
:::target {title: 训练计划, unit: km}
- 徒步 | 51 | 60
- 慢跑 | 32 | 30
- 骑行 | 85 | 100
- 游泳 | 8 | 8
:::
:::
````

## 方案汇报

### [双栏对比](http://localhost:5173/#layout/comparison-layout) · `comparison-layout`

左侧依次描出趋势，右侧并排比较相同样本的数值差距。

````markdown
:::grid {cols: 2, gap: 18, frame: ruled, title: "同一组访问量，要看趋势还是差距？", anim: stagger-focus, stagger: 180}
:::card {title: 折线图, label: 01 / LINE}
强调连续变化，适合观察趋势和转折。
:::chart {title: 月度趋势, type: line, advance: step}
- 3 月 | 260
- 4 月 | 160
- 5 月 | 380
- 6 月 | 420
:::
:::
:::card {title: 柱状图, label: 02 / BAR, tone: soft}
强调数值差异，适合比较不同分类。
:::chart {title: 各月对比, type: bar, anim: scale, delay: 360}
- 3 月 | 260
- 4 月 | 160
- 5 月 | 380
- 6 月 | 420
:::
:::
:::
````

### [排期与里程碑](http://localhost:5173/#layout/roadmap) · `roadmap`

用跨列甘特图排期，右侧卡片逐一说明验收标准。

````markdown
:::grid {cols: 3, gap: 21, label: PROJECT ROADMAP / 08, title: 八周完成路线应用首版, anim: none}
:::gantt {span: 2, anim: stagger-wipe, stagger: 65, title: 路线应用排期, periods: 8, unit: W}
- 调研 | 1 | 2 | 林晓
- 设计 | 2 | 3 | 杨帆
- 开发 | 4 | 4 | 李元
- 测试 | 6 | 2 | 江川
- 上线 | 8 | 1 | 运营组
:::
:::stack {title: 验收, depth: 13, anim: glide, delay: 260}
#### 第 2 周
访谈 **5 位** 向导，确认使用场景。
#### 第 4 周
完成交互原型，测试地图缩放。
#### 第 8 周
核验离线路线，发布首版。
:::
:::
````

### [发布会议](http://localhost:5173/#layout/launch-plan) · `launch-plan`

把任务状态、变更记录和上线检查放入三个面板。

````markdown
:::tabs {title: 发布前最后一周, advance: step, anim: scale, duration: 460}
#### 看板
:::kanban {anim: stagger-cascade, stagger: 100, title: 本周迭代}
#### 待处理
- 规划离线包
- 调研投影设备
#### 进行中
- 整理教学素材
- 校对演示文稿
#### 已完成
- 确认课程大纲
:::
#### 更新
:::changelog {title: 产品更新}
#### v3.1 · 6 月
- 新增 | 现场互动投票
- 优化 | 放映页面的触控操作
#### v3.0 · 5 月
- 新增 | 可视化组件中心
- 修复 | 窄屏上的标题换行
#### v2.9 · 4 月
- 优化 | 预览图的加载速度
:::
#### 验收
:::checklist {title: 发布清单}
- [x] 核对版本号
- [x] 检查链接
- [ ] 验证离线放映
- [ ] 更新产品说明
:::
:::
````

### [跨端产品展示](http://localhost:5173/#layout/product) · `product`

桌面浏览器与手机并排展示，说明同一行程在不同终端的体验。

````markdown
:::grid {cols: 3, gap: 18, label: TREK / WEB + MOBILE, anim: none}
:::browser {url: trek.example/routes, span: 2, anim: slide-right, duration: 680}
:::card {image: ridge, label: EXPLORE, title: 山脊路线, position: 36, height: 15}
全程 18 km，累计爬升 960 m。
:::
:::progress {title: 今日进度, type: bar, value: 73}
:::
:::
:::phone {anim: sweep-up, delay: 220, duration: 660, title: 行程概览}
:::card {image: ridge, title: 山脊路线}
:::
:::progress {title: 今日进度, value: 73, type: bar}
:::
:::
:::
````

### [预算与决策](http://localhost:5173/#layout/workshop-budget) · `workshop-budget`

试调各项预算，查看右侧可选的开支策略。

````markdown
:::grid {cols: 5, gap: 18, label: STUDIO / BUDGET, title: 一万元怎样分配？, anim: none}
:::budget {span: 3, anim: slide-right, title: 课程制作预算, target: 10000, unit: 元}
- 场地 | 2500
- 设备 | 3500
- 设计 | 1800
- 交通 | 800
:::
:::accordion {title: 方案备选, mode: single, active: 1, span: 2, anim: stagger-up, delay: 180, stagger: 90}
#### 设备
沿用现有机位，设备费降至 **2,000 元**。
#### 场地
使用自有教室，场地费降至 **500 元**。
#### 设计
先用内置模板，保留海报制作预算。
:::
:::
````

## 开发讲解

### [代码课堂](http://localhost:5173/#layout/workshop) · `workshop`

结合逐行讲解和模拟终端，演示一段程序。

````markdown
:::grid {cols: 2, gap: 18, label: JAVASCRIPT / 01, title: 从两行代码到第一句问候, anim: none}
:::code-focus {title: hello.js, lines: 1|2, notes: 把问候语存入变量|在终端输出这句话, anim: slide-right}
```js
const greeting = "Hello!"
console.log(greeting)
```
:::
:::terminal {title: ~/demo, trigger: step, anim: sweep-up, duration: 460, speed: 42}
$ node hello.js
Hello!
:::
:::
````

### [源码与效果](http://localhost:5173/#layout/source-result) · `source-result`

切换 HTML 和 CSS 文件，右侧提供对应的界面示意。

````markdown
:::grid {cols: 2, label: WEB LAB / PREVIEW, gap: 18, anim: none}
:::code-tabs {advance: step, anim: glide, title: 一张问候卡}
#### index.html
```html
<article class="greeting">
  <h1>早上好</h1>
  <p>今天也从一次小练习开始。</p>
</article>
```
#### style.css
```css
.greeting {
  border-radius: 18px;
  padding: 24px;
  background: #ffe9df;
}
```
:::
:::browser {url: localhost:5173, anim: lens, delay: 260, duration: 720}
:::card {title: 早上好, label: GREETING, tone: soft, effect: spotlight, radius: 18}
今天也从一次小练习开始。
:::
:::
:::
````

### [接口全程](http://localhost:5173/#layout/api-flow) · `api-flow`

沿时序图跟踪消息，在右侧查看请求与返回内容。

````markdown
:::grid {cols: 2, gap: 14, title: 一次请求怎样拿到路线详情？, frame: sheet, anim: stagger-right, stagger: 200}
:::sequence {title: 加载路线详情}
- 浏览器 | 服务端 | 请求路线
- 服务端 | 数据库 | 查询编号
- 数据库 | 服务端 | 返回记录
- 服务端 | 浏览器 | 返回页面
:::
:::request {method: GET, path: /routes/7, status: 200}
#### 请求信息
```http
GET /routes/7
Accept: application/json
```
#### 返回结果
```json
{
  "id": 7,
  "name": "冰湖"
}
```
:::
:::
````

### [字段与样例](http://localhost:5173/#layout/data-contract) · `data-contract`

对照关联表和实际 JSON，检查字段含义。

````markdown
:::grid {cols: 3, gap: 20, label: DATA MODEL / 02, title: 一条路线怎样关联向导？, anim: none}
:::schema {span: 2, anim: stagger-right, stagger: 120, title: 向导与路线}
#### guides
- guide_id | int | PK
- name | text
- city | text
#### routes
- route_id | int | PK
- guide_id | int | FK
- title | text
:::
:::json-viewer {title: 示例记录, depth: 2, anim: sweep-up, delay: 280}
```json
{"route_id": 7, "guide_id": 3, "title": "冰湖"}
```
:::
:::
````

### [故障复盘](http://localhost:5173/#layout/debugging) · `debugging`

先看日志定位问题，再展示原因与修复建议。

````markdown
:::grid {cols: 5, gap: 16, label: DEBUG / 11, title: 哪条路线导入失败了？, anim: none}
:::logs {span: 3, anim: fade, title: 路线导入日志}
- 09:00:01 | INFO | 开始加载 24 条路线
- 09:00:02 | WARN | 路线 07 缺少封面
- 09:00:03 | ERROR | 路线 11 的坐标格式不正确
- 09:00:05 | INFO | 导入完成，23 条成功
:::
:::steps {title: 排查过程, span: 2, mode: hide, anim: slide-left, delay: 180}
- 筛选 | 仅显示 ERROR
- 定位 | 检查路线 11
- 修复 | 统一经纬度格式
- 回归 | 重试导入
:::
:::
````

## 课堂互动

### [随堂练习](http://localhost:5173/#layout/quiz-slide) · `quiz-slide`

先选择答案，再翻卡查看一个实际例子。

````markdown
:::grid {cols: 5, gap: 18, label: QUIZ / 01, anim: none}
:::quiz {span: 3, anim: stagger-up, stagger: 70, answer: B}
JavaScript 在网页中主要负责什么？
- A. 定义内容结构
- B. 响应用户交互
- C. 设置页面样式

> JavaScript 监听事件并更新页面，HTML 定义结构，CSS 控制样式。
:::
:::reveal {question: 举一个交互的例子, span: 2, anim: turn, delay: 310, effect: flip}
用户点击「提交」后，页面显示答题结果。
:::
:::
````

### [限时讨论](http://localhost:5173/#layout/group-time) · `group-time`

倒计时控制节奏，白板同步收集小组思路。

````markdown
:::grid {cols: 3, gap: 15, title: 画出一次浏览器请求, label: GROUP WORK / 02 MIN, frame: sheet, anim: stagger-scale, stagger: 150}
:::countdown {title: 小组讨论, seconds: 120}
浏览器和服务端怎样交换数据？
:::
:::whiteboard {span: 2, title: 画出你的思路, size: 5}
试着画出浏览器向服务器发出请求的过程
:::
:::
````

### [闯关复习](http://localhost:5173/#layout/practice) · `practice`

从术语记忆到补全句子，最后验证多选答案。

````markdown
:::tabs {title: 前端基础复习, advance: step, anim: aperture, duration: 580}
#### 01 记一记
:::flashcards {title: 前端术语复习}
- HTML | 网页的内容结构
- CSS | 控制页面的样式与布局
- JavaScript | 处理数据与响应事件
:::
#### 02 填一填
:::fill {title: 补全网页三要素, hint: 使用英文缩写}
[[HTML]] 组织内容，[[CSS]] 负责样式，[[JavaScript|JS]] 处理交互。
:::
#### 03 选一选
:::multi-quiz {answer: AC}
哪些属于浏览器事件？
- A. click
- B. padding
- C. keydown
- D. margin

> 点击和按键会触发事件，另外两项是样式属性。
:::
:::
````

### [概率小实验](http://localhost:5173/#layout/random-test) · `random-test`

观察掷骰频数，翻面验证理论概率。

````markdown
:::grid {cols: 3, gap: 16, title: 骰子掷得越多会发生什么？, label: PROBABILITY / 01, anim: none}
:::probability {span: 2, anim: scale, title: 掷多少次会接近均匀？, batch: 100}
:::
:::reveal {question: 每个点数都一样多吗？, anim: glide, delay: 270, effect: flip}
每个点出现的理论概率是 **1/6**。实际次数会波动。多掷几轮，比较频率和虚线的距离。
:::
:::
````

### [人数联动](http://localhost:5173/#layout/signups) · `signups`

增减报名人数，同时查看饮水、座位和练习材料用量。

````markdown
:::counter {title: 报名人数, value: 12, max: 20, unit: 人, bind: people, anim: fade}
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
:::
````
