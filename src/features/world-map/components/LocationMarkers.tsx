// src/features/world-map/components/LocationMarkers.tsx
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useLocationStore } from '../stores/locationStore';

// 图标定义
// 创建SVG数据URL图标
const createSvgIcon = (color: string) => {
  const svg = `
    <svg width="25" height="41" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.5 1C6.7 1 2 5.7 2 11.5c0 4.2 3.4 9.6 10.5 17.4 7.1-7.8 10.5-13.2 10.5-17.4C23 5.7 18.3 1 12.5 1z" fill="${color}" stroke="#fff" stroke-width="1.5"/>
      <circle cx="12.5" cy="11.5" r="3.5" fill="#fff"/>
    </svg>
  `;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
};

const locationIcon = new L.Icon({
  iconUrl: createSvgIcon('#3388ff'), // 蓝色
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const manualLocationIcon = new L.Icon({
  iconUrl: createSvgIcon('#28a745'), // 绿色
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});
export const LocationMarkers: React.FC = () => {
  const { 
    gpsLocation, 
    manualLocation, 
    accuracy,
    isRemoteMode,
    locationDeviation 
  } = useLocationStore();
  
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
            {gpsLocation && locationDeviation && (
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