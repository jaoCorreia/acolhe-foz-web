import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import { TopBar } from '../components/Layout';
import { prettyEnum } from './Painel';
import { fmtDate } from '../lib/export';

type Status = 'PENDENTE' | 'CONFIRMADO' | 'RECUSADO' | 'CANCELADO';

interface Referral {
  id: string;
  destinationType: string;
  status: Status;
  confirmedAt: string | null;
  notes: string | null;
  createdAt: string;
  shelterId: string | null;
  shelter?: { id: string; name: string } | null;
  approach?: {
    approachDate: string;
    locationName: string;
    person?: { id: string; name: string; cpf: string | null };
  } | null;
}

interface Stay {
  id: string;
  checkInAt: string;
  person?: { id: string; name: string };
  shelter?: { name: string };
}

const STATUS_BADGE: Record<Status, string> = {
  PENDENTE: 'orange',
  CONFIRMADO: 'green',
  RECUSADO: 'red',
  CANCELADO: 'red',
};

const EXIT_REASONS = ['ALTA', 'FUGA', 'TRANSFERENCIA', 'ENCERRAMENTO_SERVICO', 'OUTRO'];

const FILTERS: { label: string; value?: Status }[] = [
  { label: 'Pendentes', value: 'PENDENTE' },
  { label: 'Confirmados', value: 'CONFIRMADO' },
  { label: 'Recusados', value: 'RECUSADO' },
  { label: 'Todos', value: undefined },
];

