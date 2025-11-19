export const COLORS: Record<string, string> = {
  '美食': '#ff6b6b',
  '景点': '#4ecdc4', 
  '学习': '#45b7d1',
  '工作': '#96ceb4',
  '生活': '#feca57',
  '娱乐': '#ff9ff3',
  '其他': '#54a0ff'
};

export const DEFAULT_CENTER: [number, number] = [30.535, 114.36];
export const DEFAULT_ZOOM = 13;


// 天地图
export const TILE_LAYER_ATTRIBUTION = '&copy; <a href="https://www.tianditu.gov.cn/">天地图</a>';
export const TILE_LAYER_URL = 'https://t0.tianditu.gov.cn/vec_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=vec&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=4ce16f8019ee54e599d43aaac3daf6ad';
export const ANNOTATION_LAYER_URL = 'https://t0.tianditu.gov.cn/cta_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cta&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=4ce16f8019ee54e599d43aaac3daf6ad';