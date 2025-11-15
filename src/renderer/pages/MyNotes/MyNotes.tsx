import React, { useState } from 'react';
import { useNotesData } from './useNotesData.ts';
import { usePlayback } from './usePlayback.ts';
import { NotesHeader } from './NotesHeader';
import { PlaybackControls } from './PlaybackControls';
import { TimelineView } from './TimelineView';
import { MapView } from './MapView';
import { LoadingStates } from './LoadingStates';
import './MyNotes.css';

// MyNotes.tsx - 简化版本
const MyNotes: React.FC = () => {
  const [viewMode, setViewMode] = useState<'timeline' | 'map'>('timeline');
  const { 
    notes,
    loading, 
    error,
    deleteNote, 
    toggleNoteVisibility 
  } = useNotesData();

  // 处理加载/错误/空状态
  if (loading || error || notes.length === 0) {
    return (
      <div className="my-notes-page">
        <LoadingStates 
          loading={loading}
          error={error}
          isEmpty={notes.length === 0}
        />
      </div>
    );
  }

  return (
    <div className="my-notes-page">
      <NotesHeader 
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        notesCount={notes.length}
      />

      <div className="notes-content">
        {viewMode === 'timeline' ? (
          <TimelineView 
            notes={notes}
            currentNoteIndex={-1} // 不再需要当前选中
            onNoteClick={() => {}} // 空函数
            onDeleteNote={deleteNote}
            onToggleNoteVisibility={toggleNoteVisibility}
          />
        ) : (
          <MapView 
            notes={notes}
            currentNoteIndex={-1} // 不再需要当前选中
            onNoteClick={() => {}} // 空函数
            currentNote={undefined}
          />
        )}
      </div>
    </div>
  );
};

export default MyNotes;