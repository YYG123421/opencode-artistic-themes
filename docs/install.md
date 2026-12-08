# Windows 安装、更新与卸载 · Installation guide

适用已验收的 OpenCode Desktop 2.4.5、Windows 11 x64。准备好一个普通 Windows 用户账户和已安装的 OpenCode Desktop。安装包内包含可直接加载的插件，安装过程离线执行。

## 1. 下载

打开仓库的 **Releases**，展开目标版本的 **Assets**。按喜欢的画面选一个或两个附件。

| 你想看到的主题 | 下载文件 |
|---|---|
| 夜樱和飘落的花瓣 | `Sakura-Night-1.1.0-Windows.zip` |
| 黑曜宫殿、丝绒旗帜和金色纹章 | `Obsidian-Court-1.0.0-Windows.zip` |

有条件时，可在 PowerShell 里对下载文件运行 `Get-FileHash -Algorithm SHA256 -LiteralPath .\Sakura-Night-1.1.0-Windows.zip`，把结果与同一 Release 附带的校验文件比较。王庭替换为相应的文件名。

## 2. 安装

1. 在资源管理器中右键 ZIP，选择 **全部解压**。给两款主题各留一个单独的解压目录。
2. 进入解压目录，双击 **Install.cmd**，查看结果。装第二款时重复这个步骤。
3. 回到 OpenCode Desktop，在菜单中选择 **视图 → 重新加载**。先保存正在输入的草稿。打开 **设置 → 外观 → 主题**，搜索并选中 **Sakura Night** 或 **Obsidian Court**。安装完成后，日常切换和取消预览在当前窗口即时生效。

如果刚打开列表时还没出现，两三秒后重新打开选择器。完整重载窗口可以让应用重新发现插件。不要在压缩包的预览窗口里直接运行安装器。

## 3. 更新、卸载和同名冲突

**更新**：从新 Release 下载同一主题的新包，在新的空目录解压后双击 **Install.cmd**，再重新加载 OpenCode 窗口。

**卸载单款**：在 OpenCode 先选另一款主题。打开对应主题的安装包解压目录，双击 **Uninstall.cmd**；完成后重新加载窗口。保留解压目录，日后就能直接使用卸载入口。

**遇到同名文件或本地修改**：安装器会检查目标目录及它管理的文件；遇到不属于本安装器的同名目录或用户修改时会停下。先备份自己的改动，确认旧主题的来源与位置，再用当初的安装方式处理。通过 `file://` 手动登记过同一插件包的开发用户，先沿用原安装，迁移时单独备份并处理旧登记。本发布的安装器不会代为改写旧登记。

**安装落点**：默认位于当前用户的 `~/.config/opencode/plugins/`。若设置了 `XDG_CONFIG_HOME`，则位于该目录下的 `opencode/plugins/`。夜樱子目录为 `sakura-night-studio`，王庭为 `obsidian-court-studio`。采用自定义配置根目录的用户可通过 PowerShell 入口指定 `-ConfigDirectory`。插件目录由 OpenCode 原生发现，现有 `opencode.json`、`opencode.jsonc` 及其中的插件条目留在原处。[官方插件发现机制](https://opencode.ai/docs/plugins/#discover)

## English quick start

1. From this repository’s **Releases → Assets**, download the Windows ZIP for Sakura Night, Obsidian Court, or both. Extract each ZIP into its own folder using **Extract All**.
2. Double-click **Install.cmd** inside each extracted folder. Do this as your normal Windows user.
3. Save any in-progress draft and reload the OpenCode window from the View menu. Under **Settings → Appearance → Theme**, search for the theme by name. After discovery, switching and previewing work in the open window.
4. To update, run **Install.cmd** from the newer release. To remove one theme, select another theme first and run **Uninstall.cmd** from that theme’s extracted package.
5. If the installer reports an existing unowned folder or modified files, preserve those files and resolve the previous installation before retrying. Both plugins normally live under the current user’s OpenCode configuration root, inside separate folders under `plugins/`. A custom configuration root can be supplied to the PowerShell entry point with `-ConfigDirectory`.

[返回主题与截图](../README.md) · [English README](../README.en.md) · [FAQ](faq.md)
