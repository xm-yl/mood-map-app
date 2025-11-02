import React from 'react';
import { Note } from '../../../services/noteApi';

interface MapViewProps {
  notes: Note[];
  currentNoteIndex: number;
  currentNote?: Note;
  onNoteClick: (index: number) => void;
}

export const MapView: React.FC<MapViewProps> = ({
  notes,
  currentNoteIndex,
  currentNote,
  onNoteClick
}) => {
  return (
    <div className="map-view">
      <div className="map-container">
        <div className="abstract-map">
          <div className="map-center"></div>
          
          {notes.map((note, index) => {
            const baseLat = 30.535;
            const baseLng = 114.36;
            const latDiff = note.latitude - baseLat;
            const lngDiff = note.longitude - baseLng;
            const x = 50 + (lngDiff * 1000);
            const y = 50 - (latDiff * 1000);
            
            return (
              <div
                key={note.id}
                className={`map-point ${index === currentNoteIndex ? 'active' : ''} ${note.category}`}
                style={{
                  left: `${Math.max(10, Math.min(90, x))}%`,
                  top: `${Math.max(10, Math.min(90, y))}%`
                }}
                onClick={() => onNoteClick(index)}
              >
                <div className="point-pulse"></div>
                <div className="point-core"></div>
                <div className="point-label">{note.title}</div>
                
                <svg className="connection-line" width="100%" height="100%">
                  <line
                    x1="50%"
                    y1="50%"
                    x2={`${Math.max(10, Math.min(90, x))}%`}
                    y2={`${Math.max(10, Math.min(90, y))}%`}
                    stroke="rgba(0,123,255,0.3)"
                    strokeWidth="1"
                  />
                </svg>
              </div>
            );
          })}
          
          <div className="map-grid">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={`h-${i}`} className="grid-line horizontal"></div>
            ))}
            {Array.from({ length: 5 }, (_, i) => (
              <div key={`v-${i}`} className="grid-line vertical"></div>
            ))}
          </div>
          
          <div className="active-note-overlay">
            <div className="active-note-card">
              <h3>{currentNote?.title}</h3>
              <p className="note-excerpt">{currentNote?.content}</p>
              <div className="note-meta">
                <span className="category-badge">{currentNote?.category}</span>
                <span className="location">{currentNote?.location}</span>
                <span className="date">
                  {currentNote ? new Date(currentNote.createdAt).toLocaleDateString() : ''}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="map-notes-list">
        {notes.map((note, index) => (
          <div
            key={note.id}
            className={`map-note-item ${index === currentNoteIndex ? 'active' : ''}`}
            onClick={() => onNoteClick(index)}
          >
            <div className="note-preview">
              <div className="note-color-indicator" data-category={note.category}></div>
              <div className="note-info">
                <h4>{note.title}</h4>
                <p>{note.location}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};