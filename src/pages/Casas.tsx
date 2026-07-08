import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { TopBar } from '../components/Layout';
import { prettyEnum } from './Painel';
import type { ShelterOccupancy } from '../api/types';

function barClass(rate: number) {
  if (rate >= 100) return 'crit';
  if (rate >= 90) return 'warn';
  return 'ok';
}

export default function Casas() {
  const { data } = useQuery({
    queryKey: ['occupancy'],
    queryFn: async () => (await api.get<ShelterOccupancy[]>('/dashboard/occupancy')).data,
  });
  const shelters = data ?? [];
  const totalCap = shelters.reduce((a, s) => a + s.totalCapacity, 0);
  const totalOcc = shelters.reduce((a, s) => a + s.currentOccupancy, 0);
  const free = totalCap - totalOcc;
  const networkRate = totalCap ? Math.round((totalOcc / totalCap) * 100) : 0;
  const critical = shelters.filter((s) => s.isCritical).length;

  return (
    <>
      <TopBar
        title="Ocupação da rede"
        sub="Vagas em tempo real"
        actions={
          critical > 0 ? (
            <span className="badge red">{critical} casa(s) em capacidade crítica</span>
          ) : (
            <span className="badge green">Rede estável</span>
          )
        }
      />
      <div className="content">
        <div className="row">
          <div className="card kpi">
            <div className="label">Ocupação da rede</div>
            <div className="value" style={{ color: networkRate >= 90 ? 'var(--orange)' : 'var(--text)' }}>
              {networkRate}%
            </div>
            <div className="delta">{totalOcc} / {totalCap} vagas</div>
          </div>
          <div className="card kpi">
            <div className="label">Vagas livres</div>
            <div className="value" style={{ color: 'var(--green-soft)' }}>{free}</div>
          </div>
          <div className="card kpi">
            <div className="label">Casas</div>
            <div className="value" style={{ color: 'var(--blue-2)' }}>{shelters.length}</div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="section-title">Por casa de acolhimento</span>
            <span className="muted" style={{ fontSize: 11 }}>vagas ocupadas / total</span>
          </div>
          {shelters.map((s) => (
            <div key={s.id} className="shelter-row">
              <div className="shelter-name">
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{s.name}</div>
                <div className="muted" style={{ fontSize: 11 }}>{s.targetProfile.map(prettyEnum).join(' · ')}</div>
              </div>
              <div className="bar-track" style={{ flex: 1, minWidth: 140 }}>
                <div className={`bar-fill ${barClass(s.occupancyRate)}`} style={{ width: `${Math.min(s.occupancyRate, 100)}%` }} />
                {s.occupancyRate >= 100 && (
                  <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 10, fontWeight: 700, color: '#fff' }}>
                    CRÍTICO
                  </span>
                )}
              </div>
              <div className="shelter-nums">
                <span style={{ fontWeight: 700, color: s.isCritical ? 'var(--red-soft)' : 'var(--green-soft)' }}>
                  {s.currentOccupancy}/{s.totalCapacity}
                </span>{' '}
                <span className="muted" style={{ fontSize: 11 }}>· {s.occupancyRate}%</span>
              </div>
            </div>
          ))}

          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', paddingTop: 8, borderTop: '1px solid rgba(255,255,255,.05)' }}>
            <LegendItem color="#45c47e" text="Disponível (< 80%)" />
            <LegendItem color="#f2a44d" text="Atenção (80–99%)" />
            <LegendItem color="#ef6360" text="Crítico (100%)" />
          </div>
        </div>
      </div>
    </>
  );
}

function LegendItem({ color, text }: { color: string; text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
      <span style={{ width: 11, height: 11, borderRadius: 3, background: color }} />
      <span className="muted" style={{ fontSize: 11 }}>{text}</span>
    </div>
  );
}
