import { useState, useEffect, useRef } from 'react';
import { Note } from '../../../services/noteApi';

export const usePlayback = (notes: Note[]) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentNoteIndex, setCurrentNoteIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const animationRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (isPlaying && notes.length > 0) {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setCurrentNoteIndex(prevIndex => 
              prevIndex === notes.length - 1 ? 0 : prevIndex + 1
            );
            return 0;
          }
          return prev + (100 / 150);
        });
      }, 10);
      
      animationRef.current = interval;
    } else {
      if (animationRef.current) {
        clearInterval(animationRef.current);
      }
    }

    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current);
      }
    };
  }, [isPlaying, notes.length]);

  const handlePlayPause = () => {
    if (notes.length === 0) return;
    setIsPlaying(!isPlaying);
  };

  const handlePrevious = () => {
    if (notes.length === 0) return;
    setCurrentNoteIndex(prev => prev === 0 ? notes.length - 1 : prev - 1);
    setProgress(0);
  };

  const handleNext = () => {
    if (notes.length === 0) return;
    setCurrentNoteIndex(prev => prev === notes.length - 1 ? 0 : prev + 1);
    setProgress(0);
  };

  const handleNoteClick = (index: number) => {
    if (notes.length === 0) return;
    setCurrentNoteIndex(index);
    setProgress(0);
    setIsPlaying(false);
  };

  return {
    isPlaying,
    currentNoteIndex,
    progress,
    handlePlayPause,
    handlePrevious,
    handleNext,
    handleNoteClick,
    currentNote: notes[currentNoteIndex]
  };
};