export const SPECIALTY_COLORS: Record<string, string> = {
  Cardiology: '#F4736A',
  Oncology: '#A78BCA',
  Psychiatry: '#3DBDB5',
  Pediatrics: '#F9A842',
  'Internal Medicine': '#72B89A',
  'Family Medicine': '#F9A09A',
  Orthopedics: '#E8903A',
  Neurology: '#8B6BB5',
  Dermatology: '#F7B8A2',
  Other: '#3DBDB5',
}

export function getSpecialtyColor(specialty: string | null | undefined): string {
  if (!specialty) return '#3DBDB5'
  return SPECIALTY_COLORS[specialty] ?? '#3DBDB5'
}
