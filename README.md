# 风迹 · 侧风落区实验 ｜ 1.0

单题目录 Drift。可双击 preview.html。标准复现请进入 reference，使用 Node.js 22 执行 node serve.mjs，Chromium 访问打印地址，无安装步骤。只发题时给出 brief 和 inputs 两个目录。

## 客户五条验收对照

1. **四部分**　brief/task.md 提供实验课情境与 R1–R5。inputs/cases.csv、field.md 提供初值和物理约定。reference 包含完整成品与 BUILD.md。rubric/check.md 给出逐项是非判据。
2. **启动与操作**　选无风标定，单步、运行、暂停、回看、复位，再到落地。输入越界时保留上次结果，修正后应用。R1–R2 对照 reference/flight.js，R3–R4 对照 ui.js 和 evidence/start.png、invalid.png。断外网实测见 evidence/trace.log，外部请求和控制台错误均为零。
3. **判据与结果**　R5 详见下表、evidence/observed.json 及 base.png、pair.png、layers.png。根目录执行 node verify.cjs 应退出 0，加 --wrong 仅 Q1 失败并退出 1，见 evidence/positive.log、negative.log。
4. **来源及授权**　sources.md 逐项列出制作、工具许可和自制内容的训练、评测、改写权限。
5. **选题独立性**　抛体运动·Visual Coding 物理与工程仿真·困难。时间分段风场和空间斜面求交决定两组轨迹及落区误差，见 sources.md 设计稿。

## 初末态与误差

原点发射，v = 20 m/s，仰角 30°，g = 10 m/s²。初速度 (10√3, 0, 10) m/s。对于坡度比 s，同坡真空航时 T = 2(vz − s vx)/g，射程 vx T。固定步 RK4 以步初选风，离地量 H = z − sx 从正变非正时，末步比例 H前/(H前−H后)。初始 H=0 不触发。

|工况|预期与阈值|实测|
|---|---|---|
|无风标定|2 s，绝对误差 <0.01 s，射程 34.641016 m|2.000000000000001 s，误差 8.88×10⁻¹⁶ s，34.641016 m|
|反向侧风|k=0.014 m⁻¹，±5 m/s，两横移异号，和的绝对值 <0.0001 m|1.84549446 s，射程 25.995748 m，横移 ±1.723146 m|
|分段坡地|5.5% 上坡，两个落点离地量绝对值 <10⁻⁸ m|A 航时 1.676574 s，B 航时 1.680352 s，均贴地|

observed.json 每组按 A、B 排列，列序是 t、x、y、z、vx、vy、vz，单位为 s、m、m/s。browser.py 独立用 1/4800 s 中点法核对各分量，差值均小于 0.0001。负例把 2 s 换成 2.1 s。截图及日志位于 evidence，测试方法见 reference/BUILD.md。