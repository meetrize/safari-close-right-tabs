# 关闭右侧标签 (Close Right Tabs)

一个 Safari 浏览器扩展，一键关闭当前标签页右侧的所有标签页。支持工具栏按钮与快捷键操作。

## ✨ 功能特性

- 🚀 **一键清理**：关闭当前活动标签页右侧的所有标签
- ⌨️ **快捷键支持**：默认快捷键 `⌘⇧Y` (macOS)，可自定义
- 🖱️ **工具栏按钮**：点击工具栏图标即可快速操作
- ⚙️ **设置页面**：友好的快捷键配置界面
- 🎨 **自适应主题**：自动适配浅色/深色模式
- 🍎 **Safari 优化**：针对 Safari 扩展特性进行专门优化

## 📦 安装方式

### 从 Xcode 构建安装

1. 克隆本仓库：
   ```bash
   git clone <repository-url>
   cd CloseRightTabs
   ```

2. 使用 Xcode 打开项目：
   ```bash
   open CloseRightTabs/CloseRightTabs.xcodeproj
   ```

3. 在 Xcode 中选择目标并运行（`⌘R`），Safari 将自动启动

4. 在 Safari 中启用扩展：
   - 打开 **Safari → 设置 → 扩展**
   - 勾选「关闭右侧标签」

### 手动安装

1. 在 Safari 中打开 **Safari → 设置 → 扩展**
2. 点击「+」添加扩展
3. 选择构建好的扩展文件

## 🎮 使用方法

### 方式一：工具栏按钮

1. 点击 Safari 工具栏中的扩展图标
2. 当前标签右侧的所有标签将被关闭

### 方式二：快捷键

- **默认快捷键**：`⌘⇧Y` (Command + Shift + Y)
- 按下快捷键即可关闭右侧标签

### 自定义快捷键

1. 点击扩展图标，选择「选项」或「设置」
2. 在设置页面中修改快捷键
3. 或者在 **Safari → 设置 → 扩展** 中直接绑定

> **注意**：Safari 不提供 `chrome.commands.update` API，无法在网页中直接保存快捷键修改。请在 Safari 设置中进行修改。

## 🛠️ 技术栈

- **Manifest V3**：使用最新的 WebExtensions API
- **Service Worker**：后台脚本使用 Service Worker 架构
- **原生 Safari 扩展**：基于 Safari Web Extension 技术

## 📁 项目结构

```
CloseRightTabsExtension/
├── manifest.json          # 扩展配置文件
├── background.js          # 后台服务脚本
├── options.html           # 设置页面
├── options.js             # 设置页面逻辑
└── icons/                 # 扩展图标

CloseRightTabs/            # Safari 原生应用部分
├── AppDelegate.swift
├── ViewController.swift
└── ...
```

## ⚙️ 开发

### 环境要求

- macOS 11.0 或更高版本
- Safari 14.0 或更高版本
- Xcode 13.0 或更高版本

### 本地开发

1. 克隆仓库
2. 在 Xcode 中打开项目
3. 修改 `CloseRightTabsExtension/` 目录下的文件（Web 扩展部分）
4. 按 `⌘R` 运行并测试

### 修改扩展代码

Web 扩展部分（`CloseRightTabsExtension/`）可以独立编辑：

- `manifest.json`：扩展配置和权限
- `background.js`：核心逻辑
- `options.html/js`：设置页面

修改后在 Xcode 中重新运行即可生效。

## 🔒 权限说明

扩展仅请求以下权限：

- `tabs`：用于查询和关闭标签页

**不会**收集、存储或传输任何用户数据。

## 🐛 已知问题

- Safari 对 WebExtensions API 的支持有限，某些功能可能无法像在 Chrome 中一样工作
- 快捷键自定义需要通过 Safari 设置进行，无法在扩展设置页面直接保存

## 📝 更新日志

### v1.0.3

- 优化 Safari 兼容性
- 改进快捷键设置体验
- 完善设置页面提示

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 💡 提示

- 如果快捷键不生效，请检查 **Safari → 设置 → 扩展** 中的快捷键绑定
- 确保扩展已启用并具有必要的权限
- 遇到问题？欢迎提交 Issue
