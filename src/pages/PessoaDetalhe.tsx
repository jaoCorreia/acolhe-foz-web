import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { TopBar } from '../components/Layout';
import { prettyEnum } from './Painel';
import { exportExcel, exportPdf, fmtDate, fmtDay } from '../lib/export';

interface HistoryApproach {
  id: string;
  approachDate: string;
  locationName: string;
  period: 'DIA' | 'NOITE';
  demandType: string;
  seasServices: string[];
  user?: { name: string };
}
interface HistoryReferral {
  id: string;
  createdAt: string;
  destinationType: string;
  status: 'PENDENTE' | 'CONFIRMADO' | 'RECUSADO' | 'CANCELADO';
  confirmedAt: string | null;
  notes: string | null;
  shelter?: { name: string } | null;
  approach?: { approachDate: string; locationName: string } | null;
}
interface HistoryStay {
  id: string;
  checkInAt: string;
  checkOutAt: string | null;
  exitReason: string | null;
  shelter?: { name: string } | null;
}
interface PersonFull {
  id: string;
  name: string;
  cpf: string | null;
  birthDate: string | null;
  gender: string;
  region: string | null;
  nationality: string | null;
  ethnicity: string | null;
  education: string | null;
  incomeType: string | null;
  ticketOriginCity: string | null;
  notes: string | null;
  createdAt: string;
  stats: { totalApproaches: number; totalReferrals: number; totalStays: number; lastApproachAt: string | null };
  approaches: HistoryApproach[];
  referrals: HistoryReferral[];
  stays: HistoryStay[];
}

const STATUS_BADGE: Record<string, string> = {
  CONFIRMADO: 'green',
  PENDENTE: 'orange',
  RECUSADO: 'red',
  CANCELADO: 'red',
};

function age(birth: string | null) {
  if (!birth) return null;
  return Math.floor((Date.now() - new Date(birth).getTime()) / 3.15576e10);
}

