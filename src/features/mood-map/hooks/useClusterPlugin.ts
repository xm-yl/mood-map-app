import { useState, useEffect } from 'react';

/**
 * 聚类插件加载 Hook
 * 动态加载 Leaflet 地图聚类插件，避免影响应用初始加载速度
 * 返回boolean - 插件是否加载完成
 */

export const useClusterPlugin = (): boolean => {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadPlugin = async () => {
      if (window.L && window.L.markerClusterGroup) {
        setLoaded(true);
        return;
      }

      return new Promise<void>((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js';
        script.onload = () => {
          // 加载CSS
          const link1 = document.createElement('link');
          link1.rel = 'stylesheet';
          link1.href = 'https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css';
          document.head.appendChild(link1);
          
          const link2 = document.createElement('link');
          link2.rel = 'stylesheet';
          link2.href = 'https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css';
          document.head.appendChild(link2);
          
          setLoaded(true);
          resolve();
        };
        script.onerror = () => {
          console.error('❌ 聚类插件加载失败');
          resolve();
        };
        document.head.appendChild(script);
      });
    };

    loadPlugin();
  }, []);

  return loaded;
};