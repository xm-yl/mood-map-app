// hooks/useNotesData.ts
import { useState, useEffect } from 'react';
import { noteApi, Note } from '../../../../services/noteApi.ts';
import { favoriteApi } from '../../../../services/favoriteApi.ts';
import { NoteWithFavorite } from '../NoteCard/types';

export const useNotesData = () => {
  const [notes, setNotes] = useState<NoteWithFavorite[]>([]);
  const [allNotes, setAllNotes] = useState<NoteWithFavorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCloudNotes = async () => {
      try {
        setLoading(true);
        const cloudNotes = await noteApi.getCloudNotes();
        
        const noteIds = cloudNotes.map(note => note.id);
        const favoriteStatus = await favoriteApi.getBatchStatus(noteIds);
        
        const notesWithFavorite = cloudNotes.map(note => ({
          ...note,
          isFavorited: favoriteStatus[note.id] || false,
          favoriteCount: note.favorite_count || 0
        }));
        
        setNotes(notesWithFavorite);
        setAllNotes(notesWithFavorite);
      } catch (err) {
        console.error('❌ 获取云端笔记失败:', err);
        setError(err instanceof Error ? err.message : '未知错误');
      } finally {
        setLoading(false);
      }
    };

    fetchCloudNotes();
  }, []);

  const updateNotes = (noteId: string, updates: Partial<NoteWithFavorite>) => {
    const updateFn = (prevNotes: NoteWithFavorite[]) => 
      prevNotes.map(note => 
        note.id === noteId ? { ...note, ...updates } : note
      );
    
    setNotes(updateFn);
    setAllNotes(updateFn);
  };

  return {
    notes,
    allNotes,
    loading,
    error,
    setNotes,
    setAllNotes,
    updateNotes
  };
};