// Países donde AthlonX tiene feriados y lugares cargados (mismos nombres que holiday_countries).
export const ATHLONX_COUNTRIES = [
  { value: 'Panamá', label: 'Panamá' },
  { value: 'Costa Rica', label: 'Costa Rica' },
  { value: 'Colombia', label: 'Colombia' },
  { value: 'México', label: 'México' },
  { value: 'Venezuela', label: 'Venezuela' },
  { value: 'Ecuador', label: 'Ecuador' },
  { value: 'Perú', label: 'Perú' },
  { value: 'Chile', label: 'Chile' },
  { value: 'Argentina', label: 'Argentina' },
  { value: 'Uruguay', label: 'Uruguay' },
  { value: 'Paraguay', label: 'Paraguay' },
  { value: 'Bolivia', label: 'Bolivia' },
  { value: 'Guatemala', label: 'Guatemala' },
  { value: 'Honduras', label: 'Honduras' },
  { value: 'El Salvador', label: 'El Salvador' },
  { value: 'Nicaragua', label: 'Nicaragua' },
  { value: 'República Dominicana', label: 'República Dominicana' },
  { value: 'Puerto Rico', label: 'Puerto Rico' },
  { value: 'Cuba', label: 'Cuba' },
  { value: 'Brasil', label: 'Brasil' },
  { value: 'España', label: 'España' },
  { value: 'Estados Unidos', label: 'Estados Unidos' },
  { value: 'Canadá', label: 'Canadá' },
] as const

// Lista de provincias de Panamá, usada en filtros y eventos de organización.
// Los formularios de ciudad ahora usan el selector con datos de GeoNames (PlacePicker).
export const PANAMA_CITIES = [
  'Bocas del Toro',
  'Chiriquí',
  'Coclé',
  'Colón',
  'Darién',
  'Emberá-Wounaan',
  'Guna Yala',
  'Herrera',
  'Los Santos',
  'Ngäbe-Buglé',
  'Panamá',
  'Panamá Oeste',
  'Veraguas',
] as const

export const PANAMA_COUNTRY = ATHLONX_COUNTRIES[0].value

export function normalizePanamaCity(value: string | null | undefined) {
  if (!value) return ''
  if (value.trim().toLowerCase() === 'ciudad de panamá') return 'Panamá'
  return PANAMA_CITIES.includes(value as (typeof PANAMA_CITIES)[number]) ? value : ''
}
