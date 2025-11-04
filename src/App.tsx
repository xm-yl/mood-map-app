import React, { useState } from 'react';
import Layout from './renderer/components/layout/Layout';
import Home from './renderer/pages/Home/Home';
import CreateNote from './renderer/pages/CreateNote/CreateNote';
import MoodMap from './features/mood-map/components/MoodMap';
import MyNotes from './renderer/pages/MyNotes/MyNotes';
import Collections from './renderer/pages/Collections/Collections';
import Settings from './renderer/pages/Settings/Settings';
import MessagePage from './renderer/pages/Messages/MessagePage';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('discover');
  const [searchQuery, setSearchQuery] = useState('');

  const handleAddNote = () => {
    console.log('添加新笔记');
    // 这里可以打开添加笔记的模态框
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    console.log('切换到页面:', tabId);
  };

  const handlePublishNote = (note: any) => {
    console.log('发布笔记:', note);
    // 处理发布逻辑
    setActiveTab('discover'); // 发布后返回发现页面
  };

  // 渲染当前页面
  const renderCurrentPage = () => {
    switch (activeTab) {
      case 'moodmap':
        return <MoodMap />;
      case 'mynotes':
        return <MyNotes />;
      case 'collections':
        return <Collections />;
      case 'settings':
        return <Settings />;
      case 'newinfo' :
        return <MessagePage />;
      case 'createNote':
        return (
          <CreateNote
            onClose={() => setActiveTab('discover')}
            onPublish={handlePublishNote}
          />
        );
      case 'discover':
      default:
        return <Home />;
    }
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={handleTabChange}
      searchQuery={searchQuery}
      onSearchChange={handleSearchChange}
      onAddNote={handleAddNote}
    >
      {renderCurrentPage()}
    </Layout>
  );
}

export default App;