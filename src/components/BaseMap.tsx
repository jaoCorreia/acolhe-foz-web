import { TileLayer } from 'react-leaflet';

/**
 * Camada base dos mapas (tema escuro CARTO Dark Matter).
 *
 * Desde 2026 os basemaps da CARTO exigem API key (gratuita, em
 * https://carto.com/basemaps/apikey). Sem ela os tiles aparecem com a marca
 * d'água "API KEY REQUIRED". Defina VITE_CARTO_KEY no .env.
 *
 * Sem chave (padrão), usa os tiles gratuitos do OpenStreetMap escurecidos via
 * CSS (classe .map-tiles-dark em theme.css) para combinar com o tema dark.
 */
const CARTO_KEY = import.meta.env.VITE_CARTO_KEY?.trim();

export function BaseMap() {
  if (CARTO_KEY) {
    return (
      <TileLayer
        url={`https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(CARTO_KEY)}`}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        subdomains="abcd"
        maxZoom={20}
      />
    );
  }

  return (
    <TileLayer
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      className="map-tiles-dark"
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      maxZoom={19}
    />
  );
}
