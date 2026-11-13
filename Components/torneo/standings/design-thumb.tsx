'use client'

import { PdfDesign } from './types'
import { paper } from './utils'

export function DesignThumb({ design }: { design: PdfDesign }) {
  const bar = (color: string, width: number | string, height = 2, extra?: React.CSSProperties) => ({ display: 'block', width, height, borderRadius: 1, background: color, ...extra })
  if (design === 'compartir')
    return (
      <span aria-hidden="true" style={{ display: 'block', width: 52, height: 64, borderRadius: 4, padding: 6, background: paper.night }}>
        <span style={bar(paper.lime, 18, 4)} />
        <span style={bar('#ffffff', 30, 5, { marginTop: 3 })} />
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <span key={index} style={bar(index < 4 ? paper.dim : paper.dimmer, 40, 3, { marginTop: 3 })} />
        ))}
      </span>
    )
  return (
    <span aria-hidden="true" style={{ display: 'block', width: 50, height: 70, overflow: 'hidden', borderRadius: 4, background: '#ffffff' }}>
      <span style={bar(paper.navy, '100%', design === 'oficial' ? 14 : 8, { borderRadius: 0 })} />
      <span style={{ display: 'block', padding: '6px 5px 0' }}>
        {design === 'oficial'
          ? [0, 1, 2, 3, 4, 5, 6].map((index) => (
              <span key={index} style={bar(index < 4 ? paper.line : paper.faint, '100%', 2, { marginBottom: 4, boxShadow: index === 0 ? `-3px 0 0 ${paper.lime}` : undefined })} />
            ))
          : [0, 1, 2].map((block) => (
              <span key={block} style={{ display: 'block', marginBottom: 6 }}>
                <span style={bar(paper.navy, 16, 2, { marginBottom: 2 })} />
                {[0, 1, 2].map((line) => (
                  <span key={line} style={bar(paper.line, '100%', 2, { marginBottom: 2 })} />
                ))}
              </span>
            ))}
      </span>
    </span>
  )
}
