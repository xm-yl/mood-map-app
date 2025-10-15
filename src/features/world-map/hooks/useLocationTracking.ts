// src/features/world-map/hooks/useLocationTracking.ts
import { useEffect } from 'react';
import { useLocationStore } from '../stores/locationStore';

export const useLocationTracking = () => {
  const { setGpsLocation, setLoading, setError, setAccuracy } = useLocationStore();

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('浏览器不支持地理定位');
      setLoading(false);
      return;
    }

    setLoading(true);
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        console.log('📍 GPS位置:', { latitude, longitude, accuracy });
        
        setGpsLocation({ latitude, longitude, accuracy });
        setAccuracy(accuracy);
        setLoading(false);
        setError(null);
      },
      (error) => {
        console.error('GPS定位失败:', error);
        let errorMessage = 'GPS定位失败';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = '用户拒绝了位置访问权限';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = '无法获取位置信息';
            break;
          case error.TIMEOUT:
            errorMessage = '定位请求超时';
            break;
        }
        setError(errorMessage);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  }, [setGpsLocation, setLoading, setError, setAccuracy]);
};