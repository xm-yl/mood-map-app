import React, { useState } from 'react';
import Layout from './renderer/components/layout/Layout';
import Home from './renderer/pages/Home/Home';
import CreateNote from './renderer/pages/CreateNote/CreateNote';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('discover');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState('home'); // 管理当前页面

  const handleAddNote = () => {
    console.log('添加新笔记');
    setCurrentPage('createNote'); // 跳转到发布笔记页面
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    console.log('切换到标签页:', tabId);
  };

  const handlePublishNote = (note: any) => {
    console.log('发布笔记:', note);
    // 处理发布逻辑，比如保存到数据库
    setCurrentPage('home'); // 发布后返回首页
  };

  const handleCloseCreateNote = () => {
    setCurrentPage('home'); // 关闭发布页面返回首页
  };

  // 渲染当前页面
  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'createNote':
        return (
          <CreateNote
            onClose={handleCloseCreateNote}
            onPublish={handlePublishNote}
          />
        );
      case 'home':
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