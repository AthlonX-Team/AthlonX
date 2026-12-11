'use client'

import { ExportData } from './export-data'
import { loadLogo, reportColors as c } from './export-logo'

// Hex «1B1F1A» a tupla RGB para jsPDF.
function rgb(hex: string): [number, number, number] {
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)]
}

// PDF horizontal A4 con logo en cada página, resumen por pregunta y tabla de respuestas.
export async function buildSurveyPdf(data: ExportData) {
  const [{ jsPDF }, autoTableModule, logo] = await Promise.all([import('jspdf'), import('jspdf-autotable'), loadLogo()])
  const autoTable = autoTableModule.default
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 14
  const contentWidth = pageWidth - margin * 2
  const headerHeight = 34

  // Título y resumen en la primera página, debajo del encabezado.
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(...rgb(c.ink))
  doc.text(data.title, margin, headerHeight + 10)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...rgb(c.muted))
  doc.text(`Equipo: ${data.team || '—'}   ·   Periodo: ${data.period}`, margin, headerHeight + 17)
  doc.text(
    `Respuestas: ${data.responded} de ${data.athletes} atleta${data.athletes === 1 ? '' : 's'}${data.anonymous ? ' (anónima)' : ''}   ·   Generado: ${data.generatedAt}`,
    margin,
    headerHeight + 22,
  )

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(...rgb(c.ink))
  doc.text('Resumen por pregunta', margin, headerHeight + 33)

  const summaryBody: string[][] = []
  data.summary.forEach((q) => {
    q.lines.forEach((line, idx) => {
      summaryBody.push([idx === 0 ? q.label : '', idx === 0 ? q.kind : '', idx === 0 ? String(q.answered) : '', line.label, line.value])
    })
  })

  const headStyles = { fillColor: rgb(c.ink), textColor: [255, 255, 255] as [number, number, number], fontStyle: 'bold' as const, fontSize: 9 }
  const alternateRowStyles = { fillColor: rgb(c.zebra) }
  const styles = { font: 'helvetica', fontSize: 9, cellPadding: 2.2, textColor: rgb(c.ink), lineColor: rgb(c.line), lineWidth: 0.1 }

  autoTable(doc, {
    startY: headerHeight + 37,
    margin: { top: headerHeight + 4, left: margin, right: margin, bottom: 16 },
    head: [['Pregunta', 'Tipo', 'Respuestas', 'Indicador', 'Valor']],
    body: summaryBody,
    styles,
    headStyles,
    alternateRowStyles,
    columnStyles: { 0: { cellWidth: 92 }, 1: { cellWidth: 30 }, 2: { cellWidth: 26 }, 3: { cellWidth: 60 } },
  })

  // Hoja de respuestas: una fila por envío, con todas las preguntas.
  doc.addPage()
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(...rgb(c.ink))
  doc.text('Respuestas', margin, headerHeight + 8)

  const columnCount = data.columns.length
  // Periodo, fecha y atleta tienen ancho fijo; las preguntas se reparten lo que sobra.
  const fixedWidths = [22, 30, 30]
  const questionWidth = columnCount > 3 ? (contentWidth - fixedWidths.reduce((a, b) => a + b, 0)) / (columnCount - 3) : 40
  const columnStyles: Record<number, { cellWidth: number }> = {}
  for (let i = 0; i < columnCount; i++) columnStyles[i] = { cellWidth: i < 3 ? fixedWidths[i] : questionWidth }

  autoTable(doc, {
    startY: headerHeight + 12,
    margin: { top: headerHeight + 4, left: margin, right: margin, bottom: 16 },
    head: [data.columns],
    body: data.rows,
    styles: { ...styles, fontSize: 8, overflow: 'linebreak' },
    headStyles: { ...headStyles, fontSize: 8 },
    alternateRowStyles,
    columnStyles,
  })

  // Encabezado y pie en todas las páginas, con el número de página.
  const pages = doc.getNumberOfPages()
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p)
    const logoWidth = 40
    // El alias evita embeber el logo otra vez en cada página.
    doc.addImage(logo.dataUrl, 'PNG', margin, 8, logoWidth, logoWidth / (766 / 337), 'athlonx-logo')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(...rgb(c.muted))
    doc.text('REPORTE DE ENCUESTA', pageWidth - margin, 14, { align: 'right' })
    doc.text(data.generatedAt, pageWidth - margin, 19, { align: 'right' })
    doc.setFillColor(...rgb(c.accent))
    doc.rect(margin, headerHeight - 2, contentWidth, 1.2, 'F')
    doc.setFontSize(8)
    doc.text(`AthlonX · ${data.title}`, margin, doc.internal.pageSize.getHeight() - 8)
    doc.text(`Página ${p} de ${pages}`, pageWidth - margin, doc.internal.pageSize.getHeight() - 8, { align: 'right' })
  }

  return doc.output('blob')
}

