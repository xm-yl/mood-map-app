// src/features/world-map/components/MapClickHandler.tsx
import { useMapEvents } from 'react-leaflet';
import { useLocationStore } from '../stores/locationStore';

export const MapClickHandler: React.FC = () => {
  const { setManualLocation } = useLocationStore();

  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng;
      console.log('🗺️ 地图点击位置:', { latitude: lat, longitude: lng });
      
      setManualLocation({
        latitude: lat,
        longitude: lng
      });
    },
  });

  return null;
};