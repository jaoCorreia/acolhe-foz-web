import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { TopBar } from '../components/Layout';
import { exportExcel, exportPdf, fmtDate } from '../lib/export';

interface ApproachRow {
  id: string;
  approachDate: string;
  locationName: string;
  period: 'DIA' | 'NOITE';
  demandType: string;
  person?: { name: string };
  user?: { name: string };
}

// Busca todas as páginas (limite de segurança: 1000 registros).
async function fetchAllApproaches(): Promise<ApproachRow[]> {
  const all: ApproachRow[] = [];
  let page = 1;
  for (;;) {
    const { data } = await api.get('/approaches', { params: { page, limit: 100 } });
    all.push(...data.data);
    if (all.length >= data.total || all.length >= 1000 || !data.data.length) break;
    page += 1;
  }
  return all;
}

const HEADERS = ['Data', 'Pessoa', 'Local', 'Período', 'Demanda', 'Agente'];
const toRow = (a: ApproachRow) => [fmtDate(a.approachDate), a.person?.name ?? '—', a.locationName, a.period, a.demandType.replace(/_/g, ' '), a.user?.name ?? '—'];

export default function Abordagens() {
  const [exporting, setExporting] = useState(false);
  const { data } = useQuery({
    queryKey: ['approaches-all'],
    queryFn: async () => (await api.get('/approaches', { params: { limit: 50 } })).data,
  });
  const rows: ApproachRow[] = data?.data ?? [];

  async function doExport(kind: 'pdf' | 'excel') {
    setExporting(true);
    try {
      const all = await fetchAllApproaches();
      if (kind === 'excel') {
        exportExcel('abordagens', [{ name: 'Abordagens', headers: HEADERS, rows: all.map(toRow) }]);
      } else {
        exportPdf('abordagens', 'Relatório de abordagens', `${all.length} registros`, [
          { title: 'Abordagens registradas', headers: HEADERS, rows: all.map(toRow) },
        ]);
      }
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <TopBar
        title="Abordagens"
        sub={`${data?.total ?? 0} registros`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn ghost" style={{ padding: '9px 14px', fontSize: 12.5 }} disabled={exporting} onClick={() => doExport('excel')}>
              {exporting ? 'Exportando…' : 'Exportar Excel'}
            </button>
            <button className="btn" style={{ padding: '9px 14px', fontSize: 12.5 }} disabled={exporting} onClick={() => doExport('pdf')}>
              {exporting ? 'Exportando…' : 'Exportar PDF'}
            </button>
          </div>
        }
      />
      <div className="content">
        <div className="card" style={{ padding: 0 }}>
          <table className="data">
            <thead>
              <tr><th>Data</th><th>Pessoa</th><th>Local</th><th>Período</th><th>Demanda</th><th>Agente</th></tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td className="mono">{new Date(a.approachDate).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td style={{ fontWeight: 600 }}>{a.person?.name ?? '—'}</td>
                  <td className="muted">{a.locationName}</td>
                  <td>
                    <span className={`badge ${a.period === 'DIA' ? 'orange' : 'blue'}`}>{a.period}</span>
                  </td>
                  <td className="muted">{a.demandType.replace(/_/g, ' ')}</td>
                  <td className="muted">{a.user?.name ?? '—'}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr><td colSpan={6} className="muted center" style={{ padding: 28 }}>Sem abordagens.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
