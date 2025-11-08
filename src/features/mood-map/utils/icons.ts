import { Icon } from 'leaflet';
import { COLORS } from './constants.ts';

export const createNoteIcon = (category: string): Icon => {
  const color = COLORS[category] || '#54a0ff';
  
  const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
      <circle cx="16" cy="16" r="14" fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="16" cy="16" r="12" fill="white" opacity="0.3"/>
    </svg>
  `;
  
  return new Icon({
    iconUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};