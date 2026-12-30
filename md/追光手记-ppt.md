# {layout: cover, scene: plain}

:::hero {variant: cinema, image: summit, title: 追光手记, label: ALPINE JOURNAL  /  山野摄影课, byline: 从清晨的雪线到傍晚的山脊, action: 出发, page: 2, position: 37, shade: 79, anim: stagger-focus, duration: 880, stagger: 125}
用三张照片，讲完一天的山行。
:::

---

# {layout: stack, scene: plain, transition: dissolve}

:::grid {cols: 3, label: 01  /  分镜, title: 出发前先想好三张画面, gap: 16, radius: 22, anim: stagger-cascade, stagger: 135, duration: 720}
:::card {image: summit, treatment: print, label: "06:35  /  远景", title: 山顶先亮了, position: 26, height: 12}
让第一束光带出时间。
:::
:::card {image: lake, treatment: print, label: "11:20  /  中景", title: 走到水边, position: 52, height: 12}
把视线从山顶移到湖面。
:::
:::card {image: ridge, treatment: print, label: "17:10  /  远景", title: 回望来路, height: 12}
用山脊的轮廓收尾。
:::
:::

---

# {layout: stack, scene: plain, transition: glide}

:::grid {cols: 2, frame: sheet, gap: 15, title: 哪条路能在午前抵达冰湖？, label: 02  /  选线  ·  示例数据, anim: stagger-right, duration: 620, stagger: 165}
:::scatter {title: 路程与爬升, sync: hike, x: 路程 (km), y: 爬升 (m)}
- 湖畔线 | 12 | 560
- 杉林线 | 6 | 180
- 山脊线 | 18 | 960
- 河谷线 | 9 | 280
:::
:::table {title: 从营地出发, density: compact, sync: hike}
| 路线 | 终点 | 到达 |
| --- | --- | ---: |
| 杉林线 | 林场 | 09:15 |
| 山脊线 | 山口 | 14:10 |
| 湖畔线 | 冰湖 | 11:20 |
| 河谷线 | 冰湖 | 12:40 |
:::
:::

---

# {layout: stack, caption: 到冰湖去, scene: plain, transition: depth}

:::bento {cols: 4, gap: 12, radius: 22, anim: stagger-focus, duration: 720, stagger: 120}
:::card {image: lake, label: 03  /  行程, title: 到冰湖去, effect: tilt, position: 46}
从营地出发，穿过云杉林。
:::
:::chart {title: 累计里程, type: line, unit: km, advance: step}
- 营地 | 0
- 松林 | 3
- 木桥 | 5
- 石坡 | 9
- 冰湖 | 12
:::
:::metric {title: 爬升, value: 560, unit: m, tone: accent}
:::
:::progress {title: 全天行程, value: 60, type: ring}
:::
:::

---

# {layout: stack, scene: plain, transition: dissolve}

:::hotspot {image: summit, title: 04  /  读懂光线, alt: 暗蓝色天空下的雪峰, anim: lens, duration: 720}
- 59,23 | 第一束光 | 峰顶的暖色最先抓住视线，留一点天空，山尖才有呼吸的空间。
- 29,44 | 岩壁的纹理 | 顺着斜坡往下看，明暗交界处能看清岩石的褶皱。
- 64,71 | 阴影的冷色 | 雪地还留着蓝色。保留这片冷色，峰顶的暖光会更醒目。
:::

---

# 黑白和彩色，哪张先抓住你的视线？ {layout: stack, label: 05 / 影调, scene: plain, transition: dissolve}

:::image-compare {after: lake, left: 黑白, right: 原色, position: 46, anim: aperture, duration: 760}
左右拖动分界线，看看前景的秋草怎样改变视线的落点。
:::

---

# {layout: stack, scene: plain, transition: glide}

:::story {title: 06  /  选片顺序, side: right, anim: glide, duration: 720}
- summit | 从一个亮点开始 | 画面里最亮的地方只有一小块。先给观众几秒钟，让目光落在山尖。
- lake | 让画面舒展开 | 第二张放进开阔的水面，山峰退到远处。观众也跟着走进了山谷。
- ridge | 把视线送向远方 | 山脊把目光带到画面外。用它结束这一天，给下一次出发留一点想象。
:::

---

# {layout: stack, caption: 相册用量, scene: plain, transition: depth}

:::slider {title: 保留几张原片？, bind: photos, min: 0, max: 500, step: 10, value: 320, unit: 张, anim: fade}
:::grid {cols: 3, radius: 20, gap: 14, anim: stagger-center, delay: 120, stagger: 130}
:::metric {title: 占用空间, bind: photos, unit: MB, factor: 8, tone: accent}
按每张 8 MB 估算
:::
:::progress {title: 4 GB 相册使用率, bind: photos, factor: 0.2, type: ring}
:::
:::metric {title: 预览图, bind: photos, unit: MB, factor: 0.5}
每张另存 0.5 MB
:::
:::
:::

---

# {layout: stack, scene: plain, transition: glide}

:::grid {cols: 2, gap: 16, label: 07  /  做一份相册, title: 用三行代码算出照片总大小, anim: none}
:::code-focus {title: album.js, lang: javascript, lines: 1|2|3, notes: 记录照片张数|每张照片按 8 MB 计算|在终端输出总大小, anim: sweep-up, duration: 580}
```javascript
const photos = 320
const size = photos * 8
console.log(size, 'MB')
```
:::
:::terminal {title: ~/album, speed: 40, trigger: step, anim: glide, duration: 520}
$ node album.js
2560 MB
:::
:::

---

# {layout: stack, scene: plain, transition: glide}

:::tabs {title: 整理三张入选作品, advance: step, anim: scale}
#### 制作进度
:::kanban {title: 选片工作台, anim: stagger-cascade, stagger: 105}
#### 待选片
- 山脊 · 回望来路
#### 调色中
- 冰湖 · 走到水边
#### 已完成
- 雪峰 · 山顶先亮了
:::
#### 图注配对
:::matching {title: 为照片配一句图注}
- 晨光照上雪峰 | 山顶先亮了
- 秋草映着湖水 | 走到水边
- 身后的山脊 | 回望来路
:::
:::

---

# {layout: stack, scene: plain, transition: dissolve}

:::grid {cols: 2, gap: 18, label: 08  /  现场选片, title: 哪张最适合当封面？, anim: stagger-focus, duration: 620, stagger: 150}
:::gallery {title: 作品预览}
- ![雪峰](summit) | 山顶先亮了
- ![冰湖](lake) | 走到水边
- ![山脊](ridge) | 回望来路
:::
:::poll {title: 封面投票}
- 雪峰 | 0
- 冰湖 | 0
- 山脊 | 0
:::
:::

---

# {layout: cover, scene: plain, transition: dissolve}

:::hero {variant: cinema, title: "下一次，山里见", image: ridge, label: ALPINE JOURNAL  /  END, byline: 追光手记  ·  山野摄影课, position: 44, shade: 78, action: 重看一遍, page: 1, anim: stagger-up, duration: 820, stagger: 130}
回看今天的三张照片，你会把哪一张放在最前面？
:::
