# Release validation · 首发验收

**环境**　Windows 11 Pro x64（build 26300），OpenCode Desktop 2.4.5.0，Windows PowerShell 5.1。验证针对这两款 Windows ZIP。应用语言或窗口缩放的差异会影响布局；macOS、Linux、其他桌面版本和 Windows ARM64 均未验证。

## 交付物

| Windows ZIP | GUI package | 已验收入口 SHA-256 |
|---|---|---|
| Sakura Night 1.1.0 | `sakura-night-studio` | `9555a65a85db10084960372281b2e8c608a47d421b1fe689d4ef0ddfe3e2ff87` |
| Obsidian Court 1.0.0 | `obsidian-court-studio` | `28ca60d4429dc76b5a46857b0cb82e06e44a9b8a84bef68afbc9c93ecf345834` |

每款主题单独使用 Node.js 运行 `node build.mjs`，生成的入口与已在正式桌面验收的版本逐字节一致。两个 ZIP 自带运行入口、安装与卸载程序、中英说明和许可文件。ZIP 本身的哈希见同批次 `SHA256SUMS.txt`，与上表的运行入口哈希分别校验。

## 本轮如何验证

| 检查 | 结果 |
|---|---|
| 安装器 | 在临时用户配置根上运行 Windows PowerShell 5.1。42 项通过，覆盖首次安装、两包共存、重复安装、模拟新版本更新、双进程并发更新、单独卸载、重复卸载、目录冲突、手工改动及额外文件保护。含空格及特殊符号的目标路径纳入检查。另从解压目录实际执行了两包的四个 CMD 安装及卸载入口，逐项检查了落地和移除效果。 |
| 现有配置 | 注入独立的示例 JSONC 和无关插件作为对照。安装、更新、卸载后逐字节相同。配置文件不存在时也能通过插件目录发现，无需添加 GUI 注册条目。 |
| 宿主发现 | 将最终 ZIP 安装至另一份全新临时用户根。使用随 2.4.5 安装的官方本地服务，实际调用 `GET /api/plugin` 观察到两包均为 active 且有 GUI；从 `GET /api/plugin/gui` 获取的 JS 与安装文件逐字节相同。 |
| 原生主题机制 | 将上述服务实际返回的字节与 2.4.5 的原生主题状态机装入隔离的 Edge 渲染器。64 项通过，含 33 次交替切换、预览与取消、资源清理、减少动效及控件点击。用示例组件检验渲染行为。 |
| 真实桌面 | 本仓库图片取自这两个相同入口在正式 OpenCode Desktop 窗口的既有实拍；此前正式桌面还完成了 30 次切换及预览取消。本轮发布验收单独进行了全新安装与发现测试。 |
| 功能边界 | 安装器只管理各插件目录；验证期间没有向模型发送请求，没有用真实账户重新登录，也没有改动系统代理。因此这里的结果证明安装不改写这些配置，不构成对在线提供商或联网代理的端到端测试。 |

## 权利与隐私复核

公开主题含 17 份 SVG 源文件。解码两份实际插件中的 13 份不同运行图稿后，均找到相同字节的公开 SVG 源文件。检查了 SVG 引用、活动内容、硬编码路径、常见凭据格式及截图元数据，另逐张查看公开图片的像素。原工程的概念参考图库、早期建筑位图、测试聊天、运行日志和个人备份没有进入发布工程。颜色兼容所用的上游材料见[第三方声明](../THIRD-PARTY-NOTICES.md)。

## 维护者复跑

在仓库根目录使用 Windows PowerShell 5.1 执行：

```powershell
node themes/sakura-night/build.mjs
node themes/obsidian-court/build.mjs
powershell -NoProfile -ExecutionPolicy Bypass -File tools/Build-Release.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File tests/install/Test-Install.ps1
py -3 tools/audit-release.py
```

`-ExecutionPolicy Bypass` 仅作用于该次启动的脚本进程。安装用户直接使用 ZIP 内的双击入口。审查程序需要 Git 与 Python 3.10 或更新版本，并逐项打开两个 ZIP、解码 SVG 和核对校验文件。完整 GUI 服务与原生预览的隔离环境依赖已安装的 2.4.5，用到的宿主代码和临时记录未随仓库分发。

**English summary.** Both release ZIPs were installed into a fresh configuration root and discovered by the actual 2.4.5 bundled service. The returned GUI bundles matched the installed bytes. All 42 installer checks and all 64 isolated renderer checks passed, including 33 theme transitions. Screenshots are from prior native desktop captures of the same byte-identical plugins. No live provider login, proxy routing or paid model request was exercised.
