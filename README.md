🗺️ 地图记事本 (Mood Map App)
一个基于 Electron + React + TypeScript 的桌面地图笔记应用，支持多层级场景和笔记管理。

🏗️ 技术架构
前端框架: React 18 + TypeScript

桌面框架: Electron

构建工具: Vite

地图引擎: Leaflet + React-Leaflet

开发语言: TypeScript

📁 项目结构
text
mood-map-app/
├── public/                 # 静态资源
├── src/
│   ├── core/              # 应用核心
│   │   └── electron/      # Electron 主进程
│   │       └── main.ts    # 应用入口
│   ├── renderer/          # React 渲染进程
│   │   └── index.tsx      # React 应用入口
│   ├── App.tsx            # React 根组件
│   └── App.css            # 样式文件
├── index.html             # HTML 模板 (必须放在根目录!)
├── vite.config.ts         # Vite 配置
├── tsconfig.json          # TypeScript 配置
└── package.json           # 项目配置
🚀 快速开始
环境要求
Node.js 18+

npm 8+

第一步：克隆项目并安装依赖

# 克隆项目
git clone <repository-url>
cd mood-map-app

# 安装依赖 (使用 package-lock.json 确保版本一致)
npm ci
第二步：启动开发环境

# 启动开发模式 (同时启动 Vite 和 Electron)
npm run dev
如果并发启动有问题，可以分两个终端运行：

终端1 - 启动 Vite 开发服务器:


npm run vite
或者使用 npx vite
终端2 - 启动 Electron 应用:

bash
npm run electron
或使用 npx vite
第三步：访问应用
Electron 窗口会自动弹出

如果没自动弹出，检查终端1中 Vite 是否显示 http://localhost:3000/
本地访问http://localhost:3000/ 观察是否出现界面
确保 Electron 加载的是开发服务器地址

⚙️ 关键配置说明
1. Vite 配置 (vite.config.ts)
typescript
export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  build: { outDir: 'dist-react' }
})
2. Electron 主进程 (src/core/electron/main.ts)
创建应用窗口

开发环境下加载 http://localhost:3000

生产环境下加载打包后的静态文件

3. React 入口 (src/renderer/index.tsx)
typescript
// 将 React 组件挂载到 DOM
const root = createRoot(document.getElementById('root')!)
root.render(<App />)
🛠️ 开发工作流
添加新组件
在 src/ 下创建组件文件 (如 src/components/MapView.tsx)

在 App.tsx 中导入并使用

保存文件，Vite 会自动热重载

提交代码
bash
git add .
git commit -m "feat: 描述你的功能"
git push
❗ 常见问题
1. 界面空白
检查 Vite 是否正常运行 (http://localhost:3000)

确认 Electron 加载的是开发服务器地址

按 F12 查看控制台错误信息

2. 依赖安装失败
使用 npm ci 而不是 npm install

删除 node_modules 和 package-lock.json 后重新安装

3. 端口占用
修改 vite.config.ts 中的 server.port

重启开发服务器

📦 可用脚本
bash
npm run dev          # 启动开发模式
npm run build        # 构建生产版本
npm run preview      # 预览生产构建
以上三个好像可以不运行？？我运行时用的下面几个

npm run electron     # 仅启动 Electron
npm run vite         # 仅启动 Vite 开发服务器，需要另开一个终端
🎯 下一步开发计划
集成 Leaflet 地图

实现笔记创建和编辑功能

添加多级场景系统

实现本地数据存储

添加云端同步功能