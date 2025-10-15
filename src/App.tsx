// Main application component 
import React from 'react';
import './App.css';

const App: React.FC = () => {
  return (
    <div className="app">
      <header className="app-header">
        <h1>🗺️ 地图记事本</h1>
        <nav className="nav">
          <button>地图</button>
          <button>笔记</button>
          <button>场景</button>
          <button>设置</button>
        </nav>
      </header>
      
      <main className="app-main">
        <div className="sidebar">
          <h3>笔记列表</h3>
          <div className="note-item">
            <strong>第一个笔记</strong>
            <span>2024-01-01</span>
          </div>
          <div className="note-item">
            <strong>校园地图标记</strong>
            <span>2024-01-02</span>
          </div>
          <button className="add-note-btn">+ 新建笔记</button>
        </div>
        
        <div className="content">
          <div className="map-placeholder">
            <h2>地图区域</h2>
            <p>这里将显示地图和场景</p>
            <div className="mock-map">
              🗺️ 地图加载中...
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;