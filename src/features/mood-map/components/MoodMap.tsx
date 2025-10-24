import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';

// 笔记标记图标
const createNoteIcon = (category: string) => {
  const colors: Record<string, string> = {
    '美食': '#ff6b6b',
    '景点': '#4ecdc4', 
    '学习': '#45b7d1',
    '工作': '#96ceb4',
    '生活': '#feca57',
    '娱乐': '#ff9ff3',
    '其他': '#54a0ff'
  };
  
  // 使用 Unicode 转义序列避免中文和 emoji 问题
  const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
      <circle cx="16" cy="16" r="14" fill="${colors[category] || '#54a0ff'}" stroke="white" stroke-width="2"/>
      <circle cx="16" cy="16" r="12" fill="white" opacity="0.3"/>
    </svg>
  `;
  
  // 使用 encodeURIComponent 替代 btoa
  const encodedSvg = encodeURIComponent(svgString);
  
  return new Icon({
    iconUrl: `data:image/svg+xml;utf8,${encodedSvg}`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

// 笔记数据类型
interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  location?: string;
  latitude: number;
  longitude: number;
  createdAt: string;
}

// 笔记标记组件
const NoteMarkers: React.FC<{ notes: Note[] }> = ({ notes }) => {
  return (
    <>
      {notes.map(note => (
        <Marker
          key={note.id}
          position={[note.latitude, note.longitude]}
          icon={createNoteIcon(note.category)}
        >
          <Popup>
            <div style={{ minWidth: '200px' }}>
              <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>{note.title}</h3>
              <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '14px' }}>
                {note.content.length > 100 ? note.content.substring(0, 100) + '...' : note.content}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ 
                  background: '#e9ecef', 
                  padding: '2px 8px', 
                  borderRadius: '12px', 
                  fontSize: '12px',
                  color: '#495057'
                }}>
                  {note.category}
                </span>
                <span style={{ fontSize: '12px', color: '#999' }}>
                  {new Date(note.createdAt).toLocaleDateString()}
                </span>
              </div>
              {note.location && (
                <div style={{ marginTop: '8px', fontSize: '12px', color: '#007bff' }}>
                  📍 {note.location}
                </div>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </>
  );
};

// 地图视图控制
const MapViewControl: React.FC<{ notes: Note[] }> = ({ notes }) => {
  const map = useMap();
  
  useEffect(() => {
    if (notes.length > 0) {
      // 自动调整地图视图以显示所有标记
      const group = new (window as any).L.featureGroup(
        notes.map(note => (window as any).L.marker([note.latitude, note.longitude]))
      );
      map.fitBounds(group.getBounds().pad(0.1));
    }
  }, [notes, map]);
  
  return null;
};

const MoodMap: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  // 模拟从后端获取笔记数据
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        // TODO: 替换为实际的API调用
        const mockNotes: Note[] = [
          {
            id: '1',
            title: '校园图书馆',
            content: '这里的自习环境很好，推荐三楼的靠窗位置...',
            category: '学习',
            location: '武汉大学图书馆',
            latitude: 30.5314,
            longitude: 114.3558,
            createdAt: '2024-10-20T10:00:00Z'
          },
          {
            id: '2', 
            title: '咖啡厅推荐',
            content: '拿铁味道不错，WiFi很快，适合工作学习',
            category: '美食',
            location: '星巴克咖啡',
            latitude: 30.5350,
            longitude: 114.3600,
            createdAt: '2024-10-19T15:30:00Z'
          },
          {
            id: '3',
            title: '公园漫步',
            content: '下午的阳光很适合散步，湖边风景很美',
            category: '景点', 
            location: '东湖公园',
            latitude: 30.5400,
            longitude: 114.3650,
            createdAt: '2024-10-18T14:20:00Z'
          }
        ];
        
        setNotes(mockNotes);
      } catch (error) {
        console.error('获取笔记数据失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  if (loading) {
    return (
      <div style={{ 
        height: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#f8f9fa'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
          <div style={{ color: '#6c757d' }}>加载心境地图中...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative',background: '#f8f9fa' }}>
      {/* 地图标题和统计 */}
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '10px',
        zIndex: 1000,
        background: 'rgba(255, 255, 255, 0.95)',
        padding: '12px 16px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        backdropFilter: 'blur(10px)'
      }}>
        <h3 style={{ margin: '0 0 4px 0', color: '#333' }}>🗺️ 心境地图</h3>
        <div style={{ fontSize: '12px', color: '#666' }}>
          共 {notes.length} 个笔记地点
        </div>
      </div>

      {/* 地图容器 */}
      <MapContainer 
        center={[30.535, 114.36]} 
        zoom={13} 
        style={{ height: 'calc(100vh - 64px)', width: '100%' }}
        scrollWheelZoom={true}
      >
        {/* 使用美观的矢量地图 */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        
        {/* 笔记标记 */}
        <NoteMarkers notes={notes} />
        
        {/* 地图视图控制 */}
        <MapViewControl notes={notes} />
      </MapContainer>

      {/* 图例 */}
      <div style={{
        position: 'absolute',
        bottom: '10px',
        right: '10px',
        zIndex: 1000,
        background: 'rgba(255, 255, 255, 0.95)',
        padding: '12px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        backdropFilter: 'blur(10px)',
        fontSize: '12px'
      }}>
        <div style={{ marginBottom: '8px', fontWeight: 'bold', color: '#333' }}>图例</div>
        {['美食', '景点', '学习', '工作', '生活', '娱乐', '其他'].map(category => (
          <div key={category} style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: createNoteIcon(category).options.iconUrl?.includes('ff6b6b') ? '#ff6b6b' : 
                         createNoteIcon(category).options.iconUrl?.includes('4ecdc4') ? '#4ecdc4' :
                         createNoteIcon(category).options.iconUrl?.includes('45b7d1') ? '#45b7d1' :
                         createNoteIcon(category).options.iconUrl?.includes('96ceb4') ? '#96ceb4' :
                         createNoteIcon(category).options.iconUrl?.includes('feca57') ? '#feca57' :
                         createNoteIcon(category).options.iconUrl?.includes('ff9ff3') ? '#ff9ff3' : '#54a0ff',
              marginRight: '6px'
            }}></div>
            <span style={{ color: '#666' }}>{category}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MoodMap;