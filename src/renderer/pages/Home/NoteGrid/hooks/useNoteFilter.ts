// hooks/useNoteFilters.ts（增强版）
import { useMemo } from 'react';
import { NoteWithFavorite } from '../NoteCard/types';
import { useLocationStore } from '../../../../../features/world-map/stores/locationStore.ts';

export const useNoteFilters = (
  allNotes: NoteWithFavorite[], 
  categoryFilter: string, 
  sortBy: string
) => {
  const { getCurrentLocation } = useLocationStore();
  
  const filteredAndSortedNotes = useMemo(() => {
    let filtered = allNotes;

    // 应用分类筛选
    if (categoryFilter && categoryFilter !== '全部') {
      filtered = filtered.filter(note => 
        note.category?.toLowerCase() === categoryFilter.toLowerCase()
      );
    }

    const currentLocationInfo = getCurrentLocation();
    const currentLocation = currentLocationInfo.currentLocation;

    // 计算距离的辅助函数
    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
      const R = 6371; // 地球半径（公里）
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      return R * c;
    };

    // 预计算所有笔记的距离（如果需要进行距离排序）
    let notesWithDistance = filtered;
    if (sortBy === 'distance' && currentLocation) {
      notesWithDistance = filtered.map(note => ({
        ...note,
        distance: calculateDistance(
          currentLocation.latitude, 
          currentLocation.longitude,
          note.latitude, 
          note.longitude
        )
      }));
    }

    // 排序映射配置
    const sortConfig: Record<string, (a: any, b: any) => number> = {
      // 距离排序
      distance: (a, b) => {
        if (!currentLocation) return 0;
        return (a.distance || 0) - (b.distance || 0);
      },
      
      // 最新发布
      latest: (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      
      // 最多收藏
      favorite: (a, b) => (b.favoriteCount || 0) - (a.favoriteCount || 0),
      
      // 评分最高
      rating: (a, b) => (b.favoriteCount || 0) - (a.favoriteCount || 0),
    };

    // 应用排序
    let sorted = [...notesWithDistance];
    const sortFunction = sortConfig[sortBy] || sortConfig.latest;
    
    if (sortBy === 'distance' && !currentLocation) {
      console.log('📍 无法进行距离排序：未获取到当前位置，使用默认排序');
      sorted.sort(sortConfig.latest);
    } else {
      sorted.sort(sortFunction);
    }

    // 移除临时添加的 distance 属性
    if (sortBy === 'distance') {
      sorted = sorted.map(({ distance, ...note }) => note);
    }

    console.log(`🔄 应用排序: ${sortBy}, 笔记数量: ${sorted.length}`);

    return sorted;
  }, [allNotes, categoryFilter, sortBy, getCurrentLocation]);

  return filteredAndSortedNotes;
};