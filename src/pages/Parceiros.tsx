import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import { TopBar } from '../components/Layout';
import type { Partner } from '../api/types';

const STATUS_BADGE: Record<Partner['status'], string> = { ATIVA: 'green', ANALISE: 'orange', INATIVA: 'red' };
const SERVICE_OPTS = ['CLT', 'DIARIA', 'TEMPORARIO'];

export default function Parceiros() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ['partners'], queryFn: async () => (await api.get<Partner[]>('/partners')).data });
  const summary = useQuery({ queryKey: ['partners-summary'], queryFn: async () => (await api.get('/partners/summary')).data });

  const [form, setForm] = useState({
    legalName: '',
    cnpj: '',
    sector: '',
    openPositions: 0,
    contactName: '',
    contactPhone: '',
    serviceTypes: ['CLT'] as string[],
  });
  const [error, setError] = useState('');

  const create = useMutation({
    mutationFn: async () => (await api.post('/partners', form)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['partners'] });
      qc.invalidateQueries({ queryKey: ['partners-summary'] });
      setForm({ legalName: '', cnpj: '', sector: '', openPositions: 0, contactName: '', contactPhone: '', serviceTypes: ['CLT'] });
      setError('');
    },
    onError: (e: any) => setError(e?.response?.data?.message ?? 'Erro ao salvar empresa'),
  });

  function toggleService(s: string) {
    setForm((f) => ({
      ...f,
      serviceTypes: f.serviceTypes.includes(s) ? f.serviceTypes.filter((x) => x !== s) : [...f.serviceTypes, s],
    }));
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    create.mutate();
  }

  const s = summary.data;

  return (
    <>
      <TopBar title="Empresas parceiras" sub="Vagas e contratação de pessoas em situação de rua" />
      <div className="content split">
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0, width: '100%' }}>
          <div className="row">
            <div className="card kpi"><div className="label">Empresas ativas</div><div className="value">{s?.active ?? '—'}</div></div>
            <div className="card kpi"><div className="label">Vagas abertas</div><div className="value" style={{ color: 'var(--blue-2)' }}>{s?.openPositions ?? '—'}</div><div className="delta">em {s?.sectors ?? 0} setores</div></div>
            <div className="card kpi"><div className="label">Contratações</div><div className="value" style={{ color: 'var(--green-soft)' }}>{s?.hired ?? '—'}</div></div>
          </div>

          <div className="card" style={{ padding: 0 }}>
            <table className="data">
              <thead>
                <tr><th>Empresa</th><th>Setor</th><th>Vagas</th><th>Contratou</th><th>Status</th></tr>
              </thead>
              <tbody>
                {(list.data ?? []).map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.legalName}</div>
                      <div className="mono muted" style={{ fontSize: 10 }}>{p.cnpj}</div>
                    </td>
                    <td className="muted">{p.sector}</td>
                    <td style={{ color: 'var(--blue-2)', fontWeight: 700 }}>{p.openPositions}</td>
                    <td>{p.hiredCount}</td>
                    <td><span className={`badge ${STATUS_BADGE[p.status]}`}>{p.status}</span></td>
                  </tr>
                ))}
                {!list.data?.length && (
                  <tr><td colSpan={5} className="muted center" style={{ padding: 28 }}>Nenhuma empresa cadastrada.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* form */}
        <form className="card side-panel" style={{ gap: 12 }} onSubmit={onSubmit}>
          <div className="section-title">Cadastrar empresa parceira</div>
          <div>
            <label className="field-label">Razão social</label>
            <input className="input" value={form.legalName} onChange={(e) => setForm({ ...form, legalName: e.target.value })} required />
          </div>
          <div className="row" style={{ gap: 10 }}>
            <div style={{ flex: 1.4 }}>
              <label className="field-label">CNPJ</label>
              <input className="input mono" placeholder="00.000.000/0000-00" value={form.cnpj} onChange={(e) => setForm({ ...form, cnpj: e.target.value })} required />
            </div>
            <div style={{ flex: 1 }}>
              <label className="field-label">Vagas</label>
              <input className="input" type="number" min={0} value={form.openPositions} onChange={(e) => setForm({ ...form, openPositions: +e.target.value })} />
            </div>
          </div>
          <div>
            <label className="field-label">Setor de atuação</label>
            <input className="input" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} required />
          </div>
          <div>
            <label className="field-label">Responsável · contato</label>
            <input className="input" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="Nome" style={{ marginBottom: 8 }} />
            <input className="input" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} placeholder="(45) 99999-9999" />
          </div>
          <div>
            <label className="field-label">Tipo de serviço ofertado à PSR</label>
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
              {SERVICE_OPTS.map((opt) => {
                const on = form.serviceTypes.includes(opt);
                return (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => toggleService(opt)}
                    className="badge"
                    style={{
                      cursor: 'pointer',
                      border: on ? '1px solid #5b8ef9' : '1px solid var(--border)',
                      background: on ? '#3f6fd6' : 'var(--input)',
                      color: on ? '#fff' : 'var(--text-muted)',
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
          {error && <div className="error-text">{error}</div>}
          <button className="btn" type="submit" disabled={create.isPending}>
            {create.isPending ? 'Salvando…' : 'Salvar empresa'}
          </button>
        </form>
      </div>
    </>
  );
}
