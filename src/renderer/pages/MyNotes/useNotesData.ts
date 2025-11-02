import { useState, useEffect } from 'react';
import { Note } from '../../services/noteApi.ts';
import { noteApi } from '../../services/noteApi.ts';

export const useNotesData = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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

    fetchNotes();
  }, []);

  const sortedNotes = [...notes].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return { notes: sortedNotes, loading, error, refetch: () => {} };
};