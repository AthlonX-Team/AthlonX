export function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="font-heading text-sm font-semibold uppercase tracking-[.3em] text-[#B4FF45]">{eyebrow}</p>
      <h2 className="font-display mt-4 text-5xl uppercase leading-none md:text-7xl">{title}</h2>
    </div>
  )
}
