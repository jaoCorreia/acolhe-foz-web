import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
// heatmap.js + plugin Leaflet: raio em escala geográfica (scaleRadius) e
// núcleos saturados — qualidade muito superior ao leaflet.heat.
import HeatmapOverlay from '../lib/heatmap-overlay';
import { api } from '../api/client';
import { TopBar } from '../components/Layout';
import type { HeatPoint } from '../api/types';

const FOZ_CENTER: [number, number] = [-25.5163, -54.5854];

interface TopLocation {
  name: string;
  total: number;
  lat: number;
  lng: number;
}

// Gradiente no estilo clássico de rastreamento (referência segcontrole):
// transição rápida verde→amarelo→vermelho, núcleo vermelho dominante.
const GRADIENT: Record<string, string> = {
  '0.15': '#1d4ed8',
  '0.30': '#06b6d4',
  '0.45': '#22c55e',
  '0.60': '#eab308',
  '0.75': '#f97316',
  '0.90': '#dc2626',
  '1.0': '#a31515',
};

function HeatLayer({ points }: { points: HeatPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    const layer = new HeatmapOverlay({
      // Raio em GRAUS de lat/lng (~220 m) — acompanha o zoom, não vira névoa.
      radius: 0.002,
      scaleRadius: true,
      useLocalExtrema: false,
      maxOpacity: 0.85,
      minOpacity: 0.05,
      blur: 0.75,
      latField: 'lat',
      lngField: 'lng',
      valueField: 'value',
      gradient: GRADIENT,
    });
    layer.addTo(map);
    const max = Math.max(...points.map((p) => p.weight), 1);
    layer.setData({
      // max em ~25% do maior peso: os aglomerados saturam no vermelho profundo,
      // como na referência; pontos isolados ficam discretos.
      max: Math.max(2, max * 0.25),
      data: points.map((p) => ({ lat: p.lat, lng: p.lng, value: p.weight })),
    });
    return () => {
      map.removeLayer(layer);
    };
  }, [points, map]);
  return null;
}

export default function Heatmap() {
  const mapRef = useRef<L.Map | null>(null);

  const heat = useQuery({
    queryKey: ['heatmap'],
    queryFn: async () => (await api.get<HeatPoint[]>('/dashboard/heatmap')).data,
  });
  const top = useQuery({
    queryKey: ['top-locations'],
    queryFn: async () => (await api.get<TopLocation[]>('/dashboard/top-locations')).data,
  });

  const locations = (top.data ?? []).filter((l) => l.total > 1);
  const maxTotal = Math.max(...locations.map((l) => l.total), 1);
  const totalApproaches = (heat.data ?? []).reduce((acc, p) => acc + p.weight, 0);

  function flyTo(l: TopLocation) {
    mapRef.current?.flyTo([l.lat, l.lng], 16, { duration: 0.8 });
  }

  return (
    <>
      <TopBar
        title="Mapa de calor de abordagens"
        sub={`${totalApproaches.toLocaleString('pt-BR')} abordagens georreferenciadas`}
      />
      <div className="content split">
        {/* Ranking por nome — onde e quanto, em texto */}
        <div className="card side-panel">
          <div className="section-title">Locais com mais abordagens</div>
          {locations.map((l, i) => (
            <button
              key={l.name}
              onClick={() => flyTo(l)}
              title="Clique para aproximar no mapa"
              style={{
                display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                background: 'var(--panel-2)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '10px 12px', cursor: 'pointer', textAlign: 'left',
              }}
            >
              <span style={{ color: 'var(--text-dim)', fontSize: 11, fontWeight: 700, width: 18 }}>{i + 1}º</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', color: 'var(--text)', fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {l.name}
                </span>
                <span className="bar-track" style={{ display: 'block', height: 5, marginTop: 5 }}>
                  <span className="bar-fill" style={{ display: 'block', width: `${Math.round((l.total / maxTotal) * 100)}%`, background: 'linear-gradient(90deg,#f97316,#dc2626)', height: '100%' }} />
                </span>
              </span>
              <span style={{ color: '#f2a44d', fontWeight: 800, fontSize: 15 }}>{l.total}</span>
            </button>
          ))}
          {!locations.length && <span className="muted" style={{ fontSize: 12 }}>Sem dados no período.</span>}

          {/* Legenda contínua, como nas referências */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div style={{ height: 10, borderRadius: 99, background: 'linear-gradient(90deg,#1e40af,#0ea5e9,#22c55e,#eab308,#f97316,#dc2626)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
              <span className="muted" style={{ fontSize: 10.5 }}>Menos abordagens</span>
              <span className="muted" style={{ fontSize: 10.5 }}>Mais abordagens</span>
            </div>
          </div>
        </div>

        {/* Mapa: somente o calor — sem marcadores nem números */}
        <div className="card" style={{ flex: 1, padding: 0, minWidth: 0, width: '100%' }}>
          <div className="map-box">
            <MapContainer center={FOZ_CENTER} zoom={14} style={{ height: '100%', width: '100%' }} ref={mapRef}>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; OpenStreetMap &copy; CARTO'
              />
              {heat.data && <HeatLayer points={heat.data} />}
            </MapContainer>
          </div>
        </div>
      </div>
    </>
  );
}
