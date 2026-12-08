/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  /** API key gratuita dos basemaps CARTO (https://carto.com/basemaps/apikey) */
  readonly VITE_CARTO_KEY?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// leaflet.heat não possui tipos oficiais; estende L em runtime.
declare module 'leaflet.heat';
