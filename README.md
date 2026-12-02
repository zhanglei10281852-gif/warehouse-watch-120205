# 回收库跨架温警处置

固定热表、周转架与巡查机在局部掉线的合成库区交换温度和占用消息。

## 现场资料

- inputs/site.json 是设备能力、场地图和现场登记资料，字段按所在设备的单位读。
- inputs/telemetry.json 是设备观测来件。receivedAt 是网关收件时间，device 标识发送端，type 标识消息，payload 内的 at、readingAt、observedAt、sampleAt 或区间起止是设备观测时间。时间以场景起点起算的秒表示，各资料使用同一时间轴。原样保留补报与重送。

series 每项为采样秒和摄氏度，缺测超过传感器的 maxGapS 时无法证明连续。maximum 给出窗口内最高温。固定表只在有效覆盖的柜门状态下代表所列柜位，移动读数按当时安装的 binding 解释。alertC、urgentC 分别为持续温升阈值与单次紧急阈值。两类响应时间从可确认告警时开始计。不能确认到单箱的警情按 unattributedResponseS 办理。
库道占用由 aisle-enter、aisle-exit 见证，同一巡查员需要按起点与工作区的实际行走时间计。解除复查要求箱级连续 returnCheckS 观察，最高不得超过 returnCMax，同时要确认实际箱位。

## 本地检查

使用 Node.js 22。读取工具会显示资料段、设备和来件数，可传入另一份包含两种 JSON 的目录。

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
node inspect-inputs.mjs
npm test
```

现有测试检查载荷读取、备用目录及坏记录提示。设备动作由本地合成数据和仿真定义。
