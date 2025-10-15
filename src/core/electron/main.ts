// 这是 Electron 的主进程，相当于应用的"操作系统"
import { app, BrowserWindow } from 'electron';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// 在 ES Module 中获取 __dirname 的等效值
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class App {
  private mainWindow: BrowserWindow | null = null;

  createWindow(): void {
    // 创建浏览器窗口
    this.mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
        webSecurity: false,  // 添加这行，禁用web安全限制
        allowRunningInsecureContent: true  // 允许不安全内容
      },
      titleBarStyle: 'default',
      show: false
    });

    // 加载 index.html - 修复路径问题
    const htmlPath = join(__dirname, '../../../public/index.html');
    // this.mainWindow.loadFile(htmlPath);  // 注释掉这行

    // 改为加载 Vite 开发服务器
    this.mainWindow.loadURL('http://localhost:3000');

    // 窗口准备好后显示
    this.mainWindow.once('ready-to-show', () => {
      this.mainWindow?.show();
    // 🚨 显示后立即打开开发者工具
      this.mainWindow?.webContents.openDevTools();
    });

    // 开发时打开开发者工具
    if (process.env.NODE_ENV === 'development') {
      this.mainWindow.webContents.openDevTools();
    }
  }

  async init(): Promise<void> {
    // 当 Electron 完成初始化并准备创建浏览器窗口时调用此方法
    await app.whenReady();
    this.createWindow();

    app.on('activate', () => {
      // 在 macOS 上，当单击 dock 图标并且没有其他窗口打开时，
      // 通常在应用程序中重新创建一个窗口。
      if (BrowserWindow.getAllWindows().length === 0) {
        this.createWindow();
      }
    });

    // 当所有窗口都关闭时退出应用程序，除了 macOS
    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit();
      }
    });
  }
}

// 启动应用
new App().init().catch(console.error);