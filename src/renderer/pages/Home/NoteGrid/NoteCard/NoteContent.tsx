// NoteCard/NoteContent.tsx
import React from 'react';
import { Tag } from 'lucide-react';
import { NoteWithFavorite } from './types.ts';

interface NoteContentProps {
  note: NoteWithFavorite;
  tags: string[];
  hasTags: boolean;
  isScrollable: boolean;
  contentRefs: React.MutableRefObject<{ [key: string]: HTMLParagraphElement | null }>;
  onCheckScrollable: (noteId: string) => void;
}

export const NoteContent: React.FC<NoteContentProps> = ({
  note,
  tags,
  hasTags,
  isScrollable,
  contentRefs,
  onCheckScrollable
}) => (
  <div className="note-content">
    <div className="content-container">
      <p 
        ref={el => contentRefs.current[note.id] = el}
        className="note-description"
        onScroll={() => onCheckScrollable(note.id)}
      >
        {note.content}
      </p>
    </div>
    
    {hasTags && (
      <div className="note-tags-section">
        <div className="tags-header">
          <Tag size={12} />
          <span>标签</span>
        </div>
        <div className="note-tags-container">
          {tags.map((tag, index) => (
            <span key={index} className="note-tag">
              {tag}
            </span>
          ))}
        </div>
      </div>
    )}
  </div>
);