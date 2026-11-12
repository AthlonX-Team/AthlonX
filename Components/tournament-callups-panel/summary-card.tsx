'use client'

export function SummaryCard({ label, value }: { label: string; value: number }) {
  return <div className="rounded-[5px] border border-[#29485d] bg-[#07131e] p-4"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p><p className="mt-2 font-display text-3xl text-white">{value}</p></div>
}
