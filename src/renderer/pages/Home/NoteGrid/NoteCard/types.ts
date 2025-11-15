// NoteCard/types.ts
import { Note } from '../../../../services/noteApi';

export interface NoteWithFavorite extends Note {
  isFavorited?: boolean;
  favoriteCount?: number;
}

export interface NoteCardProps {
  note: NoteWithFavorite;
  isScrollable: boolean;
  onNoteClick: (note: NoteWithFavorite) => void;
  onToggleFavorite: (noteId: string, e: React.MouseEvent) => void;
  onCheckScrollable: (noteId: string) => void;
  contentRefs: React.MutableRefObject<{ [key: string]: HTMLParagraphElement | null }>;
}