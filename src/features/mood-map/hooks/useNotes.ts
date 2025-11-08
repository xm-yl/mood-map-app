import { useState, useEffect } from 'react';
import { noteApi } from '../../../renderer/services/noteApi.ts';
import { Note, MapState } from '../types';

export const useNotes = (): MapState => {
  const [state, setState] = useState<MapState>({
    loading: true,
    error: null,
    notes: []
  });

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        const notesData = await noteApi.getAllNotes();
        setState({ loading: false, error: null, notes: notesData });
      } catch (err) {
        console.error('❌ 获取笔记数据失败:', err);
        setState(prev => ({ 
          ...prev, 
          loading: false, 
          error: '获取地图数据失败，请检查网络连接' 
        }));
      }
    };

    fetchNotes();
  }, []);

  return state;
};