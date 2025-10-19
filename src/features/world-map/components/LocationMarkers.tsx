// src/features/world-map/components/LocationMarkers.tsx
import { Marker, Popup } from 'react-leaflet';
import { useLocationStore } from '../stores/locationStore';
import { useCoordinateUtils } from '../hooks/useCoordinateUtils'; // 导入 Hook

// 图标定义
const locationIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const manualLocationIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export const LocationMarkers: React.FC = () => {
  const { gpsLocation, manualLocation, accuracy } = useLocationStore();
  const {calculateDistance} = useCoordinateUtils();
    const locationDeviation = gpsLocation && manualLocation 
    ? calculateDistance(
        gpsLocation.latitude, gpsLocation.longitude,
        manualLocation.latitude, manualLocation.longitude
      )
    : 0;
  
  const isRemoteMode = locationDeviation > 500;
  return (
    <>
      {/* GPS位置标记（蓝色） */}
      {gpsLocation && (
        <Marker 
          position={[gpsLocation.latitude, gpsLocation.longitude]} 
          icon={locationIcon}
        >
          <Popup>
            <strong>📍 GPS位置</strong> <br />
            纬度: {gpsLocation.latitude.toFixed(6)} <br />
            经度: {gpsLocation.longitude.toFixed(6)} <br />
            {accuracy && <div>精度: {accuracy.toFixed(0)} 米</div>}
            {isRemoteMode && manualLocation && (
              <div style={{ color: 'orange' }}>⚠️ 与手动位置偏差较大</div>
            )}
          </Popup>
        </Marker>
      )}
      
      {/* 手动位置标记（绿色） */}
      {manualLocation && (
        <Marker 
          position={[manualLocation.latitude, manualLocation.longitude]} 
          icon={manualLocationIcon}
        >
          <Popup>
            <strong>📌 手动位置</strong> <br />
            纬度: {manualLocation.latitude.toFixed(6)} <br />
            经度: {manualLocation.longitude.toFixed(6)} <br />
            {gpsLocation && (
              <div>
                与GPS偏差: {locationDeviation.toFixed(0)} 米 <br />
                {isRemoteMode ? '🌍 远程模式' : '📍 本地模式'}
              </div>
            )}
          </Popup>
        </Marker>
      )}
    </>
  );
};