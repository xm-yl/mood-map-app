🗺️ 地图场景笔记 (Mood Map App)
一个支持多层级场景的桌面地图笔记应用，可以在真实地图和自定义场景间无缝切换，记录和管理位置相关的笔记。

✨ 功能特性
🎯 核心功能
真实世界地图 - 基于 OpenStreetMap 的全球地图浏览

多级场景系统 - 从主地图进入建筑物、房间等自定义场景

智能笔记 - 在任意场景位置创建、编辑、管理笔记

隐私控制 - 笔记支持私密存储或公开分享

🚀 规划功能
场景设计器 - 可视化创建自定义场景

云端同步 - 笔记和场景的跨设备同步

社交分享 - 分享公开笔记和自定义场景

模板市场 - 预置场景模板库

🏗️ 技术栈
核心框架
Electron - 跨平台桌面应用

React 18 + TypeScript - 用户界面

Leaflet + React-Leaflet - 地图渲染

开发工具
VS Code - 推荐编辑器

Git - 版本控制

npm - 包管理

📁 项目结构
text
mood-map-app/
├── 📁 src/
│   ├── 📁 core/                    # 应用核心基础设施
│   │   ├── 📁 electron/           # Electron 主进程代码
│   │   ├── 📁 config/             # 应用配置管理
│   │   └── 📁 constants/          # 常量定义
│   │
│   ├── 📁 features/               # 业务功能模块
│   │   ├── 📁 world-map/          # 主世界真实地图
│   │   ├── 📁 scene-system/       # 多级场景系统
│   │   ├── 📁 notes/              # 笔记管理系统
│   │   ├── 📁 scene-designer/     # 场景设计器(规划)
│   │   └── 📁 auth/               # 用户认证(规划)
│   │
│   ├── 📁 shared/                 # 共享资源和工具
│   │   ├── 📁 components/         # 通用UI组件
│   │   ├── 📁 hooks/              # 通用React Hooks
│   │   ├── 📁 utils/              # 工具函数
│   │   ├── 📁 types/              # 全局类型定义
│   │   └── 📁 api/                # API客户端(规划)
│   │
│   ├── 📁 pages/                  # 页面级组件
│   │   ├── MainPage.tsx           # 主页面
│   │   └── SettingsPage.tsx       # 设置页面
│   │
│   └── App.tsx                    # React应用根组件
│
├── 📁 public/                     # 静态资源
│   ├── index.html                 # HTML入口模板
│   └── 📁 assets/                 # 资源文件
│       ├── 📁 icons/              # 应用图标
│       ├── 📁 styles/             # 全局样式
│       └── 📁 map-scenes/         # 场景资源文件
│
├── 📁 scripts/                    # 构建和开发脚本
├── package.json                   # 项目配置和依赖
└── tsconfig.json                  # TypeScript配置
🎯 核心模块说明
features/world-map/ - 主世界地图
基于 Leaflet 的真实地图渲染

OpenStreetMap 瓦片集成

地理位置标记和交互

features/scene-system/ - 场景系统
多级场景管理和切换

场景入口点配置

场景导航和历史记录

features/notes/ - 笔记系统
跨场景的笔记管理

本地存储 (SQLite)

隐私控制和分享功能

shared/ - 共享资源
可复用的UI组件和工具函数

全局类型定义和常量

🚀 开发环境搭建
前置要求
Node.js 18+

Git

VS Code (推荐)

安装步骤
bash
# 克隆项目
git clone <repository-url>
cd mood-map-app

# 安装依赖
npm install

# 启动开发模式
npm run dev

# 构建应用
npm run build
👥 开发规范
代码规范
使用 TypeScript 严格模式

遵循 ESLint + Prettier 配置

组件使用 PascalCase，文件使用 kebab-case

Git 工作流
功能分支: feature/功能名称

修复分支: fix/问题描述

提交信息遵循 Conventional Commits

模块开发原则
单一职责：每个模块专注一个功能

明确依赖：模块间通过接口通信

易于测试：业务逻辑与UI分离

🛠️ 开发任务分配
第一阶段：基础功能
世界地图模块 (features/world-map/)

笔记基础功能 (features/notes/)

应用框架 (core/electron/)

第二阶段：场景系统
场景管理 (features/scene-system/)

场景切换UI (features/scene-system/components/)

第三阶段：高级功能
场景设计器 (features/scene-designer/)

云端同步 (features/notes/services/sync/)

📝 开发笔记
地图技术选型
主地图: Leaflet + OpenStreetMap (免费)

场景地图: 自定义图片图层 + 坐标系统

未来可扩展: Mapbox GL JS (3D场景)

数据存储
本地: SQLite (笔记数据)

缓存: 文件系统 (地图瓦片、场景图片)

云端: 待定 (用户数据和公开内容)

🤝 贡献指南
Fork 本项目

创建功能分支 (git checkout -b feature/AmazingFeature)

提交更改 (git commit -m 'Add some AmazingFeature')

推送到分支 (git push origin feature/AmazingFeature)

开启 Pull Request

📄 许可证
本项目采用 MIT 许可证 - 查看 LICENSE 文件了解详情。

🆘 支持
如有问题，请：

查看 Issues

阅读 Wiki

联系开发团队

