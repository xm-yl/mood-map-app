import React, { useState } from 'react';
import WorldMap from '../../../features/world-map/components/WorldMap';
import MoodMap from '../../../features/mood-map/components/MoodMap';
import FunctionPanel from './FunctionPanel';
import './Home.css'; 

const Home: React.FC = () => {
  const [panelWidth, setPanelWidth] = useState(380); // 默认宽度

  const handleResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = panelWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const newWidth = Math.max(300, Math.min(600, startWidth + deltaX));
      setPanelWidth(newWidth);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="content-area">
      <div 
        className="function-panel-container"
        style={{ width: `${panelWidth}px` }}
      >
        <FunctionPanel />
      </div>
      
      <div 
        className="resize-handle"
        onMouseDown={handleResize}
      />
      
      <div className="map-panel">
        <WorldMap />
      </div>
    </div>
  );
};

export default Home;