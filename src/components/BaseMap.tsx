import { TileLayer } from 'react-leaflet';

/**
 * Camada base dos mapas (tema escuro CARTO Dark Matter).
 *
 * Desde 2026 os basemaps da CARTO exigem API key (gratuita, em
 * https://carto.com/basemaps/apikey). Sem ela os tiles aparecem com a marca
 * d'água "API KEY REQUIRED". Defina VITE_CARTO_KEY no .env.
 *
 * Se a chave não estiver definida, cai para os tiles padrão do OpenStreetMap
 * para o mapa continuar utilizável em desenvolvimento.
 */
const CARTO_KEY = import.meta.env.VITE_CARTO_KEY?.trim();

if (!CARTO_KEY && import.meta.env.DEV) {
  console.warn(
    '[BaseMap] VITE_CARTO_KEY não definida — usando tiles do OpenStreetMap. ' +
      'Peça uma chave gratuita em https://carto.com/basemaps/apikey',
  );
}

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
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      maxZoom={19}
    />
  );
}
