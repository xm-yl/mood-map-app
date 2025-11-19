import React from 'react';
import { 
  MapPin, 
  Compass, 
  BookOpen, 
  Smartphone,
  Crown,
  ShoppingBag,
  Download,
  ChevronRight,
  Settings
} from 'lucide-react';
import './Sidebar.css';


interface SidebarProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  onTabChange, 
  collapsed, 
  onToggleCollapse 
}) => {
  const menuItems = [
    { id: 'discover', icon: Compass, label: '发现地点' },
    { id: 'mynotes', icon: BookOpen, label: '我的笔记' },
    { id: 'moodmap', icon: MapPin, label: '心境地图' },
    { id: 'newinfo', icon: Smartphone, label: '消息提醒' },
    { id: 'collections', icon: ShoppingBag, label: '我的收藏' },
    // { id: 'settings', icon: Settings, label: '设置' }
  ];

  const friendItems = [
    { id: 'download', icon: Download, label: '下载应用' },
    { id: 'premium', icon: Crown, label: '升级会员' }
  ];

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Logo 区域 */}
      <div className="logo-section">
        <div className="logo">
          <MapPin className="logo-icon" />
          {!collapsed && <span className="logo-text">地图笔记</span>}
        </div>
        <button 
          className="collapse-btn"
          onClick={onToggleCollapse}
          title={collapsed ? '展开侧边栏' : '折叠侧边栏'}
        >
          <ChevronRight className={collapsed ? 'rotate-180' : ''} size={16} />
        </button>
      </div>

      {/* 主导航 */}
      <nav className="main-nav">
        <div className="nav-section">
          {!collapsed && <h3 className="nav-title">个人信息</h3>}
          <ul className="nav-list">
            {menuItems.map(item => {
              const Icon = item.icon;
              return (
                <li key={item.id} className="nav-item">
                  <button 
                    className={`nav-link ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => onTabChange(item.id)}
                    title={collapsed ? item.label : ''}
                  >
                    <Icon size={18} />
                    {!collapsed && (
                      <>
                        <span>{item.label}</span>
                        <ChevronRight size={16} className="nav-arrow" />
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* 其他功能区域 */}
        {/* <div className="nav-section">
          {!collapsed && <h3 className="nav-title">更多</h3>}
          <ul className="nav-list">
            {friendItems.map(item => {
              const Icon = item.icon;
              return (
                <li key={item.id} className="nav-item">
                  <button 
                    className="nav-link"
                    title={collapsed ? item.label : ''}
                  >
                    <Icon size={18} />
                    {!collapsed && <span>{item.label}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div> */}
      </nav>

      {/* 用户信息 */}
      {/* {!collapsed && (
        <div className="user-section">
          <div className="user-avatar">
            <span>用户</span>
          </div>
          <div className="user-info">
            <span className="user-name">游客用户</span>
            <span className="user-status">点击登录</span>
          </div>
        </div>
      )} */}
    </aside>
  );
};

export default Sidebar;