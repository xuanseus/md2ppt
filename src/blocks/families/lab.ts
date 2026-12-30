import { type Definition } from '../../engine/model'
import { text, range, select } from '../../engine/registry'

const group = '交互实验'
const title = text('标题')

export default [
  {
    name: 'calculator', title: '四则计算器', group, body: 'raw',
    description: '按输入顺序即时运算，支持小数、正负切换、百分数和清零。',
    fields: { title, value:range('初始值',0,-999999,999999,'',.01) },
    example: `:::calculator {title: 试算一下, value: 0}
:::`,
  },
  {
    name: 'counter', title: '联动计数器', group, body: 'container',
    description: '用加减键控制数量，可以绑定同页的数字指标与进度条。',
    fields: { title, value:range('初始值',6,-10000,10000), min:range('下限',0,-10000,10000), max:range('上限',24,-10000,10000), step:range('步长',1,1,1000), unit:text('单位'), bind:text('绑定变量') },
    example: `:::counter {title: 报名人数, value: 6, unit: 人, max: 20, bind: people}
:::progress {title: 座位使用率, type: bar, bind: people, factor: 5}
:::
:::`,
  },
  {
    name: 'function-plot', title: '函数图像', group, body: 'raw',
    description: '调节系数、平移和横坐标，观察二次函数或正弦函数的图像与取值。',
    fields: { title, type:select('函数类型','quadratic',{quadratic:'二次函数',sine:'正弦函数'}), a:range('系数 a',1,-3,3,'',.1), b:range('平移 b',-1,-3,3,'',.1), x:range('取值 x',1.5,-4,4,'',.1) },
    example: `:::function-plot {title: 抛物线怎样移动？, type: quadratic, a: 1, b: -1, x: 1.5}
:::`,
  },
  {
    name: 'fraction', title: '分数模型', group, body: 'raw',
    description: '点圆盘或拖动滑块切分面积，观察百分比和约分结果。',
    fields: { title, numerator:range('分子',3,0,16), denominator:range('分母',8,2,16) },
    example: `:::fraction {title: 涂色部分占多少？, numerator: 3, denominator: 8}
:::`,
  },
  {
    name: 'binary', title: '二进制转换', group, body: 'raw',
    description: '逐位翻转一个字节，同时演示十进制求和与十六进制表示。',
    fields: { title, value:range('字节值',42,0,255) },
    example: `:::binary {title: 一个字节的八个位, value: 42}
:::`,
  },
  {
    name: 'logic', title: '逻辑门', group, body: 'raw',
    description: '切换逻辑门，点击输入节点或真值表的任意一行，观察电路输出。',
    fields: { title, gate:select('逻辑门','AND',{AND:'与门',OR:'或门',XOR:'异或门',NAND:'与非门'}) },
    example: `:::logic {title: 逻辑运算, gate: XOR}
:::`,
  },
  {
    name: 'place-value', title: '十进制数位', group, body: 'raw',
    description: '分别改变千、百、十、个位，观察计数珠和展开算式。',
    fields: { title, value:range('初始数',2026,0,9999) },
    example: `:::place-value {title: 拆开四位数, value: 3426}
:::`,
  },
  {
    name: 'probability', title: '掷骰实验', group, body: 'raw',
    description: '单次或批量掷骰，观察每个点数的出现次数与频率。',
    fields: { title, batch:range('批量次数',100,2,10000) },
    example: `:::probability {title: 掷多少次会接近均匀？, batch: 100}
:::`,
  },
] satisfies Definition[]
