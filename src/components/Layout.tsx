import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
  IconAdmin,
  IconFlow,
  IconHeat,
  IconHouse,
  IconList,
  IconLogout,
  IconPanel,
  IconPartners,
  IconPeople,
  IconShield,
  IconTruck,
} from './icons';
import type { Role } from '../api/types';

interface NavDef {
  to: string;
  label: string;
  icon: React.ReactNode;
  roles?: Role[];
}

const NAV: NavDef[] = [
  { to: '/painel', label: 'Painel', icon: <IconPanel /> },
  { to: '/viaturas', label: 'Viaturas', icon: <IconTruck /> },
  { to: '/mapa-de-calor', label: 'Calor', icon: <IconHeat /> },
  { to: '/casas', label: 'Casas', icon: <IconHouse /> },
  { to: '/encaminhamentos', label: 'Fluxo', icon: <IconFlow /> },
  { to: '/parceiros', label: 'Parceiros', icon: <IconPartners /> },
  { to: '/pessoas', label: 'Pessoas', icon: <IconPeople /> },
  { to: '/abordagens', label: 'Abordagens', icon: <IconList /> },
  { to: '/admin', label: 'Admin', icon: <IconAdmin />, roles: ['ADMIN'] },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const items = NAV.filter((n) => !n.roles || (user && n.roles.includes(user.role)));

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo" style={{ color: '#fff' }}>
          <IconShield size={22} />
        </div>
        {items.map((n) => (
          <NavLink key={n.to} to={n.to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            {n.icon}
            <span>{n.label}</span>
          </NavLink>
        ))}
        <button
          className="nav-item logout"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          <IconLogout />
          <span>Sair</span>
        </button>
      </aside>
      <div className="main">{children}</div>
    </div>
  );
}

export function TopBar({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="topbar">
      <div>
        <h1>{title}</h1>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{actions}</div>}
    </div>
  );
}
