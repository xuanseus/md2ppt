:::bento {cols: 4, gap: 14, radius: 18, anim: stagger-up}
:::card {image: summit, title: 追逐日照金山, label: ALPINE JOURNAL}
梅里雪山 · 云南
:::
:::chart {title: 海拔变化, type: line, unit: m}
- 06:00 | 2450
- 07:00 | 2780
- 08:00 | 2710
- 09:00 | 3210
- 10:00 | 3370
- 11:00 | 3280
- 12:00 | 3690
- 13:00 | 3920
:::
:::metric {title: 徒步里程, value: 18.6, unit: km, tone: accent}
:::
:::progress {title: 路线进度, value: 78, type: ring}
:::
:::

---

## 这张路线卡是怎么做出来的？ {label: 01 / 页面结构}

:::grid {cols: 3, gap: 18, anim: stagger-up}
:::card {title: 结构, label: HTML}
用标题和段落写出路线的名称与介绍。
:::
:::card {title: 排版, label: CSS, tone: accent}
用网格安排照片、海拔曲线和里程。
:::
:::card {title: 交互, label: JAVASCRIPT}
用户拖动进度条时，重新计算剩余里程。
:::
:::

---

## 一条路线从哪里来？ {label: 02 / 数据流}

:::flow
- 浏览器 | 用户打开路线页，发送请求。
- 网关 | 将请求转发给路线服务。
- 路线服务 | 读取 GPS 记录，计算海拔和距离。
- 数据库 | 返回记录中的坐标与时间。
:::

---

## 把采样点连成曲线 {label: 03 / 分步讲解}

:::steps {mode: hide}
- 记录 | 每隔一小时，记下时间与海拔。
- 排序 | 按照采样时间从早到晚排列。
- 定位 | 横轴表示时间，纵轴表示海拔。
- 连线 | 依次连接相邻的采样点。
:::

---

## 如果继续走两公里呢？ {label: 04 / 数据联动}

:::slider {title: 模拟已走距离, bind: distance, min: 0, max: 20, unit: km, value: 12}
:::grid {cols: 2}
:::metric {title: 已走距离, bind: distance, unit: km, tone: accent}
:::
:::progress {title: 全程 20 公里, bind: distance, factor: 5, type: bar}
:::
:::
:::

---

## 三行代码计算进度 {label: 05 / 代码聚焦}

:::grid {cols: 3}
:::code-focus {title: route.js, lines: 1|2|3, span: 2}
```javascript
const km = 12, total = 20
const ratio = km / total
console.log(ratio * 100 + '%')
```
:::

:::terminal {title: ~/trek, speed: 45, trigger: step}
$ node route.js
60%
:::
:::

---

## 用同一份数据回答不同问题 {label: 06 / 嵌套组件}

:::tabs
#### 进度
:::progress {title: 徒步路线完成度, value: 60, type: bar}
:::
#### 常见问题
:::accordion
#### 为什么是 60%？
已经走完 12 公里，全程是 20 公里。
#### 还剩多少公里？
还剩 **8 公里**。
:::
:::

---

## 你算对了吗？ {label: 07 / 互动问答}

:::quiz {answer: C}
全程 20 公里，走到第 15 公里时，进度是多少？
- A. 60%
- B. 70%
- C. 75%

> 15 ÷ 20 = 0.75，换算为百分比就是 75%。
:::

---

## 再往前一步 {label: 08 / 翻转揭晓}

:::reveal {question: "如果走完 20 公里，进度条应该停在哪？"}
**100%**

把进度限制在 0 到 100 之间，超出的里程单独记录。
:::
