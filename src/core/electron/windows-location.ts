// src/core/electron/windows-location.ts
import { exec } from 'child_process';

export class WindowsLocationService {
  
  async getWindowsLocation(): Promise<{ latitude: number; longitude: number; accuracy: number }> {
    return new Promise((resolve, reject) => {
      const powerShellCommand = `
        Add-Type -AssemblyName System.Device
        $locator = New-Object System.Device.Location.GeoCoordinateWatcher
        $locator.Start()
        
        # 等待位置数据（最多10秒）
        $timeout = 10
        while (-not $locator.Position.Location -and $timeout -gt 0) {
          Start-Sleep -Milliseconds 1000
          $timeout--
        }
        
        if ($locator.Position.Location) {
          Write-Output "LAT:$($locator.Position.Location.Latitude)"
          Write-Output "LNG:$($locator.Position.Location.Longitude)" 
          Write-Output "ACC:$($locator.Position.Location.HorizontalAccuracy)"
        } else {
          Write-Output "ERROR:Timeout"
        }
        
        $locator.Stop()
      `;
      
      exec(`powershell -Command "${powerShellCommand}"`, (error, stdout) => {
        if (error) {
          reject(new Error(`PowerShell执行失败: ${error.message}`));
          return;
        }
        
        if (stdout.includes('ERROR:')) {
          reject(new Error(stdout));
          return;
        }
        
        const lines = stdout.split('\n');
        const latLine = lines.find(line => line.startsWith('LAT:'));
        const lngLine = lines.find(line => line.startsWith('LNG:'));
        const accLine = lines.find(line => line.startsWith('ACC:'));
        
        if (latLine && lngLine) {
          resolve({
            latitude: parseFloat(latLine.replace('LAT:', '')),
            longitude: parseFloat(lngLine.replace('LNG:', '')),
            accuracy: accLine ? parseFloat(accLine.replace('ACC:', '')) : 50
          });
        } else {
          reject(new Error('解析位置数据失败'));
        }
      });
    });
  }
}