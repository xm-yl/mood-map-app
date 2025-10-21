import React from 'react';
import { Search, Bell, User, Plus } from 'lucide-react';
import './Header.css';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onAddNote: () => void;
}

const Header: React.FC<HeaderProps> = ({ searchQuery, onSearchChange, onAddNote }) => {
  const tabs = [
    { id: 'home', label: '首页' },
    { id: 'nearby', label: '附近笔记' },
    { id: 'categories', label: '地点分类' },
    { id: 'users', label: '推荐用户' },
    { id: 'activity', label: '最新动态' },
    { id: 'featured', label: '精选收藏' }
  ];

  return (
    <header className="top-header">
      <div className="header-left">
        <div className="header-tabs">
          {tabs.map(tab => (
            <button key={tab.id} className="header-tab">
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      
      <div className="header-right">
        <button className="header-btn primary" onClick={onAddNote}>
          <Plus size={16} />
          <span>新建笔记</span>
        </button>
        
        <div className="header-search">
          <Search size={18} className="search-icon" />
          <input 
            type="text"
            placeholder="搜索地点、笔记或用户..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="search-input"
          />
        </div>

        <button className="header-btn icon" title="通知">
          <Bell size={18} />
        </button>
        
        <button className="header-btn icon" title="个人中心">
          <User size={18} />
        </button>
      </div>
    </header>
  );
};

export default Header;