import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Painel from './pages/Painel';
import Viaturas from './pages/Viaturas';
import Heatmap from './pages/Heatmap';
import Casas from './pages/Casas';
import Encaminhamentos from './pages/Encaminhamentos';
import Parceiros from './pages/Parceiros';
import Pessoas from './pages/Pessoas';
import PessoaDetalhe from './pages/PessoaDetalhe';
import Abordagens from './pages/Abordagens';
import Admin from './pages/Admin';

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="center" style={{ height: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/painel" element={<Protected><Painel /></Protected>} />
      <Route path="/viaturas" element={<Protected><Viaturas /></Protected>} />
      <Route path="/mapa-de-calor" element={<Protected><Heatmap /></Protected>} />
      <Route path="/casas" element={<Protected><Casas /></Protected>} />
      <Route path="/encaminhamentos" element={<Protected><Encaminhamentos /></Protected>} />
      <Route path="/parceiros" element={<Protected><Parceiros /></Protected>} />
      <Route path="/pessoas" element={<Protected><Pessoas /></Protected>} />
      <Route path="/pessoas/:id" element={<Protected><PessoaDetalhe /></Protected>} />
      <Route path="/abordagens" element={<Protected><Abordagens /></Protected>} />
      <Route path="/admin" element={<Protected><Admin /></Protected>} />
      <Route path="*" element={<Navigate to="/painel" replace />} />
    </Routes>
  );
}
