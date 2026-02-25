# MacSetup

Mac 开发环境一键安装工具，通过网页可视化管理工具安装状态和依赖关系。

## 功能特性

- 🔍 **自动检测** - 自动检测工具是否已安装
- 🔗 **依赖管理** - 显示工具依赖关系，依赖未安装时按钮置灰
- 📥 **一键安装** - 点击按钮即可安装工具
- 🗑️ **一键卸载** - 支持卸载已安装工具
- 📁 **路径查看** - 显示工具安装路径
- 🌐 **网页界面** - 友好的可视化界面

## 支持的工具

| 类别 | 工具 |
|------|------|
| 包管理器 | Homebrew |
| 编程语言 | Ruby (RVM), Node.js (NVM) |
| AI 工具 | OpenCode, oh-my-opencode |
| Shell | Oh My Zsh |
| Zsh 插件 | zsh-syntax-highlighting, zsh-autosuggestions, autojump |
| 编辑器 | VS Code |
| Git 工具 | LazyGit |
| iOS 工具 | CocoaPods, Fastlane, XcodeGen |

## 依赖关系

```
NVM
└── Node.js
    ├── OpenCode
    │   └── oh-my-opencode

Homebrew
├── VS Code
├── LazyGit
├── XcodeGen
└── autojump
    └── Oh My Zsh
        ├── zsh-syntax-highlighting
        └── zsh-autosuggestions

RVM
└── Ruby
    ├── CocoaPods
    └── Fastlane
```

## 快速开始

### 前置要求

全新 Mac 需要先安装基础环境：

```bash
# 1. 安装 Homebrew（如果没有）
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 2. 安装 Node.js（临时，用于运行 npm install）
brew install node

# 3. 安装 NVM（可选，后续通过 MacSetup 网页管理）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.nvm/nvm.sh
nvm install --lts
nvm use --lts
```

### 1. 克隆项目

### 1. 克隆项目

```bash
git clone https://github.com/yourusername/MacSetup.git
cd MacSetup
```

### 2. 安装依赖

```bash
npm install
```

### 3. 启动服务

```bash
npm start
```

### 4. 打开网页

浏览器访问: http://localhost:3000

## 添加自定义工具

编辑 `tools.json` 文件，添加新的工具配置：

```json
{
  "id": "tool-id",
  "name": "工具名称",
  "description": "工具描述",
  "check": "检查命令",
  "checkInstalled": "检查是否安装的命令",
  "install": "安装命令",
  "uninstall": "卸载命令",
  "getPath": "获取安装路径命令",
  "dependsOn": ["依赖工具的id"],
  "category": "类别"
}
```

## 技术栈

- **后端**: Node.js + Express
- **前端**: Vue 3 (CDN)
- **数据**: JSON 配置文件

## License

MIT
