import styles from './ticker.module.css'

// Franja de palabras clave en movimiento. Se repite una vez para que el bucle no tenga corte.
// Es decorativa: la misma información está en las secciones de abajo.
export function Ticker({ items }: { items: string[] }) {
  const loop = [...items, ...items]
  return (
    <div aria-hidden="true" className="overflow-hidden border-y border-white/10 bg-[#061019]/75 py-5">
      <div className={`flex w-max items-center gap-10 whitespace-nowrap ${styles.track}`}>
        {loop.map((item, index) => (
          <span key={`${item}-${index}`} className="font-display flex items-center gap-10 text-4xl uppercase tracking-wide text-slate-300">
            {item}
            <span className="text-[#B4FF45]">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
