import React from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Hooks
import { useNotes } from '../hooks/useNotes';

// Components
import { MapControls } from './MapControls';
import { Legend } from './MapControls/Legend';
import { ClusterMarkers } from './Markers/ClusterMarkers';
import { LoadingState } from './UI/LoadingState';
import { ErrorState } from './UI/ErrorState';
import { EmptyState } from './UI/EmptyState';

// Utils
import { DEFAULT_CENTER, DEFAULT_ZOOM, TILE_LAYER_URL, TILE_LAYER_ATTRIBUTION, ANNOTATION_LAYER_URL} from '../utils/constants';

const MoodMap: React.FC = () => {
  const { notes, loading, error } = useNotes();

  // 加载状态
  if (loading) {
    return <LoadingState />;
  }

  // 错误状态
  if (error) {
    return <ErrorState error={error} onRetry={() => window.location.reload()} />;
  }

  // 空状态
  if (notes.length === 0) {
    return <EmptyState />;
  }

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative', background: '#f8f9fa' }}>
      <MapControls noteCount={notes.length} />
      
      <MapContainer 
        center={DEFAULT_CENTER} 
        zoom={DEFAULT_ZOOM} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution={TILE_LAYER_ATTRIBUTION}
          url={TILE_LAYER_URL}
        />
          {/* 添加文字标注图层 */}
  <TileLayer
    url={ANNOTATION_LAYER_URL}  />
        
        <ClusterMarkers notes={notes} />
      </MapContainer>

      <Legend />
    </div>
  );
};

export default MoodMap;