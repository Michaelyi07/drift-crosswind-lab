# 本地运行与复测

1. 准备 Node.js 22 和 Chromium。静态源码直接运行，构建步骤为零。无需 npm、账户、网络或数据库。在本目录执行 `node serve.mjs`，用 Chromium 打开终端显示的回环地址，退出按 Ctrl+C。端口由系统分配。若打不开，确认命令仍在运行，重新复制本次完整地址。
2. 根目录的 preview.html 可直接双击。以 index.html、style.css、求解器和 ui.js 为修改入口，预览是这四份文件的内联快照。
3. 在题包根目录运行 `node verify.cjs`，再运行 `node verify.cjs --wrong`，后者应只在指定定量项退出 1。两次均调用参考求解器，并核对 Chromium 留下的实测数据。负例仅改变本次断言，不改源文件。
4. 若已有 Python、Playwright 和本地 Chromium，可另在根目录执行 `python -B browser.py`，必要时将浏览器可执行文件路径作为首个参数。脚本用空白上下文，只放行本机服务，加载完毕进入离线模式，在新的 run 目录记录截屏及独立计算。手动验证按 rubric 即可，运行作品不需要 Python。