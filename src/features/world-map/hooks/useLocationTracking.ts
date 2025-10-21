// src/features/world-map/hooks/useLocationTracking.ts
import { useEffect } from 'react';
import { useLocationStore } from '../stores/locationStore';
import { isElectron } from '../../../utils/environment';

async function getAccurateIPLocation(): Promise<{ latitude: number; longitude: number; accuracy: number }> {
  try {
    const response = await fetch('https://api.ip.sb/geoip');
    const data = await response.json();
    return {
      latitude: data.latitude,
      longitude: data.longitude,
      accuracy: 5000
    };
  } catch (error) {
    throw new Error('IP定位失败');
  }
}

// Electron 专用的 Windows 位置服务
async function getWindowsLocation(): Promise<{ latitude: number; longitude: number; accuracy: number }> {
  return new Promise(async (resolve, reject) => {
    try {
      // 通过 Electron 的 IPC 调用主进程的位置服务
      const { ipcRenderer } = window.require('electron');
      
      // 发送获取位置的请求
      ipcRenderer.invoke('get-windows-location').then((location: any) => {
        if (location) {
          console.log('🎯 Windows位置服务成功:', location);
          resolve(location);
        } else {
          reject(new Error('Windows位置服务返回空数据'));
        }
      }).catch((error: Error) => {
        reject(error);
      });
      
    } catch (error) {
      reject(new Error(`无法调用Windows位置服务: ${error.message}`));
    }
  });
}

export const useLocationTracking = () => {
  const { setGpsLocation, setLoading, setError, setAccuracy } = useLocationStore();

  useEffect(() => {
    console.log('📍 开始位置追踪');
    setLoading(true);

    const initializeLocation = async () => {
      if (isElectron()) {
        // Electron: 使用 Windows 主机定位服务
        console.log('📍 Electron: 使用Windows位置服务');
        
        try {
          const location = await getWindowsLocation();
          console.log('🎯 Windows位置获取成功:', location);
          setGpsLocation(location);
          setAccuracy(location.accuracy);
          setError(null);
        } catch (error) {
          console.log('📍 Windows位置服务失败:', error);
          
          // Windows 位置服务失败，降级到浏览器 GPS
          if (navigator.geolocation) {
            console.log('📍 降级到浏览器GPS定位');
            navigator.geolocation.getCurrentPosition(
              (position) => {
                const { latitude, longitude, accuracy } = position.coords;
                console.log('📍 降级GPS成功:', { latitude, longitude, accuracy });
                setGpsLocation({ latitude, longitude, accuracy });
                setAccuracy(accuracy);
                setError('使用浏览器GPS定位');
              },
              (gpsError) => {
                console.log('📍 降级GPS也失败，使用IP定位');
                useIPLocation();
              },
              {
                enableHighAccuracy: false,
                timeout: 5000,
                maximumAge: 0
              }
            );
          } else {
            // 最后使用 IP 定位
            console.log('📍 无GPS支持，使用IP定位');
            await useIPLocation();
          }
        } finally {
          setLoading(false);
        }
        
      } else {
        // 浏览器: 正常使用GPS（保持不变）
        if (!navigator.geolocation) {
          setError('浏览器不支持地理定位');
          setLoading(false);
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude, accuracy } = position.coords;
            console.log('📍 浏览器GPS成功:', { latitude, longitude, accuracy });
            setGpsLocation({ latitude, longitude, accuracy });
            setAccuracy(accuracy);
            setLoading(false);
            setError(null);
          },
          (error) => {
            console.error('📍 浏览器GPS失败:', error);
            setError('GPS定位失败');
            setLoading(false);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
          }
        );
      }
    };

    // IP定位函数（保持不变）
    const useIPLocation = async () => {
      try {
        const location = await getAccurateIPLocation();
        console.log('🌐 IP定位成功:', location);
        setGpsLocation(location);
        setAccuracy(location.accuracy);
        setError('使用网络定位');
      } catch (error) {
        console.error('📍 IP定位失败，使用默认位置');
        const defaultLocation = {
          latitude: 39.9042,
          longitude: 116.4074,
          accuracy: 50000
        };
        setGpsLocation(defaultLocation);
        setAccuracy(defaultLocation.accuracy);
        setError('使用默认位置');
      }
    };

    initializeLocation();
  }, [setGpsLocation, setLoading, setError, setAccuracy]);
};