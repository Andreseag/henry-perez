import { Gestiones } from '@/collections/Gestiones'
import type { Gestione } from '@/payload-types'

function selectLabels(fieldName: string): Record<string, string> {
  const field = Gestiones.fields.find((f) => 'name' in f && f.name === fieldName)

  if (!field || field.type !== 'select') return {}

  return Object.fromEntries(
    field.options.map((option) =>
      typeof option === 'string' ? [option, option] : [option.value, String(option.label)],
    ),
  )
}

export const sectorLabels = selectLabels('sector') as Record<Gestione['sector'], string>
export const typeLabels = selectLabels('type') as Record<Gestione['type'], string>
export const statusLabels = selectLabels('gestionStatus') as Record<
  Gestione['gestionStatus'],
  string
>

export function formatDate(value?: string | null) {
  if (!value) return null

  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value))
}
