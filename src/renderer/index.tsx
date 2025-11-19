import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App';

// 整个App的启动入口 - 从这里开始运行我应用

//在网页里找到显示应用的区域
const container = document.getElementById('root');
if (container) {
  //启动React，准备把组件显示到网页上
  const root = createRoot(container);

  // 把App组件渲染出来
  // 从这里开始，所有组件都会在浏览器里显示
  root.render(<App />);
} else {
  console.error('Root element not found');
}