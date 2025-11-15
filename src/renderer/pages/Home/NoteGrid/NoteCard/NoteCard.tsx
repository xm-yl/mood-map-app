// NoteCard/NoteCard.tsx
import React from 'react';
import { NoteCardProps } from './types';
import { NoteHeader } from './NoteHeader';
import { NoteContent } from './NoteContent';
import { NoteFooter } from './NoteFooter';
import { parseTags } from './utils.ts';

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  isScrollable,
  onNoteClick,
  onToggleFavorite,
  onCheckScrollable,
  contentRefs
}) => {
  const tags = parseTags(note.tags);
  const hasTags = tags.length > 0;

  return (
    <div 
      className="note-card"
      onClick={() => onNoteClick(note)}
    >
      <NoteHeader 
        note={note} 
        onToggleFavorite={onToggleFavorite}
      />
      
      <NoteContent 
        note={note}
        tags={tags}
        hasTags={hasTags}
        isScrollable={isScrollable}
        contentRefs={contentRefs}
        onCheckScrollable={onCheckScrollable}
      />
      
      <NoteFooter note={note} />
    </div>
  );
};