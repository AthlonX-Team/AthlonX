'use client'

import { ExportData } from './export-data'
import { loadLogo, reportColors as c } from './export-logo'

// Excel con dos hojas: «Resumen» (diseño con logo, una fila por indicador) y «Respuestas» (una fila por envío, filtrable).
export async function buildSurveyExcel(data: ExportData) {
  const ExcelJS = (await import('exceljs')).default
  const logo = await loadLogo()
  const wb = new ExcelJS.Workbook()
  wb.creator = 'AthlonX'
  wb.created = new Date()
  const logoId = wb.addImage({ base64: logo.base64, extension: 'png' })

  const headerFill = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: `FF${c.ink}` } }
  const accentFill = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: `FF${c.accent}` } }
  const zebraFill = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: `FF${c.zebra}` } }
  const thin = { style: 'thin' as const, color: { argb: `FF${c.line}` } }
  const cellBorder = { top: thin, bottom: thin, left: thin, right: thin }

  // Hoja 1: resumen
  const summary = wb.addWorksheet('Resumen', { views: [{ showGridLines: false }] })
  summary.columns = [{ width: 38 }, { width: 14 }, { width: 14 }, { width: 26 }, { width: 18 }]
  for (let r = 1; r <= 3; r++) summary.getRow(r).height = 24
  summary.addImage(logoId, { tl: { col: 0, row: 0 }, ext: { width: 170, height: 75 } })
  summary.getRow(4).height = 5
  for (let col = 1; col <= 5; col++) summary.getCell(4, col).fill = accentFill

  summary.getCell('A5').value = data.title
  summary.getCell('A5').font = { name: 'Arial', size: 18, bold: true, color: { argb: `FF${c.ink}` } }
  summary.getRow(5).height = 30
  summary.getCell('A6').value = `Equipo: ${data.team || '—'}    ·    Periodo: ${data.period}`
  summary.getCell('A7').value = `Respuestas: ${data.responded} de ${data.athletes} atleta${data.athletes === 1 ? '' : 's'}${data.anonymous ? ' (anónima)' : ''}    ·    Generado: ${data.generatedAt}`
  for (const ref of ['A6', 'A7']) summary.getCell(ref).font = { name: 'Arial', size: 10, color: { argb: `FF${c.muted}` } }

  const headers = ['Pregunta', 'Tipo', 'Respuestas', 'Indicador', 'Valor']
  const headerRow = summary.getRow(9)
  headers.forEach((h, i) => {
    const cell = headerRow.getCell(i + 1)
    cell.value = h
    cell.fill = headerFill
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
    cell.alignment = { vertical: 'middle' }
    cell.border = cellBorder
  })
  headerRow.height = 22

  let row = 10
  data.summary.forEach((q) => {
    q.lines.forEach((line, idx) => {
      const r = summary.getRow(row)
      r.getCell(1).value = idx === 0 ? q.label : null
      r.getCell(2).value = idx === 0 ? q.kind : null
      r.getCell(3).value = idx === 0 ? q.answered : null
      r.getCell(4).value = line.label
      r.getCell(5).value = line.value
      for (let col = 1; col <= 5; col++) {
        const cell = r.getCell(col)
        cell.font = { name: 'Arial', size: 10, color: { argb: `FF${c.ink}` }, bold: idx === 0 && col === 1 }
        cell.alignment = { vertical: 'middle', wrapText: col === 1 }
        cell.border = cellBorder
        if (row % 2 === 0) cell.fill = zebraFill
      }
      row++
    })
  })
  summary.pageSetup = { orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }

  // Hoja 2: respuestas
  const sheet = wb.addWorksheet('Respuestas', { views: [{ state: 'frozen', ySplit: 5, showGridLines: false }] })
  sheet.getRow(1).height = 24
  sheet.getRow(2).height = 24
  sheet.addImage(logoId, { tl: { col: 0, row: 0 }, ext: { width: 130, height: 57 } })
  sheet.getCell('A3').value = `${data.title} · Respuestas`
  sheet.getCell('A3').font = { name: 'Arial', size: 14, bold: true, color: { argb: `FF${c.ink}` } }
  sheet.getRow(3).height = 24
  sheet.getRow(4).height = 4
  for (let col = 1; col <= data.columns.length; col++) sheet.getCell(4, col).fill = accentFill

  const tableHeader = sheet.getRow(5)
  data.columns.forEach((h, i) => {
    const cell = tableHeader.getCell(i + 1)
    cell.value = h
    cell.fill = headerFill
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
    cell.alignment = { vertical: 'middle', wrapText: true }
    cell.border = cellBorder
  })
  tableHeader.height = 36
  data.columns.forEach((_, i) => {
    sheet.getColumn(i + 1).width = i < 3 ? 18 : 30
  })

  data.rows.forEach((values, idx) => {
    const r = sheet.getRow(6 + idx)
    values.forEach((v, i) => {
      const cell = r.getCell(i + 1)
      cell.value = v
      cell.font = { name: 'Arial', size: 10, color: { argb: `FF${c.ink}` } }
      cell.alignment = { vertical: 'top', wrapText: true }
      cell.border = cellBorder
      if (idx % 2 === 1) cell.fill = zebraFill
    })
  })
  if (data.rows.length > 0) sheet.autoFilter = { from: { row: 5, column: 1 }, to: { row: 5 + data.rows.length, column: data.columns.length } }
  sheet.pageSetup = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }

  return wb.xlsx.writeBuffer()
}
