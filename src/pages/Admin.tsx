import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import { TopBar } from '../components/Layout';
import { useAuth } from '../auth/AuthContext';
import type { Role } from '../api/types';

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  lastLoginAt: string | null;
}

const ROLES: Role[] = ['ABORDAGEM', 'CASA', 'GESTAO', 'ADMIN'];

export default function Admin() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'ABORDAGEM' as Role });
  const [error, setError] = useState('');

  const list = useQuery({
    queryKey: ['users'],
    queryFn: async () => (await api.get('/users', { params: { limit: 100 } })).data.data as UserRow[],
    enabled: user?.role === 'ADMIN',
  });

  const create = useMutation({
    mutationFn: async () => (await api.post('/users', form)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      setForm({ name: '', email: '', password: '', role: 'ABORDAGEM' });
      setError('');
    },
    onError: (e: any) => setError(e?.response?.data?.message ?? 'Erro ao criar usuário'),
  });

  const toggle = useMutation({
    mutationFn: async (u: UserRow) => (await api.patch(`/users/${u.id}/active`, { isActive: !u.isActive })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });

  if (user?.role !== 'ADMIN') {
    return (
      <>
        <TopBar title="Administração" />
        <div className="content"><div className="card muted">Acesso restrito ao perfil ADMIN.</div></div>
      </>
    );
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    create.mutate();
  }

  return (
    <>
      <TopBar title="Gestão de usuários" sub="Perfis e acesso (RBAC)" />
      <div className="content split">
        <div className="card" style={{ flex: 1, padding: 0, minWidth: 0, width: '100%' }}>
          <table className="data">
            <thead>
              <tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Último acesso</th><th>Status</th></tr>
            </thead>
            <tbody>
              {(list.data ?? []).map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td className="muted">{u.email}</td>
                  <td><span className="badge blue">{u.role}</span></td>
                  <td className="mono muted" style={{ fontSize: 11 }}>
                    {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString('pt-BR') : 'nunca'}
                  </td>
                  <td>
                    <button
                      className="badge"
                      style={{ cursor: 'pointer', border: 'none', background: u.isActive ? 'rgba(69,196,126,.13)' : 'rgba(239,99,96,.13)', color: u.isActive ? 'var(--green-soft)' : 'var(--red-soft)' }}
                      onClick={() => toggle.mutate(u)}
                    >
                      {u.isActive ? 'Ativo' : 'Inativo'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form className="card side-panel" style={{ gap: 12 }} onSubmit={onSubmit}>
          <div className="section-title">Novo usuário</div>
          <div><label className="field-label">Nome</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="field-label">E-mail</label><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
          <div><label className="field-label">Senha temporária</label><input className="input" type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} /></div>
          <div>
            <label className="field-label">Perfil</label>
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          {error && <div className="error-text">{error}</div>}
          <button className="btn" type="submit" disabled={create.isPending}>{create.isPending ? 'Criando…' : 'Criar usuário'}</button>
          <div className="muted" style={{ fontSize: 11 }}>O usuário deverá trocar a senha no primeiro acesso.</div>
        </form>
      </div>
    </>
  );
}
