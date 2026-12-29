# VJ Paste · 题号速填

安装 Tampermonkey 后，点击 [安装或更新脚本](https://raw.githubusercontent.com/SkyWaveSun/VJ-Paste/main/VJ-Paste.user.js)，确认安装并刷新 VJudge。

复制题号或题目链接，在输入框中定位光标，点击 **VJ 速填** 或按 Alt+V。若浏览器限制剪贴板读取，在浮窗中手动粘贴。多个题号可单选或全部插入。

| 输入 | 插入结果 |
| --- | --- |
| arc074a 或 arc074_a | `[problem:AtCoder-arc074_a]` |
| CF1344D | `[problem:CodeForces-1344D]` |
| P1001 | `[problem:洛谷-P1001]` |

## 1.2.0

- 拖动左侧手柄、速填按钮或弹窗标题即可移动。刷新后保留位置，可从 Tampermonkey 菜单重置。
- 点击 **历史** 查看最近 50 个不同题号。先定位光标，再点历史中的题号即可复用。清空需确认。
- 位置和成功插入或通过脚本复制的题号保存在 Tampermonkey 中，同一脚本下不同 VJudge 账号共享记录。脚本不保存剪贴板原文，不上传历史。
- 仅在 VJudge 页面运行。离线规则不检查题目是否收录，建议优先复制原题链接。

## 许可证

本项目采用 [GNU GPL v3.0](LICENSE)（`GPL-3.0-only`）。
