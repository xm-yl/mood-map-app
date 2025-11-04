import { useState, useEffect } from 'react';
import { Note } from '../../services/noteApi.ts';
import { noteApi } from '../../services/noteApi.ts';

export const useNotesData = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 加载笔记
  const fetchNotes = async () => {
    try {
      setLoading(true);
      const notesData = await noteApi.getAllNotes();
      setNotes(notesData);
      setError(null);
    } catch (err) {
      console.error('❌ 获取笔记失败:', err);
      setError('获取笔记失败，请检查网络连接');
    } finally {
      setLoading(false);
    }
  };

  // 删除笔记
  const deleteNote = async (noteId: string) => {
    try {
      const success = await noteApi.deleteNote(noteId);
      if (success) {
        // 从状态中移除已删除的笔记
        setNotes(prevNotes => prevNotes.filter(note => note.id !== noteId));
        console.log('✅ 笔记删除成功');
        return true;
      } else {
        console.error('❌ 笔记删除失败');
        return false;
      }
    } catch (err) {
      console.error('❌ 删除笔记失败:', err);
      setError('删除笔记失败');
      return false;
    }
  };

  // 切换笔记可见性（公开/私有）
  const toggleNoteVisibility = async (noteId: string, isPublic: boolean) => {
    try {
      const success = await noteApi.updateNoteVisibility(noteId, isPublic);
      if (success) {
        // 更新笔记状态
        setNotes(prevNotes => 
          prevNotes.map(note => 
            note.id === noteId ? { ...note, isPublic } : note
          )
        );
        console.log(`✅ 笔记已${isPublic ? '公开' : '设为私有'}`);
        return true;
      } else {
        console.error('❌ 更新可见性失败');
        return false;
      }
    } catch (err) {
      console.error('❌ 更新可见性失败:', err);
      setError('更新可见性失败');
      return false;
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const sortedNotes = [...notes].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return { 
    notes: sortedNotes, 
    loading, 
    error, 
    refetch: fetchNotes,
    deleteNote,  // 暴露删除方法
    toggleNoteVisibility  // 暴露切换可见性方法
  };
};