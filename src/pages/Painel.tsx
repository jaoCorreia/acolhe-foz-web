import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { api } from '../api/client';
import { TopBar } from '../components/Layout';
import { exportExcel, exportPdf } from '../lib/export';
import type { Demographics, DashboardSummary, NameValue } from '../api/types';

const BLUE = '#5b8ef9';
const PALETTE = ['#5b8ef9', '#7a4f86', '#3a8f6a', '#f2a44d', '#ef6360', '#3f6fd6'];

function fmt(n: number) {
  return n.toLocaleString('pt-BR');
}

const GENDER_LABELS: Record<string, string> = { MASC: 'Masculino', FEM: 'Feminino', OUTRO: 'Outro' };

export default function Painel() {
  const summary = useQuery({
    queryKey: ['summary'],
    queryFn: async () => (await api.get<DashboardSummary>('/dashboard/summary')).data,
  });
  const series = useQuery({
    queryKey: ['timeseries'],
    queryFn: async () => (await api.get('/dashboard/timeseries', { params: { granularity: 'day' } })).data,
  });
  const demo = useQuery({
    queryKey: ['demographics'],
    queryFn: async () => (await api.get<Demographics>('/dashboard/demographics')).data,
  });
  const violations = useQuery({
    queryKey: ['violations'],
    queryFn: async () => (await api.get<NameValue[]>('/dashboard/violations')).data,
  });

  const s = summary.data;
  const seriesData = (series.data ?? []).map((d: any) => ({
    label: new Date(d.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    total: d.total,
  }));
  const genderData = (demo.data?.gender ?? []).map((g) => ({ ...g, name: GENDER_LABELS[g.label] ?? g.label }));

  // Monta as seções do relatório geral (PDF/Excel) a partir dos dados do painel.
  async function buildReportSections() {
    const occupancy = (await api.get('/dashboard/occupancy')).data as any[];
    const kpis: (string | number)[][] = [
      ['Abordagens no mês', s?.approachesMonth ?? 0],
      ['Abordagens hoje', s?.approachesToday ?? 0],
      ['Novas pessoas no mês', s?.newPersonsMonth ?? 0],
      ['Total de pessoas cadastradas', s?.totalPersons ?? 0],
      ['Encaminhamentos (total)', s?.referralsTotal ?? 0],
      ['Taxa de confirmação de encaminhamentos', `${s?.referralsConfirmedRate ?? 0}%`],
      ['Ocupação da rede', `${s?.networkOccupancyRate ?? 0}%`],
      ['Casas em capacidade crítica', s?.criticalShelters ?? 0],
    ];
    return {
      kpis,
      serie: (series.data ?? []).map((d: any) => [new Date(d.date).toLocaleDateString('pt-BR'), d.total]),
      genero: genderData.map((g) => [g.name, g.value]),
      faixa: (demo.data?.ageGroups ?? []).map((g: any) => [g.label, g.value]),
      violacoes: (violations.data ?? []).map((v) => [prettyEnum(v.label), `${v.pct}%`]),
      ocupacao: occupancy.map((o) => [o.name, `${o.currentOccupancy}/${o.totalCapacity}`, `${o.occupancyRate}%`, o.isCritical ? 'CRÍTICO' : 'OK']),
    };
  }

  async function doExport(kind: 'pdf' | 'excel') {
    const r = await buildReportSections();
    if (kind === 'excel') {
      exportExcel('relatorio_geral', [
        { name: 'Indicadores', headers: ['Indicador', 'Valor'], rows: r.kpis },
        { name: 'Abordagens por dia', headers: ['Data', 'Total'], rows: r.serie },
        { name: 'Gênero', headers: ['Gênero', 'Total'], rows: r.genero },
        { name: 'Faixa etária', headers: ['Faixa', 'Total'], rows: r.faixa },
        { name: 'Violações', headers: ['Violação', '%'], rows: r.violacoes },
        { name: 'Ocupação', headers: ['Casa', 'Vagas', 'Taxa', 'Situação'], rows: r.ocupacao },
      ]);
    } else {
      exportPdf('relatorio_geral', 'Relatório geral de gestão', 'Indicadores consolidados do período', [
        { title: 'Indicadores-chave', headers: ['Indicador', 'Valor'], rows: r.kpis },
        { title: 'Ocupação da rede por casa', headers: ['Casa', 'Vagas', 'Taxa', 'Situação'], rows: r.ocupacao },
        { title: 'Perfil — gênero', headers: ['Gênero', 'Total'], rows: r.genero },
        { title: 'Perfil — faixa etária', headers: ['Faixa', 'Total'], rows: r.faixa },
        { title: 'Violações mais registradas', headers: ['Violação', '%'], rows: r.violacoes },
      ]);
    }
  }

  return (
    <>
      <TopBar
        title="Painel geral"
        sub="Visão consolidada"
        actions={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="btn ghost" style={{ padding: '9px 14px', fontSize: 12.5 }} onClick={() => doExport('excel')}>Exportar Excel</button>
            <button className="btn ghost" style={{ padding: '9px 14px', fontSize: 12.5 }} onClick={() => doExport('pdf')}>Exportar PDF</button>
          </div>
        }
      />
      <div className="content">
        {/* KPIs */}
        <div className="row">
          <div className="card kpi">
            <div className="label">Abordagens (mês)</div>
            <div className="value">{s ? fmt(s.approachesMonth) : '—'}</div>
            <div className="delta">{s ? `${fmt(s.approachesToday)} hoje` : ''}</div>
          </div>
          <div className="card kpi">
            <div className="label">Novas pessoas</div>
            <div className="value" style={{ color: BLUE }}>{s ? fmt(s.newPersonsMonth) : '—'}</div>
            <div className="delta">no mês corrente</div>
          </div>
          <div className="card kpi">
            <div className="label">Encaminhamentos</div>
            <div className="value">{s ? fmt(s.referralsTotal) : '—'}</div>
            <div className="delta up">{s ? `${s.referralsConfirmedRate}% confirmados` : ''}</div>
          </div>
          <div className="card kpi">
            <div className="label">Ocupação da rede</div>
            <div className="value" style={{ color: s && s.networkOccupancyRate >= 90 ? 'var(--orange)' : 'var(--text)' }}>
              {s ? `${s.networkOccupancyRate}%` : '—'}
            </div>
            <div className={`delta ${s && s.criticalShelters > 0 ? 'warn' : ''}`}>
              {s ? `${s.criticalShelters} casa(s) em alerta` : ''}
            </div>
          </div>
        </div>

        {/* charts */}
        <div className="row" style={{ alignItems: 'stretch' }}>
          <div className="card" style={{ flex: 1.6, display: 'flex', flexDirection: 'column' }}>
            <div className="section-title">Abordagens por dia</div>
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={seriesData} margin={{ top: 16, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="ts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={BLUE} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={BLUE} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fill: '#5e6b80', fontSize: 10 }} interval="preserveStartEnd" />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="total" stroke={BLUE} strokeWidth={2.5} fill="url(#ts)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div className="section-title">Gênero</div>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={genderData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={70} paddingAngle={2}>
                  {genderData.map((_, i) => (
                    <Cell key={i} fill={PALETTE[i % PALETTE.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {genderData.map((g, i) => (
                <Legend key={g.label} color={PALETTE[i % PALETTE.length]} label={g.name} value={g.value} />
              ))}
            </div>
          </div>

          <div className="card" style={{ flex: 1.2, display: 'flex', flexDirection: 'column' }}>
            <div className="section-title">Violações mais registradas</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11, marginTop: 12 }}>
              {(violations.data ?? []).slice(0, 5).map((v) => (
                <div key={v.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                    <span>{prettyEnum(v.label)}</span>
                    <span className="muted">{v.pct}%</span>
                  </div>
                  <div className="bar-track" style={{ height: 7 }}>
                    <div
                      className="bar-fill"
                      style={{ width: `${v.pct}%`, background: 'linear-gradient(90deg,#ff7a1a,#ff3b30)' }}
                    />
                  </div>
                </div>
              ))}
              {!violations.data?.length && <span className="muted" style={{ fontSize: 12 }}>Sem dados no período.</span>}
            </div>
          </div>
        </div>

        {/* age + nationality */}
        <div className="row">
          <div className="card" style={{ flex: 1 }}>
            <div className="section-title">Faixa etária</div>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={demo.data?.ageGroups ?? []}>
                <XAxis dataKey="label" tick={{ fill: '#8a97ad', fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} fill={BLUE} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card" style={{ flex: 1 }}>
            <div className="section-title">Nacionalidade</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 14 }}>
              {(demo.data?.nationality ?? []).slice(0, 6).map((n, i) => (
                <Legend key={n.label} color={PALETTE[i % PALETTE.length]} label={n.label} value={n.value} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const tooltipStyle = {
  background: '#10141d',
  border: '1px solid rgba(255,255,255,.1)',
  borderRadius: 8,
  color: '#eef3fb',
  fontSize: 12,
};

function Legend({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5 }}>
      <span style={{ width: 9, height: 9, borderRadius: 2, background: color }} />
      {prettyEnum(label)} <span style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}>{value}</span>
    </div>
  );
}

export function prettyEnum(s: string) {
  return s
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
