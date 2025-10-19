// src/App.tsx
import React, { useState } from 'react';
import { 
  MapPin, 
  Compass, 
  BookOpen, 
  Users, 
  Search, 
  Plus,
  Star,
  Download,
  Smartphone,
  Crown,
  ShoppingBag,
  Music,
  Filter,
  ChevronRight
} from 'lucide-react';
import './App.css';
import WorldMap from './features/world-map/components/WorldMap';

function App() {
  const [activeTab, setActiveTab] = useState('discover');
  const [searchQuery, setSearchQuery] = useState('');

  const menuItems = [
    { id: 'discover', icon: Compass, label: '发现地点', active: true },
    { id: 'mynotes', icon: BookOpen, label: '我的笔记' },
    { id: 'cloud', icon: MapPin, label: '位置云盘' },
    { id: 'device', icon: Smartphone, label: '设备连接' },
    { id: 'shop', icon: ShoppingBag, label: '商城' },
    { id: 'vip', icon: Crown, label: '我的会员' }
  ];

  const friendItems = [
    { id: 'download', icon: Download, label: '下载应用' }
  ];

  const quickNotes = [
    { title: '校园图书馆', preview: '这里的自习环境很好，推荐三楼的靠窗位置...', distance: '500米', time: '2小时前' },
    { title: '咖啡厅推荐', preview: '拿铁味道不错，WiFi很快，适合工作学习', distance: '1.2公里', time: '昨天' },
    { title: '公园漫步', preview: '下午的阳光很适合散步，湖边风景很美', distance: '800米', time: '3天前' },
    { title: '美食发现', preview: '这家餐厅的披萨很正宗，价格也很合理', distance: '2.1公里', time: '1周前' }
  ];

  return (
    <div className="app">
      {/* 侧边栏 */}
      <aside className="sidebar">
        {/* Logo */}
        <div className="logo">
          <MapPin className="logo-icon" />
          <span className="logo-text">地图笔记</span>
        </div>

        {/* 主导航 */}
        <nav className="main-nav">
          <div className="nav-section">
            <h3 className="nav-title">个人信息</h3>
            <ul className="nav-list">
              {menuItems.map(item => {
                const Icon = item.icon;
                return (
                  <li key={item.id} className="nav-item">
                    <button 
                      className={`nav-link ${activeTab === item.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(item.id)}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                      <ChevronRight size={16} className="nav-arrow" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* 好友区域 */}
          <div className="nav-section">
            <h3 className="nav-title">好友</h3>
            <ul className="nav-list">
              {friendItems.map(item => {
                const Icon = item.icon;
                return (
                  <li key={item.id} className="nav-item">
                    <button className="nav-link">
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      </aside>

      {/* 主内容区 */}
      <main className="main-content">
        {/* 顶部导航 */}
        <header className="top-header">
          <div className="header-tabs">
            {['首页', '热门地点', '地点分类', '推荐用户', '附近动态', '精选合集'].map(tab => (
              <button key={tab} className="header-tab">
                {tab}
              </button>
            ))}
          </div>
          
          <div className="header-search">
            <Search size={18} className="search-icon" />
            <input 
              type="text"
              placeholder="搜索音乐、歌手、歌词..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </header>

        {/* 内容区域 */}
        <div className="content-area">
          {/* 左侧功能面板 */}
          <div className="function-panel">
            <div className="panel-header">
              <h2>精选地点</h2>
              <div className="panel-actions">
                <button className="action-btn">
                  <Search size={16} />
                  搜索地点...
                </button>
              </div>
            </div>

            <div className="filter-bar">
              <div className="filter-group">
                <span className="filter-label">分类</span>
                {['全部', '美食', '景点', '学习', '娱乐', '购物', '交通'].map(category => (
                  <button key={category} className="filter-tag">
                    {category}
                  </button>
                ))}
              </div>
              
              <div className="filter-group">
                <span className="filter-label">排序</span>
                <button className="filter-tag active">最新发布</button>
                <button className="filter-tag">最受欢迎</button>
                <button className="filter-tag">距离最近</button>
              </div>
            </div>

            <div className="notes-grid">
              <h3 className="section-title">8个地点笔记</h3>
              
              {quickNotes.map((note, index) => (
                <div key={index} className="note-card">
                  <div className="note-image">
                    <div className="image-placeholder">
                      <MapPin size={24} />
                    </div>
                  </div>
                  <div className="note-content">
                    <h4 className="note-title">{note.title}</h4>
                    <p className="note-description">{note.preview}</p>
                    <div className="note-meta">
                      <span className="note-author">用户{index + 1}</span>
                      <div className="note-stats">
                        <span>📍 {note.distance}</span>
                        <span>⭐ {Math.floor(Math.random() * 1000) / 100}万</span>
                        <span>❤️ {Math.floor(Math.random() * 100)}万</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="collection-info">
              <span>已收藏 0个地点</span>
            </div>
          </div>

          {/* 地图区域 */}
          <div className="map-panel">
            <WorldMap />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;