export default function Encaminhamentos() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Status | undefined>('PENDENTE');
  // modal: recusar (motivo) ou check-out (motivo de saída)
  const [modal, setModal] = useState<{ type: 'refuse' | 'checkout'; id: string; name: string } | null>(null);
  const [reason, setReason] = useState('');
  const [exitReason, setExitReason] = useState('ALTA');

  const referrals = useQuery({
    queryKey: ['referrals', filter],
    queryFn: async () =>
      (await api.get<Referral[]>('/referrals', { params: filter ? { status: filter } : {} })).data,
  });
  const stays = useQuery({
    queryKey: ['active-stays'],
    queryFn: async () => (await api.get<Stay[]>('/stays')).data,
  });

  const activePersonIds = new Set((stays.data ?? []).map((s) => s.person?.id).filter(Boolean));

  function invalidate() {
    qc.invalidateQueries({ queryKey: ['referrals'] });
    qc.invalidateQueries({ queryKey: ['active-stays'] });
    qc.invalidateQueries({ queryKey: ['occupancy'] });
    qc.invalidateQueries({ queryKey: ['summary'] });
  }

  const confirm = useMutation({
    mutationFn: async (id: string) => api.patch(`/referrals/${id}/status`, { status: 'CONFIRMADO' }),
    onSuccess: invalidate,
    onError: (e: any) => alert(msgOf(e)),
  });
  const refuse = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) =>
      api.patch(`/referrals/${id}/status`, { status: 'RECUSADO', notes }),
    onSuccess: () => { invalidate(); closeModal(); },
    onError: (e: any) => alert(msgOf(e)),
  });
  const checkIn = useMutation({
    mutationFn: async (r: Referral) =>
      api.post('/stays/check-in', { personId: r.approach!.person!.id, shelterId: r.shelterId, referralId: r.id }),
    onSuccess: invalidate,
    onError: (e: any) => alert(msgOf(e)),
  });
  const checkOut = useMutation({
    mutationFn: async ({ id, exitReason }: { id: string; exitReason: string }) =>
      api.patch(`/stays/${id}/check-out`, { exitReason }),
    onSuccess: () => { invalidate(); closeModal(); },
    onError: (e: any) => alert(msgOf(e)),
  });

  function closeModal() { setModal(null); setReason(''); setExitReason('ALTA'); }
  function submitModal() {
    if (!modal) return;
    if (modal.type === 'refuse') {
      if (!reason.trim()) return;
      refuse.mutate({ id: modal.id, notes: reason.trim() });
    } else {
      checkOut.mutate({ id: modal.id, exitReason });
    }
  }

  const list = referrals.data ?? [];
  const busy = confirm.isPending || checkIn.isPending;

  return (
    <>
      <TopBar
        title="Fluxo de encaminhamento e acolhimento"
        sub="Confirme encaminhamentos e registre entradas e saídas das casas"
      />
      <div className="content">
        {/* Filtro de status */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <button
              key={f.label}
              className="badge"
              onClick={() => setFilter(f.value)}
              style={{
                cursor: 'pointer', border: '1px solid var(--border-strong)',
                background: filter === f.value ? 'rgba(79,134,247,.15)' : 'var(--input)',
                color: filter === f.value ? '#9db1da' : 'var(--text-muted)',
                padding: '7px 14px',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Encaminhamentos */}
        <div className="card" style={{ padding: 0 }}>
          <div className="section-title" style={{ padding: '14px 16px 4px' }}>Encaminhamentos · {list.length}</div>
          <table className="data">
            <thead>
              <tr><th>Pessoa</th><th>Origem</th><th>Casa de destino</th><th>Status</th><th style={{ textAlign: 'right' }}>Ação</th></tr>
            </thead>
            <tbody>
              {list.map((r) => {
                const person = r.approach?.person;
                const alreadySheltered = person && activePersonIds.has(person.id);
                return (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{person?.name ?? '—'}</td>
                    <td className="muted">
                      {r.approach?.locationName ?? '—'}
                      <div className="mono" style={{ fontSize: 10.5, color: 'var(--text-dim)' }}>{fmtDate(r.approach?.approachDate)}</div>
                    </td>
                    <td>{r.shelter?.name ?? r.destinationType}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[r.status]}`}>{r.status}</span>
                      {r.notes && <div className="muted" style={{ fontSize: 10.5, marginTop: 3, maxWidth: 220 }}>{r.notes}</div>}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {r.status === 'PENDENTE' && (
                        <span style={{ display: 'inline-flex', gap: 6 }}>
                          <button className="btn" style={btnSm} disabled={busy} onClick={() => confirm.mutate(r.id)}>Confirmar</button>
                          <button className="btn" style={{ ...btnSm, background: 'var(--red)', boxShadow: 'none' }} onClick={() => setModal({ type: 'refuse', id: r.id, name: person?.name ?? '' })}>Recusar</button>
                        </span>
                      )}
                      {r.status === 'CONFIRMADO' && (
                        alreadySheltered ? (
                          <span className="badge green">Já acolhido</span>
                        ) : r.shelterId ? (
                          <button className="btn" style={btnSm} disabled={busy} onClick={() => checkIn.mutate(r)}>Registrar entrada</button>
                        ) : (
                          <span className="muted" style={{ fontSize: 11 }}>—</span>
                        )
                      )}
                      {(r.status === 'RECUSADO' || r.status === 'CANCELADO') && <span className="muted" style={{ fontSize: 11 }}>—</span>}
                    </td>
                  </tr>
                );
              })}
              {!list.length && <tr><td colSpan={5} className="muted center" style={{ padding: 24 }}>Nenhum encaminhamento neste filtro.</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Acolhimentos ativos */}
        <div className="card" style={{ padding: 0 }}>
          <div className="section-title" style={{ padding: '14px 16px 4px' }}>Acolhidos atualmente · {(stays.data ?? []).length}</div>
          <table className="data">
            <thead>
              <tr><th>Pessoa</th><th>Casa</th><th>Entrada</th><th style={{ textAlign: 'right' }}>Ação</th></tr>
            </thead>
            <tbody>
              {(stays.data ?? []).map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.person?.name ?? '—'}</td>
                  <td>{s.shelter?.name ?? '—'}</td>
                  <td className="mono muted">{fmtDate(s.checkInAt)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn ghost" style={btnSm} onClick={() => setModal({ type: 'checkout', id: s.id, name: s.person?.name ?? '' })}>Registrar saída</button>
                  </td>
                </tr>
              ))}
              {!(stays.data ?? []).length && <tr><td colSpan={4} className="muted center" style={{ padding: 24 }}>Ninguém acolhido no momento.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de recusa / check-out */}
      {modal && (
        <div style={overlay} onClick={closeModal}>
          <div className="card" style={{ width: 420, maxWidth: '90vw' }} onClick={(e) => e.stopPropagation()}>
            {modal.type === 'refuse' ? (
              <>
                <div className="section-title">Recusar encaminhamento</div>
                <div className="muted" style={{ fontSize: 12.5, margin: '6px 0 12px' }}>{modal.name} — informe o motivo (obrigatório).</div>
                <textarea className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Motivo da recusa…" style={{ minHeight: 90, resize: 'vertical' }} />
              </>
            ) : (
              <>
                <div className="section-title">Registrar saída</div>
                <div className="muted" style={{ fontSize: 12.5, margin: '6px 0 12px' }}>{modal.name} — selecione o motivo da saída.</div>
                <select className="input" value={exitReason} onChange={(e) => setExitReason(e.target.value)}>
                  {EXIT_REASONS.map((r) => <option key={r} value={r}>{prettyEnum(r)}</option>)}
                </select>
              </>
            )}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn ghost" style={btnSm} onClick={closeModal}>Cancelar</button>
              <button className="btn" style={btnSm} disabled={refuse.isPending || checkOut.isPending} onClick={submitModal}>Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const btnSm: React.CSSProperties = { padding: '8px 13px', fontSize: 12.5 };
const overlay: React.CSSProperties = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 2000,
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
};

function msgOf(e: any): string {
  const m = e?.response?.data?.message;
  return Array.isArray(m) ? m.join('\n') : m ?? 'Operação não permitida.';
}
