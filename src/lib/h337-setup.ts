// Expõe o heatmap.js como global ANTES do plugin leaflet-heatmap carregar —
// o UMD do plugin procura window.h337 quando não roda em CommonJS.
// @ts-ignore — sem tipos publicados
import h337 from 'heatmap.js';

(window as any).h337 = h337;
