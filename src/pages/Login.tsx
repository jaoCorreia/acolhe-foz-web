import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { IconShield, IconEye, IconEyeOff } from '../components/icons';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('gestao@foz.pr.gov.br');
  const [password, setPassword] = useState('acolhe123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/painel');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Não foi possível entrar. Verifique as credenciais.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={onSubmit}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div
            className="logo"
            style={{ width: 72, height: 72, borderRadius: 22, margin: '0 auto 18px', color: '#fff' }}
          >
            <IconShield size={36} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 800 }}>ACOLHE Foz</div>
          <div className="muted" style={{ marginTop: 6, fontSize: 13.5 }}>
            Painel de gestão · Centro POP / SEAS
          </div>
        </div>

        <label className="field-label">E-MAIL FUNCIONAL</label>
        <input
          className="input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nome@foz.pr.gov.br"
          autoComplete="username"
        />

        <label className="field-label" style={{ marginTop: 16 }}>
          SENHA
        </label>
        <div style={{ position: 'relative' }}>
          <input
            className="input"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            style={{ paddingRight: 46 }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            style={{
              position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', color: 'var(--text-muted)',
              padding: 8, display: 'flex', alignItems: 'center',
            }}
          >
            {showPassword ? <IconEyeOff size={19} /> : <IconEye size={19} />}
          </button>
        </div>

        {error && <div className="error-text" style={{ marginTop: 14 }}>{error}</div>}

        <button className="btn" type="submit" disabled={loading} style={{ marginTop: 24, padding: 16 }}>
          {loading ? 'Entrando…' : 'Entrar'}
        </button>

        <div className="center" style={{ gap: 8, marginTop: 28 }}>
          <span className="badge green">Conexão segura · TLS · LGPD</span>
        </div>
        <div className="muted center" style={{ fontSize: 11, marginTop: 14 }}>
          PPGTGS · UNIOESTE · 2026
        </div>
      </form>
    </div>
  );
}
