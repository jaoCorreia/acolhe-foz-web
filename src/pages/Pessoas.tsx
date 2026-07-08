import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { TopBar } from '../components/Layout';
import type { Person } from '../api/types';

function age(birth: string | null) {
  if (!birth) return '—';
  const d = new Date(birth);
  return `${Math.floor((Date.now() - d.getTime()) / 3.15576e10)} anos`;
}

export default function Pessoas() {
  const nav = useNavigate();
  const [q, setQ] = useState('');

  const list = useQuery({
    queryKey: ['persons', q],
    queryFn: async () => {
      if (q.trim().length >= 2) return (await api.get<Person[]>('/persons/search', { params: { q } })).data;
      return (await api.get('/persons', { params: { limit: 30 } })).data.data as Person[];
    },
  });

  return (
    <>
      <TopBar title="Pessoas" sub="Cadastro unificado de pessoas em situação de rua" />
      <div className="content">
        <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <input
            className="input"
            placeholder="Buscar por nome ou CPF…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="card" style={{ padding: 0 }}>
          <table className="data">
            <thead>
              <tr><th>Nome</th><th>CPF</th><th>Idade</th><th>Gênero</th><th>Nacionalidade</th><th></th></tr>
            </thead>
            <tbody>
              {(list.data ?? []).map((p) => (
                <tr key={p.id} onClick={() => nav(`/pessoas/${p.id}`)} style={{ cursor: 'pointer' }} title="Abrir prontuário completo">
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td className="mono muted">{p.cpf ?? '—'}</td>
                  <td>{age(p.birthDate)}</td>
                  <td>{p.gender}</td>
                  <td className="muted">{p.nationality ?? '—'}</td>
                  <td style={{ color: 'var(--blue-2)', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>Ver prontuário →</td>
                </tr>
              ))}
              {!list.data?.length && (
                <tr><td colSpan={6} className="muted center" style={{ padding: 28 }}>Nenhuma pessoa encontrada.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
