# OpenCode Artistic Themes

[简体中文](README.md) · [English](README.en.md) · [安装与卸载](docs/install.md)

给 OpenCode Desktop 做的两套独立动态主题。**夜樱**让花枝只伸进页面留白，**黑曜王庭**把新会话页变成一座哥特式议事厅。进入工作会话后，大幅装饰收起，代码、终端和 Diff 仍使用原生视图。

## 夜樱 · Sakura Night V1.1

![夜樱在 OpenCode Desktop 的欢迎页](docs/images/sakura-night-welcome.png)

深紫夜色、右上方盛开的樱枝、与它对角呼应的一枝晚樱。缓慢飘落的花瓣停留在页面边缘。喜欢安静时，可以在外观设置中减弱动态效果。[查看樱枝原尺寸细节](docs/images/sakura-night-blossoms.png)

## 黑曜王庭 · Obsidian Court V1.0

![黑曜王庭在 OpenCode Desktop 的欢迎页](docs/images/obsidian-court-welcome.png)

从前景的雕叶柱头，一直望到后殿的玫瑰窗。石穹、柱廊、彩玻璃和大理石地面均由可编辑的矢量图层构成；工作页仅在顶栏空隙保留一枚小纹章。[查看地面镶嵌细节](docs/images/obsidian-court-inlay.png)

以上为 Windows 实机截图。欢迎页截取自原生客户端，项目与模型字段经过不透明遮盖。局部图为同一主题的原尺寸裁切。

## 下载和使用

1. 在本仓库的 **Releases → Assets** 下载想用的 Windows ZIP。两款可以单独安装，也可以同时安装。
2. 在资源管理器中选择「全部解压」，双击解压后的 **Install.cmd**。普通用户账户即可安装。
3. 在 OpenCode 中重新加载窗口，然后打开 **设置 → 外观 → 主题**，搜索 **Sakura Night** 或 **Obsidian Court**。两款安装完成后，日常切换即时生效。

安装包自带插件，不需要 Git、Node.js 或 npm。更新和卸载见[安装指南](docs/install.md)。已验证环境为 **Windows 11 x64、OpenCode Desktop 2.4.5**。macOS、Linux 和其他客户端版本尚未验收。[测试范围](docs/validation.md)

## 源码与许可

[夜樱源码](themes/sakura-night/) · [王庭源码](themes/obsidian-court/) · [更新记录](CHANGELOG.md) · [常见问题](docs/faq.md)

**YYG** 负责美术构思、设计指导与最终验收，使用 AI 辅助代码开发及矢量绘制。原创代码采用 MIT；原创画稿的公开许可方案为 CC BY 4.0，署名 YYG。OpenCode 的名称、界面与上游基准配色按各自权利归属处理。[代码许可](LICENSE) · [美术许可范围](ARTWORK-LICENSE.md) · [第三方声明](THIRD-PARTY-NOTICES.md)
