# Cocos Outpost Conquest · 据点争夺

用 Cocos Creator 3.8.5 和 TypeScript 制作的单机据点争夺游戏。

用编辑器打开仓库根目录，双击 assets/Main.scene，点击预览。选择蓝色云关，再选松渡，调整兵力后派遣。占领松渡后可从那里进攻赤峰。全部据点变蓝即获胜。

使用 Node.js 24 在仓库根目录运行 `node test.mjs` 执行逻辑测试。详见[玩法与代码导读](Guide.md)。

游戏逻辑、界面和测试使用 AI 辅助开发。

## Windows 启动

安装 Node.js 24，在 Cocos Creator 中构建 Web Desktop 到默认目录，双击项目根目录的「启动游戏.cmd」。保留命令窗口，关闭窗口即可停止服务。启动器会调整构建页以适应窗口，仅在本机随机端口提供游戏资源。直接双击 index.html 会触发浏览器本地文件限制。
