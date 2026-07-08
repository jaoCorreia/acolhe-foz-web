// Ordem importa: o setup do global h337 precisa rodar antes do plugin.
import './h337-setup';
// @ts-ignore — sem tipos publicados
import HeatmapOverlay from 'leaflet-heatmap';

export default HeatmapOverlay;
