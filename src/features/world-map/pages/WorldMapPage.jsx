// features/world-map/pages/WorldMapPage.jsx
import React from 'react';
import WorldMap from '../components/WorldMap';

function WorldMapPage() {
  return (
    <div className="world-map-container">
      <h2>地图笔记</h2>
      <p>在地图上标记你的思考和心得。</p>
      <WorldMap />
    </div>
  );
}

export default WorldMapPage;
