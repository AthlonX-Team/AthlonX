'use client'

export function ReportSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-7">
      <h2 className="border-b border-black pb-1 text-lg font-black uppercase">
        {title}
      </h2>
      <div className="mt-3 text-sm leading-6">{children}</div>
    </section>
  );
}
