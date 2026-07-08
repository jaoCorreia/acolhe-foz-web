import { useQuery } from '@tanstack/react-query';
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from 'react-leaflet';
import { api } from '../api/client';
import { TopBar } from '../components/Layout';

const FOZ_CENTER: [number, number] = [-25.5163, -54.5854];
const TEAM_COLORS = ['#3f6fd6', '#7a4f86', '#3a8f6a', '#f2a44d', '#ef6360'];

interface ApproachRow {
  id: string;
  approachDate: string;
  locationName: string;
  latitude: number | null;
  longitude: number | null;
  user?: { id: string; name: string };
}

/**
 * Telemetria de viaturas em tempo real é um recurso futuro (não há GPS de
 * veículo no modelo de dados). Esta tela mostra a atividade de campo do dia
 * derivada das abordagens georreferenciadas por equipe/agente.
 */
export default function Viaturas() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const { data, dataUpdatedAt, isFetching } = useQuery({
    queryKey: ['approaches-today'],
    queryFn: async () =>
      (await api.get('/approaches', { params: { from: today.toISOString(), limit: 100 } })).data,
    // Polling: novas abordagens do app de campo aparecem em até 15s.
    // Mantém o polling mesmo com a aba em segundo plano (tela de monitoramento).
    refetchInterval: 15_000,
    refetchIntervalInBackground: true,
  });

  const rows: ApproachRow[] = data?.data ?? [];
  const geo = rows.filter((r) => r.latitude != null && r.longitude != null);

  const byAgent = new Map<string, { name: string; count: number; last?: ApproachRow }>();
  for (const r of rows) {
    const id = r.user?.id ?? 'desconhecido';
    const entry = byAgent.get(id) ?? { name: r.user?.name ?? 'Equipe', count: 0 };
    entry.count += 1;
    if (!entry.last || new Date(r.approachDate) > new Date(entry.last.approachDate)) entry.last = r;
    byAgent.set(id, entry);
  }
  const agents = [...byAgent.entries()];
  // Cor por agente (mesma ordem do painel lateral) — marcadores e painel batem.
  const agentColor = new Map(agents.map(([id], i) => [id, TEAM_COLORS[i % TEAM_COLORS.length]]));

  return (
    <>
      <TopBar
        title="Atividade de campo (hoje)"
        sub="Equipes de abordagem · derivado das abordagens georreferenciadas"
        actions={
          <span className="badge blue" title="A tela consulta a API automaticamente a cada 15 segundos">
            {isFetching
              ? 'Atualizando…'
              : `Atualizado às ${dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString('pt-BR') : '—'}`}
          </span>
        }
      />
      <div className="content split">
        <div className="card side-panel">
          <div className="section-title">Equipes em campo · {agents.length}</div>
          {agents.map(([id, a], i) => (
            <div key={id} className="card" style={{ background: 'var(--panel-2)', padding: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: TEAM_COLORS[i % TEAM_COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12, color: '#fff' }}>
                  {a.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{a.name}</div>
                  <div className="muted" style={{ fontSize: 11 }}>{a.last?.locationName ?? '—'}</div>
                </div>
                <span className="badge green">{a.count}</span>
              </div>
            </div>
          ))}
          {!agents.length && <span className="muted" style={{ fontSize: 12 }}>Sem atividade registrada hoje.</span>}
        </div>

        <div className="card" style={{ flex: 1, padding: 0, minWidth: 0, alignSelf: 'stretch', width: '100%' }}>
          <div className="map-box">
            <MapContainer center={FOZ_CENTER} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution="&copy; OpenStreetMap &copy; CARTO"
              />
              {geo.map((r) => {
                const color = agentColor.get(r.user?.id ?? 'desconhecido') ?? TEAM_COLORS[0];
                return (
                  <CircleMarker
                    key={r.id}
                    center={[r.latitude!, r.longitude!]}
                    radius={8}
                    pathOptions={{ color, fillColor: color, fillOpacity: 0.8 }}
                  >
                    <Tooltip>{r.locationName}</Tooltip>
                    <Popup>
                      <b>{r.locationName}</b>
                      <br />
                      {r.user?.name ?? 'Equipe'}
                      <br />
                      {new Date(r.approachDate).toLocaleString('pt-BR')}
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </div>
      </div>
    </>
  );
}
