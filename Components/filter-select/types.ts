'use client'

export type FilterOption = { value: string; label: string }
export type FilterSelectProps = {
  label: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
}
