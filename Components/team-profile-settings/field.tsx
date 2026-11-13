'use client'

export function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  required?: boolean
}) {
  return (
    <label className="block text-sm font-semibold text-slate-200">
      {label}
      <input
        required={required}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-[#31556b] bg-[#07131e] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#b4ff45]"
      />
    </label>
  )
}
