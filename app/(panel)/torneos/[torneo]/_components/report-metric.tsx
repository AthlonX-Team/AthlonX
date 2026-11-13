'use client'

export function ReportMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="border border-slate-300 p-3 text-center">
      <p className="text-xs font-bold uppercase">{label}</p>
      <p className="mt-1 text-xl font-black">{value}</p>
    </div>
  );
}
