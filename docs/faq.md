# 常见问题 · FAQ

**要选哪个下载项？** 选带主题名和 `Windows.zip` 的文件。GitHub 自动生成的 “Source code” 压缩包用于开发。每个安装包只包含一款主题，装两款就能随时切换。

**Which version do I need?** The verified host is OpenCode Desktop 2.4.5 on Windows 11 x64. Choose a theme’s Windows ZIP from Releases. Download both to install both entries.

**装好后怎么选？** 打开 OpenCode 的菜单，重新加载窗口，然后在「设置 → 外观 → 主题」里按英文名搜索。内置的 Sakura 和本项目的 Sakura Night 是两个条目。临时预览后可按 Esc 取消。

**Can I turn off motion?** Yes. Use the reduced-motion option under Appearance. Large scenery is reserved for the welcome screen. Settings, editors and terminals keep their native controls.

**会使用模型额度吗？** 两套主题只在本地窗口绘制。切换和预览都无需发起对话或生成图像。安装使用已构建文件。

**How do I build from source?** Open the chosen directory under `themes/` and run `node build.mjs` using a current Node.js with ES modules. This produces the bundled CSS and `gui-experimental.cjs`. No package download is needed. The distributed theme JSON holds the color data used by the verified release.

**安装器提示拒绝覆盖怎么办？** 保留现场文件。先查是否已经有同名的手工安装或经修改的主题目录。此版本的安装与卸载只管理它能够识别的文件。详细步骤见[安装指南](install.md)。

**Will it work in a newer desktop release?** The GUI plugin API and native layout slots may change. Verification covers 2.4.5. If artwork is misplaced on another version, switch to a built-in theme and report the desktop version and window size. For reports, use a screenshot with private project, account and conversation details removed.

**夜樱画稿在其他 SVG 查看器中有细微差异？** 三份樱枝图保留 V1.1 原稿里同名的叶片形状与渐变标识。桌面版的效果见实拍；独立查看器对个别叶片的解析可能有差异。The distributed build retains the artwork tested in OpenCode 2.4.5.
