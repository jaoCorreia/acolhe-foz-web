// Exportação de relatórios — Excel (SheetJS) e PDF (jsPDF + autotable).
// Uso institucional: prestação de contas em ferramentas Microsoft (Excel/Power BI).
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface SheetDef {
  name: string; // máx. 31 chars (limite do Excel)
  headers: string[];
  rows: (string | number | null | undefined)[][];
}

export interface PdfSection {
  title: string;
  headers: string[];
  rows: (string | number | null | undefined)[][];
}

function timestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
}

export function exportExcel(filenameBase: string, sheets: SheetDef[]) {
  const wb = XLSX.utils.book_new();
  for (const s of sheets) {
    const ws = XLSX.utils.aoa_to_sheet([s.headers, ...s.rows.map((r) => r.map((c) => c ?? ''))]);
    // Largura de coluna proporcional ao conteúdo (leitura confortável no Excel).
    ws['!cols'] = s.headers.map((h, i) => ({
      wch: Math.min(
        40,
        Math.max(h.length, ...s.rows.map((r) => String(r[i] ?? '').length)) + 2,
      ),
    }));
    XLSX.utils.book_append_sheet(wb, ws, s.name.slice(0, 31));
  }
  XLSX.writeFile(wb, `${filenameBase}_${timestamp()}.xlsx`);
}

export function exportPdf(filenameBase: string, title: string, subtitle: string, sections: PdfSection[]) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Cabeçalho institucional
  doc.setFillColor(26, 63, 111);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('ACOLHE Foz', 14, 11);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Sistema Integrado de Abordagem e Acolhimento · Foz do Iguaçu', 14, 18);

  doc.setTextColor(30, 30, 30);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 38);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text(`${subtitle} · Gerado em ${new Date().toLocaleString('pt-BR')}`, 14, 44);

  let y = 52;
  for (const sec of sections) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(26, 63, 111);
    // Quebra de página se o título ficaria colado no rodapé
    if (y > doc.internal.pageSize.getHeight() - 40) {
      doc.addPage();
      y = 20;
    }
    doc.text(sec.title, 14, y);
    autoTable(doc, {
      startY: y + 3,
      head: [sec.headers],
      body: sec.rows.map((r) => r.map((c) => String(c ?? '—'))),
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      headStyles: { fillColor: [26, 63, 111], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [244, 247, 252] },
      margin: { left: 14, right: 14 },
    });
    y = (doc as any).lastAutoTable.finalY + 12;
  }

  // Rodapé com paginação
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(140, 140, 140);
    doc.text(
      `PPGTGS · UNIOESTE · dados sob sigilo (LGPD) — página ${i} de ${pages}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' },
    );
  }

  doc.save(`${filenameBase}_${timestamp()}.pdf`);
}

export const fmtDate = (v: string | Date | null | undefined) =>
  v ? new Date(v).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—';

export const fmtDay = (v: string | Date | null | undefined) =>
  v ? new Date(v).toLocaleDateString('pt-BR') : '—';
