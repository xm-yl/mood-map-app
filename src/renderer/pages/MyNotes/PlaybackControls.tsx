import React from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';

interface PlaybackControlsProps {
  isPlaying: boolean;
  currentNoteIndex: number;
  progress: number;
  totalNotes: number;
  currentNote?: any;
  handlePlayPause: () => void;
  handlePrevious: () => void;
  handleNext: () => void;
}

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  currentNoteIndex,
  progress,
  totalNotes,
  currentNote,
  handlePlayPause,
  handlePrevious,
  handleNext
}) => {
  return (
    <div className="playback-controls">
      <div className="controls-left">
        <button className="control-btn" onClick={handlePrevious}>
          <SkipBack size={16} />
        </button>
        <button className="play-pause-btn" onClick={handlePlayPause}>
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button className="control-btn" onClick={handleNext}>
          <SkipForward size={16} />
        </button>
      </div>
      
      <div className="progress-section">
        <div className="note-info">
          <span className="note-title">{currentNote?.title || '无标题'}</span>
          <span className="note-date">
            {currentNote ? new Date(currentNote.createdAt).toLocaleDateString() : ''}
          </span>
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      
      <div className="controls-right">
        <span className="progress-text">
          {currentNoteIndex + 1} / {totalNotes}
        </span>
      </div>
    </div>
  );
};