export default function PessoaDetalhe() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();

  const { data: p, isLoading } = useQuery({
    queryKey: ['person', id],
    queryFn: async () => (await api.get<PersonFull>(`/persons/${id}`)).data,
    enabled: !!id,
  });

  function doExportPdf() {
    if (!p) return;
    exportPdf(`prontuario_${p.name.split(' ')[0].toLowerCase()}`, `Prontuário — ${p.name}`, resumoLinha(p), [
      {
        title: 'Identificação',
        headers: ['Campo', 'Valor'],
        rows: [
          ['Nome', p.name],
          ['CPF', p.cpf ?? 'Não informado'],
          ['Nascimento', p.birthDate ? `${fmtDay(p.birthDate)} (${age(p.birthDate)} anos)` : 'Não informado'],
          ['Gênero', prettyEnum(p.gender)],
          ['Região de origem', p.region ? prettyEnum(p.region) : '—'],
          ['Cidade de procedência', p.ticketOriginCity ?? '—'],
          ['Nacionalidade', p.nationality ?? '—'],
          ['Escolaridade', p.education ? prettyEnum(p.education) : '—'],
          ['Renda/benefício', p.incomeType ? prettyEnum(p.incomeType) : '—'],
          ['Cadastrado em', fmtDay(p.createdAt)],
        ],
      },
      {
        title: `Abordagens (${p.approaches.length})`,
        headers: ['Data', 'Local', 'Período', 'Demanda', 'Agente'],
        rows: p.approaches.map((a) => [fmtDate(a.approachDate), a.locationName, a.period, prettyEnum(a.demandType), a.user?.name ?? '—']),
      },
      {
        title: `Encaminhamentos (${p.referrals.length})`,
        headers: ['Data', 'Destino', 'Casa', 'Status', 'Confirmado em'],
        rows: p.referrals.map((r) => [fmtDate(r.createdAt), r.destinationType, r.shelter?.name ?? '—', r.status, fmtDate(r.confirmedAt)]),
      },
      {
        title: `Acolhimentos (${p.stays.length})`,
        headers: ['Casa', 'Entrada', 'Saída', 'Motivo da saída'],
        rows: p.stays.map((s) => [s.shelter?.name ?? '—', fmtDate(s.checkInAt), fmtDate(s.checkOutAt), s.exitReason ? prettyEnum(s.exitReason) : 'Em acolhimento']),
      },
    ]);
  }

  function doExportExcel() {
    if (!p) return;
    exportExcel(`prontuario_${p.name.split(' ')[0].toLowerCase()}`, [
      {
        name: 'Identificação',
        headers: ['Campo', 'Valor'],
        rows: [
          ['Nome', p.name],
          ['CPF', p.cpf ?? ''],
          ['Nascimento', p.birthDate ?? ''],
          ['Gênero', p.gender],
          ['Região de origem', p.region ?? ''],
          ['Cidade de procedência', p.ticketOriginCity ?? ''],
          ['Nacionalidade', p.nationality ?? ''],
        ],
      },
      {
        name: 'Abordagens',
        headers: ['Data', 'Local', 'Período', 'Demanda', 'Agente'],
        rows: p.approaches.map((a) => [fmtDate(a.approachDate), a.locationName, a.period, a.demandType, a.user?.name ?? '']),
      },
      {
        name: 'Encaminhamentos',
        headers: ['Data', 'Destino', 'Casa', 'Status', 'Confirmado em', 'Observações'],
        rows: p.referrals.map((r) => [fmtDate(r.createdAt), r.destinationType, r.shelter?.name ?? '', r.status, fmtDate(r.confirmedAt), r.notes ?? '']),
      },
      {
        name: 'Acolhimentos',
        headers: ['Casa', 'Entrada', 'Saída', 'Motivo da saída'],
        rows: p.stays.map((s) => [s.shelter?.name ?? '', fmtDate(s.checkInAt), fmtDate(s.checkOutAt), s.exitReason ?? 'Em acolhimento']),
      },
    ]);
  }

  if (isLoading || !p) {
    return (
      <>
        <TopBar title="Prontuário" />
        <div className="content center" style={{ minHeight: 200 }}><div className="spinner" /></div>
      </>
    );
  }

  const a = age(p.birthDate);

  return (
    <>
      <TopBar
        title={p.name}
        sub={`${p.cpf ? `CPF ${p.cpf}` : 'CPF não informado'}${a ? ` · ${a} anos` : ''} · cadastrado em ${fmtDay(p.createdAt)}`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn ghost" style={{ padding: '9px 14px', fontSize: 12.5 }} onClick={() => nav('/pessoas')}>← Voltar</button>
            <button className="btn ghost" style={{ padding: '9px 14px', fontSize: 12.5 }} onClick={doExportExcel}>Exportar Excel</button>
            <button className="btn" style={{ padding: '9px 14px', fontSize: 12.5 }} onClick={doExportPdf}>Exportar PDF</button>
          </div>
        }
      />
      <div className="content">
        {/* Resumo */}
        <div className="row">
          <div className="card kpi"><div className="label">Abordagens</div><div className="value">{p.stats.totalApproaches}</div><div className="delta">{p.stats.lastApproachAt ? `última em ${fmtDay(p.stats.lastApproachAt)}` : ''}</div></div>
          <div className="card kpi"><div className="label">Encaminhamentos</div><div className="value" style={{ color: 'var(--blue-2)' }}>{p.stats.totalReferrals}</div></div>
          <div className="card kpi"><div className="label">Acolhimentos</div><div className="value" style={{ color: 'var(--green-soft)' }}>{p.stats.totalStays}</div></div>
        </div>

        {/* Perfil */}
        <div className="card">
          <div className="section-title" style={{ marginBottom: 12 }}>Identificação</div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 20 }}>
            <Field label="Gênero" value={prettyEnum(p.gender)} />
            <Field label="Região de origem" value={p.region ? prettyEnum(p.region) : '—'} />
            <Field label="Cidade de procedência" value={p.ticketOriginCity ?? '—'} />
            <Field label="Nacionalidade" value={p.nationality ?? '—'} />
            <Field label="Escolaridade" value={p.education ? prettyEnum(p.education) : '—'} />
            <Field label="Renda/benefício" value={p.incomeType ? prettyEnum(p.incomeType) : '—'} />
          </div>
          {p.notes && <div className="muted" style={{ fontSize: 12.5, marginTop: 12 }}>Obs.: {p.notes}</div>}
        </div>

        {/* Abordagens */}
        <div className="card" style={{ padding: 0 }}>
          <div className="section-title" style={{ padding: '14px 16px 4px' }}>Histórico de abordagens · {p.approaches.length}</div>
          <table className="data">
            <thead><tr><th>Data</th><th>Local</th><th>Período</th><th>Demanda</th><th>Agente</th></tr></thead>
            <tbody>
              {p.approaches.map((x) => (
                <tr key={x.id}>
                  <td className="mono">{fmtDate(x.approachDate)}</td>
                  <td>{x.locationName}</td>
                  <td><span className={`badge ${x.period === 'DIA' ? 'orange' : 'blue'}`}>{x.period}</span></td>
                  <td className="muted">{prettyEnum(x.demandType)}</td>
                  <td className="muted">{x.user?.name ?? '—'}</td>
                </tr>
              ))}
              {!p.approaches.length && <tr><td colSpan={5} className="muted center" style={{ padding: 20 }}>Sem abordagens.</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Encaminhamentos */}
        <div className="card" style={{ padding: 0 }}>
          <div className="section-title" style={{ padding: '14px 16px 4px' }}>Encaminhamentos · {p.referrals.length}</div>
          <table className="data">
            <thead><tr><th>Data</th><th>Destino</th><th>Casa</th><th>Status</th><th>Confirmado em</th></tr></thead>
            <tbody>
              {p.referrals.map((r) => (
                <tr key={r.id}>
                  <td className="mono">{fmtDate(r.createdAt)}</td>
                  <td>{r.destinationType}</td>
                  <td>{r.shelter?.name ?? '—'}</td>
                  <td><span className={`badge ${STATUS_BADGE[r.status] ?? 'blue'}`}>{r.status}</span></td>
                  <td className="mono muted">{fmtDate(r.confirmedAt)}</td>
                </tr>
              ))}
              {!p.referrals.length && <tr><td colSpan={5} className="muted center" style={{ padding: 20 }}>Sem encaminhamentos.</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Acolhimentos */}
        <div className="card" style={{ padding: 0 }}>
          <div className="section-title" style={{ padding: '14px 16px 4px' }}>Acolhimentos (estadas) · {p.stays.length}</div>
          <table className="data">
            <thead><tr><th>Casa</th><th>Entrada</th><th>Saída</th><th>Motivo da saída</th></tr></thead>
            <tbody>
              {p.stays.map((s) => (
                <tr key={s.id}>
                  <td>{s.shelter?.name ?? '—'}</td>
                  <td className="mono">{fmtDate(s.checkInAt)}</td>
                  <td className="mono">{s.checkOutAt ? fmtDate(s.checkOutAt) : <span className="badge green">Em acolhimento</span>}</td>
                  <td className="muted">{s.exitReason ? prettyEnum(s.exitReason) : '—'}</td>
                </tr>
              ))}
              {!p.stays.length && <tr><td colSpan={4} className="muted center" style={{ padding: 20 }}>Sem acolhimentos.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function resumoLinha(p: PersonFull): string {
  const a = age(p.birthDate);
  return [p.cpf ? `CPF ${p.cpf}` : 'CPF não informado', a ? `${a} anos` : null, prettyEnum(p.gender)].filter(Boolean).join(' · ');
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ minWidth: 150 }}>
      <div className="muted" style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 13.5, marginTop: 3 }}>{value}</div>
    </div>
  );
}
