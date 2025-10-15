import React from 'react';
import './App.css';
// 导入地图组件
import WorldMap from './features/world-map/components/WorldMap';

function App() {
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
          {/* 替换这部分：删除 map-placeholder，直接使用地图组件 */}
          <WorldMap />
        </div>
      </main>
    </div>
  );
}

export default App;