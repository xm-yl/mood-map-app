// src/features/world-map/components/MapClickHandler.tsx
import { useMapEvents } from 'react-leaflet';
import { useLocationStore } from '../stores/locationStore';

export const MapClickHandler: React.FC = () => {
  const { setManualLocation, setTempCoordinates } = useLocationStore();

  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng;
      console.log('🗺️ 地图点击位置:', { latitude: lat, longitude: lng });
      
      // 设置手动位置（原有功能）
      setManualLocation({
        latitude: lat,
        longitude: lng
      });
      
      // 新增：同时保存到临时坐标，用于填充输入框
      setTempCoordinates({
        latitude: lat,
        longitude: lng
      });
    },
  });

  return null;
};