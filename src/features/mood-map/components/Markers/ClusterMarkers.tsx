import React, { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { Note } from '../../types';
import { createNoteIcon } from '../../utils/icons';
import { COLORS } from '../../utils/constants';
import { useClusterPlugin } from '../../hooks/useClusterPlugin';

interface ClusterMarkersProps {
  notes: Note[];
}

export const ClusterMarkers: React.FC<ClusterMarkersProps> = ({ notes }) => {
  const map = useMap();
  const pluginLoaded = useClusterPlugin();

  useEffect(() => {
    if (!pluginLoaded || !notes.length) return;

    const validNotes = notes.filter(note => 
      note && 
      typeof note.latitude === 'number' && 
      typeof note.longitude === 'number' &&
      !isNaN(note.latitude) && 
      !isNaN(note.longitude)
    );

    if (validNotes.length === 0) return;

    // 创建聚类组 - 优化聚类参数
    const markerCluster = window.L.markerClusterGroup({
      chunkedLoading: true,
      maxClusterRadius: 80, // 增加聚类半径
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: true,
      zoomToBoundsOnClick: true,
      disableClusteringAtZoom: 19, // 提高禁用聚类的缩放级别
      spiderfyDistanceMultiplier: 1.5, // 增加蜘蛛展开放大倍数
      singleMarkerMode: false, // 确保单个标记也参与聚类
      
      // 优化聚类算法
      polygonOptions: {
        fillColor: '#ffffff',
        color: '#007bff',
        weight: 2,
        opacity: 0.7,
        fillOpacity: 0.1
      },
      
      // 自定义聚类图标
      iconCreateFunction: function(cluster: any) {
        const count = cluster.getChildCount();
        const markers = cluster.getAllChildMarkers();
        
        // 计算平均颜色
        const avgColor = calculateAverageColor(markers);
        
        let size = Math.min(40 + (count * 2), 60); // 动态大小
        let color = avgColor || '#007bff';
        
        if (count > 10) {
          size = Math.min(50 + (count * 1.5), 70);
          color = avgColor || '#28a745';
        }
        if (count > 30) {
          size = Math.min(60 + (count * 1), 80);
          color = avgColor || '#dc3545';
        }
        //创建圆形数字图标
        return window.L.divIcon({
          html: `
            <div style="
              background: ${color};
              color: white;
              border: 3px solid white;
              border-radius: 50%;
              width: ${size}px;
              height: ${size}px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: bold;
              font-size: ${size > 50 ? '14px' : '12px'};
              box-shadow: 0 3px 12px rgba(0,0,0,0.3);
              transition: all 0.3s ease;
            ">
              ${count}
            </div>
          `,
          className: 'marker-cluster-custom',
          iconSize: window.L.point(size, size)
        });
      }
    });

    // 计算聚类平均颜色
    const calculateAverageColor = (markers: any[]): string => {
      if (markers.length === 0) return '#007bff';
      
      const colorCount: Record<string, number> = {};
      
      markers.forEach(marker => {
        const category = marker.options.icon?.options?.iconUrl;
        if (category) {
          Object.entries(COLORS).forEach(([cat, color]) => {
            if (category.includes(color.replace('#', ''))) {
              colorCount[color] = (colorCount[color] || 0) + 1;
            }
          });
        }
      });
      
      // 返回出现最多的颜色
      const mostFrequentColor = Object.entries(colorCount)
        .sort(([,a], [,b]) => b - a)[0];
      
      return mostFrequentColor ? mostFrequentColor[0] : '#007bff';
    };

    // 为每个有效笔记创建地图标记
    validNotes.forEach(note => {
      try {
        //创建单个地图标记
        const marker = window.L.marker([note.latitude, note.longitude], {
          icon: createNoteIcon(note.category),
          title: note.title
        });
        /**
         * 创建弹出框内容
         * 点击标记时显示的详细信息
         */
        const popupContent = `
          <div style="min-width: 220px; font-family: system-ui, sans-serif;">
            <h3 style="margin: 0 0 10px 0; color: #333; font-size: 16px; line-height: 1.3;">${note.title || '无标题'}</h3>
            <p style="margin: 0 0 10px 0; color: #666; font-size: 14px; line-height: 1.4;">
              ${note.content ? (note.content.length > 100 ? note.content.substring(0, 100) + '...' : note.content) : '无内容'}
            </p>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="
                background: ${COLORS[note.category] || '#54a0ff'}; 
                color: white;
                padding: 4px 10px; 
                border-radius: 12px; 
                font-size: 12px;
                font-weight: 500;
              ">
                ${note.category || '其他'}
              </span>
              <span style="font-size: 12px; color: #999;">
                ${note.createdAt ? new Date(note.createdAt).toLocaleDateString('zh-CN') : '未知日期'}
              </span>
            </div>
            ${note.location ? `
              <div style="margin-top: 8px; font-size: 12px; color: #007bff; display: flex; align-items: center; gap: 4px;">
                <span>📍</span>
                <span>${note.location}</span>
              </div>
            ` : ''}
            ${note.isRemoteMode ? `
              <div style="margin-top: 6px; font-size: 11px; color: #f57c00; display: flex; align-items: center; gap: 4px;">
                <span>🌐</span>
                <span>远程记录${note.locationDeviation ? ` (偏差: ${(note.locationDeviation / 1000).toFixed(1)}km)` : ''}</span>
              </div>
            ` : ''}
          </div>
        `;
        
        marker.bindPopup(popupContent);
        markerCluster.addLayer(marker);
      } catch (error) {
        console.error('❌ 创建标记失败:', error, note);
      }
    });

    // 添加聚类组到地图
    map.addLayer(markerCluster);
    
    // 添加调试信息
    console.log('标记数量:', validNotes.length);
    console.log('聚类组标记数量:', markerCluster.getLayers().length);

    /**
     * 自动调整地图视图
     * 让地图自动缩放至包含所有标记的最佳范围
     */
    if (validNotes.length > 0) {
      setTimeout(() => {
        try {
          const bounds = markerCluster.getBounds();
          if (bounds && bounds.isValid()) {
             // 使用聚类组的边界（带15%的内边距）
            map.fitBounds(bounds.pad(0.15)); // 增加padding
          } else {
            // 如果聚类边界无效，使用所有标记的边界
            const markersGroup = window.L.featureGroup(
              validNotes.map(note => window.L.marker([note.latitude, note.longitude]))
            );
            map.fitBounds(markersGroup.getBounds().pad(0.15));
          }
        } catch (error) {
          console.error('❌ 调整地图视图失败:', error);
        }
      }, 100);
    }

    return () => {
      if (map && markerCluster) {
        map.removeLayer(markerCluster);
      }
    };
  }, [map, notes, pluginLoaded]);

  return null;
};