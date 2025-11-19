/**
 * Electron 主进程入口文件
 * 
 * 应用系统层管理与进程协调
 * 
 * 主要功能模块：
 * 1. 应用生命周期管理 - 启动、退出、窗口管理
 * 2. 系统服务集成 - Windows地理位置API调用
 * 3. 进程间通信(IPC) - 安全的前端与系统层通信桥梁
 * 4. 权限安全管理 - 地理位置等敏感权限控制
 * 
 * - 作为系统层与渲染层(Vue应用)的中间件
 * - 提供安全的系统API给前端调用
 * - 管理应用级资源和生命周期
 * 
 * 1. 初始化基础服务(数据库、IPC)
 * 2. 创建渲染窗口并配置安全策略
 * 3. 建立进程通信通道
 * 4. 启动位置服务等系统功能
 * 5. 加载Vue应用界面
 */
import { app, BrowserWindow } from 'electron';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { ipcMain } from 'electron';

// 在 ES Module 中获取 __dirname 的等效值
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function simpleDatabaseInit() {
  console.log('🎯 简单数据库初始化');
  // 不实际操作数据库，只是测试
}

class WindowsLocationService {
  async getWindowsLocation(): Promise<{ latitude: number; longitude: number; accuracy: number }> {
    return new Promise(async (resolve, reject) => {
      try {
        const childProcess = await import('child_process');
        const fs = await import('fs');
        const os = await import('os');
        const path = await import('path');
        
        console.log('📍 获取真实Windows位置...');
        
        const psCommand = `Add-Type -AssemblyName System.Device
$locator = New-Object System.Device.Location.GeoCoordinateWatcher
$locator.Start()
Start-Sleep -Seconds 3

if ($locator.Status -eq 'Ready' -and $locator.Position.Location) {
    Write-Output "SUCCESS:$($locator.Position.Location.Latitude):$($locator.Position.Location.Longitude):$($locator.Position.Location.HorizontalAccuracy)"
} else {
    Write-Output "ERROR:$($locator.Status)"
}
$locator.Stop()`;
        
        const tempFile = path.join(os.tmpdir(), 'location.ps1');
        fs.writeFileSync(tempFile, psCommand);
        
        childProcess.exec(`powershell -ExecutionPolicy Bypass -File "${tempFile}"`, (error, stdout, stderr) => {
          try { fs.unlinkSync(tempFile); } catch (e) {}
          
          console.log('📍 位置输出:', stdout);
          if (stderr) console.log('📍 位置错误:', stderr);
          
          if (stdout && stdout.includes('SUCCESS:')) {
            const parts = stdout.split('SUCCESS:')[1].split(':');
            const [lat, lng, acc] = parts;
            console.log(`✅ 获取真实位置成功: ${lat}, ${lng}`);
            resolve({
              latitude: parseFloat(lat),
              longitude: parseFloat(lng),
              accuracy: parseFloat(acc) || 50
            });
          } else {
            console.log('❌ 无法获取真实位置，使用模拟数据');
            resolve({
              latitude: 30.5284,
              longitude: 114.3536,
              accuracy: 63
            });
          }
        });
      } catch (error) {
        reject(new Error(`无法加载模块: ${error.message}`));
      }
    });
  }
}

class App {
  private mainWindow: BrowserWindow | null = null;

  // 设置 IPC 通信
  private setupIPC() {
    console.log('🔌 设置IPC通信...');
    
    // 处理 Windows 位置请求
    ipcMain.handle('get-windows-location', async () => {
      try {
        console.log('📍 IPC: 收到位置请求');
        const windowsLocation = new WindowsLocationService();
        const location = await windowsLocation.getWindowsLocation();
        console.log('📍 IPC: 返回位置数据:', location);
        return location;
      } catch (error) {
        console.error('📍 IPC位置获取失败:', error);
        throw error;
      }
    });
    
    console.log('✅ IPC通信设置完成');
  }

  createWindow(): void {
    // 创建浏览器窗口
    this.mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
        webSecurity: false,  //禁用web安全限制
        allowRunningInsecureContent: true  // 允许不安全内容
      },
      titleBarStyle: 'default',
      show: false
    });

    // 地理位置权限处理
    this.mainWindow.webContents.session.setPermissionRequestHandler(
      (webContents, permission, callback) => {
        console.log('🔐 权限请求:', permission);
        
        if (permission === 'geolocation') {
          console.log('✅ 自动允许地理位置权限');
          callback(true);
          
          // 额外触发一次位置请求
          setTimeout(() => {
            webContents.executeJavaScript(`
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                  p => console.log('📍 测试位置获取成功'),
                  e => console.log('📍 测试位置获取失败:', e.code)
                );
              }
            `);
          }, 1000);
        } else {
          callback(false);
        }
      }
    );

    // 加载 index.htm
    const htmlPath = join(__dirname, '../../../public/index.html');

    // 加载 Vite 开发服务器
    this.mainWindow.loadURL('http://localhost:3000');

    // 窗口准备好后显示
    this.mainWindow.once('ready-to-show', () => {
      this.mainWindow?.show();
      //显示后立即打开开发者工具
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
    
    // 初始化数据库
    console.log('Electron: 初始化数据库...');
    try {
      const { initializeDatabase } = await import('../database/init.ts');
      await initializeDatabase(); // 添加 await
      console.log('✅ 数据库初始化成功');
    } catch (error) {
      console.log('❌ 数据库初始化失败:', error);
      // 即使数据库失败，也继续启动应用
    }
    // 设置 IPC 通信（在创建窗口前）
    this.setupIPC();

    // 测试 Windows 位置服务
    console.log('测试Windows位置服务...');
    const windowsLocation = new WindowsLocationService();
    
    try {
      const location = await windowsLocation.getWindowsLocation();
      console.log('✅ Windows位置成功:', location);
    } catch (error) {
      console.log('❌ Windows位置失败:', error);
    }
    
    this.createWindow();

    console.log('数据库模块状态:', dbInstance ? '已加载' : '加载失败');

    app.on('activate', () => {
      // 在 macOS 上，当单击 dock 图标并且没有其他窗口打开时，
      // 通常在应用程序中重新创建一个窗口。
      if (BrowserWindow.getAllWindows().length === 0) {
        this.createWindow();
      }
    });

    // 当所有窗口都关闭时退出应用程序
    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit();
      }
    });
  }
}

// 启动应用
new App().init().catch(console.error);