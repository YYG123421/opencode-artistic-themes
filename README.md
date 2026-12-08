# OpenCode Artistic Themes

![YYG Design Studio · OpenCode Artistic Themes](docs/images/studio-banner.svg)

**简体中文** · [English](README.en.md)　｜　[前往 GitHub Releases](https://github.com/YYG123421/opencode-artistic-themes/releases) · [安装指南](docs/install.md)

**YYG Design Studio** 为 OpenCode Desktop 绘制了两处夜景。夜樱把花枝放进欢迎页的留白，黑曜王庭把同一片空间延伸为一座议事厅。进入聊天、代码或终端视图，主题把画面还给工作。两款可独立安装，也可共存，通过原生主题选择器即时预览和切换。

## 夜樱 · Sakura Night V1.1

![夜樱欢迎页实拍，右上主枝与左下花枝围合中央留白](docs/images/sakura-night-welcome.png)

把樱树画在夜里，最难的是让花瓣清楚可见，同时让屏幕保持暗适应。深紫底色压住远枝，低饱和的粉色落在花瓣边缘。右上方的花簇最密，左下方只伸进一截细枝，两者之间留给原生界面。

![夜樱实拍局部，深色枝干上的花簇、半开花和花苞](docs/images/sakura-night-blossoms.png)

*樱枝局部。* 花瓣沿边缘错落飘落，工作会话收起大幅枝条。喜欢静态画面时，可以启用减少动态效果。

**[夜樱安装包发布入口](https://github.com/YYG123421/opencode-artistic-themes/releases)** · `Sakura-Night-1.1.0-Windows.zip` · [浏览夜樱源码与画稿](themes/sakura-night/)

## 黑曜王庭 · Obsidian Court V1.0

![黑曜王庭欢迎页实拍，两侧立柱与丝绒旗帜沿中轴展开](docs/images/obsidian-court-welcome.png)

从近处的石柱越过一重重尖拱，视线最终落在后殿的玫瑰窗。暗金纹章与深紫旗帜定下中轴，地面的金属镶线把透视延伸到画面下缘。宫殿由可编辑的本地矢量图层构成。

![黑曜王庭实拍局部，石材地面上的古金镶线及圆形纹样](docs/images/obsidian-court-inlay.png)

*地面镶嵌局部。* 欢迎页里有缓慢浮动的金尘，进入工作会话后，顶栏空隙仅留一枚小纹章。

**[王庭安装包发布入口](https://github.com/YYG123421/opencode-artistic-themes/releases)** · `Obsidian-Court-1.0.0-Windows.zip` · [浏览王庭源码与画稿](themes/obsidian-court/)

以上四图均来自 OpenCode Desktop 实际运行画面，展示图已处理私人字段，局部图保留原始细节。

## 下载与安装

合集首版 **v1.0.0** 目前保存在私有仓库的 Release 草稿中。两个 Windows 安装包及校验文件 `SHA256SUMS.txt` 位于该草稿的 **Assets** 下。

1. **选一款主题。** 打开 [GitHub Releases](https://github.com/YYG123421/opencode-artistic-themes/releases)，在 **Assets** 中找到上方对应的 ZIP。想安装两款就分别下载。
2. **解压并双击安装。** 在 Windows 资源管理器中右键 ZIP，选择 **全部解压**，再双击解压目录里的 **Install.cmd**。两款各用一个目录，保留目录即可在日后双击 **Uninstall.cmd** 卸载。
3. **在 OpenCode 中启用。** 保存正在输入的草稿，选择 **视图 → 重新加载**，然后打开 **设置 → 外观 → 主题**，搜索 **Sakura Night** 或 **Obsidian Court**。此后可直接在这里预览、取消或切换。

安装包自带已构建插件，普通 Windows 账户即可离线安装。已验证环境为 **Windows 11 x64 和 OpenCode Desktop 2.4.5**。[安装、更新与卸载](docs/install.md) · [常见问题](docs/faq.md) · [验收记录](docs/validation.md) · [更新记录](CHANGELOG.md)

## 创作与许可

**YYG Design Studio · YYG** 负责美术构思、设计指导和最终验收，代码开发与矢量绘制使用了 AI 辅助。

| 你想使用的内容 | 适用许可 |
|---|---|
| 项目原创代码、构建与安装脚本 | MIT License。分发时保留版权和许可声明。[MIT 全文](LICENSE) |
| 夜樱与王庭的原创画稿，以及横幅、截图中 YYG 有权授权的原创美术部分 | CC BY 4.0，署名 **YYG**。分享时注明作品来源，附许可链接，并说明所做改动。[美术范围与署名示例](ARTWORK-LICENSE.md) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| OpenCode 上游代码及配色材料、原生界面、第三方素材、品牌标识 | 上游与第三方材料分别遵循各自许可。OpenCode、YYG Design Studio 等名称与标识的商标权由各自权利人保留。[第三方与品牌声明](THIRD-PARTY-NOTICES.md) |
