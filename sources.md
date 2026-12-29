## 来源与权利

|范围|来源与制作方式|使用条件|
|---|---|---|
|brief、inputs、rubric、说明|按真实项目流程独立设计与制作。角色用于任务设计，数值由本题设定，均为合成教学数据|下列自制授权|
|reference、复核脚本、预览|使用 OpenAI Codex 编写 HTML、CSS、JavaScript 和测试程序，Canvas 与界面图形由代码绘制。预览内联同版源码|下列自制授权|
|evidence|本地运行、读取页面数值及截图，独立程序另算。审查为独立上下文工具复核，无外聘人员背书|下列自制授权|

在交付方享有权利的范围内，允许客户复制、使用自制题面、数据、图形、文档、代码、成品及证据，用于 AI 模型训练、评测、改写加工、内部分析及改编造题。无真实委托或生产记录，无个人数据，无外部模型、图片、字体文件、素材库或第三方源码打包。系统字体仅在宿主机调用。网络资源无需下载。

|外部环境（均未随包分发）|实测版本|来源与许可入口|
|---|---|---|
|Node.js，内置 http、fs 等|22.23.1|[Node.js](https://nodejs.org/) · [MIT 及组件许可](https://github.com/nodejs/node/blob/main/LICENSE)|
|Chromium Headless Shell|161.0.8219.4|[Chromium](https://www.chromium.org/) · [BSD 式许可及组件条款](https://chromium.googlesource.com/chromium/src/+/main/LICENSE)|
|Python，仅自动化复核|3.13.3|[PSF License](https://docs.python.org/3/license.html)|
|Playwright Python，仅自动化复核|1.59.0|[Apache 2.0](https://github.com/microsoft/playwright-python/blob/main/LICENSE)|

以上软件按各自条款使用，自制授权不延伸到外部工具。

## 选题差异与设计稿

与只画单一抛物线的演示不同，时段切换由时钟触发，终止事件由坡面触发。两者相互独立。等强反向风会让侧视曲线重合，因而设计为左侧共用输入和双风列，右侧并排侧视、下方共享俯视与落点差。用分段坡地检查非整步落地是否仍贴合斜面。三维状态、场表和事件判据按本题独立编制。