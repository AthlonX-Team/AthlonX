'use client'

import { Avatar } from './ui/avatar'
export { Avatar } from './ui/avatar'
export { Badge } from './ui/badge'
export { ButtonLink } from './ui/button-link'
export { Button } from './ui/button'
export { CardHeader } from './ui/card-header'
export { Card } from './ui/card'
export { EmptyState } from './ui/empty-state'
export { EntityMark } from './ui/entity-mark'
export { FieldLabel } from './ui/field-label'
export { FilePick } from './ui/file-pick'
export { IconButton } from './ui/icon-button'
export { IconTile } from './ui/icon-tile'
export { Notice } from './ui/notice'
export { PageHeader } from './ui/page-header'
export { RowMenu } from './ui/row-menu'
export { SearchField } from './ui/search-field'
export { Segment } from './ui/segment'
export { Select } from './ui/select'
export { SkeletonRows } from './ui/skeleton-rows'
export type { BadgeTone, MenuItem, SelectOption } from './ui/types'
export { buttonClass, cx, initialsOf, inputClass, textareaClass, useDismiss } from './ui/utils'

// Piezas base del rediseño de Mi equipo. Replican los componentes de la página
// "Claude" en Figma (Botón/*, Insignia/*, Avatar, Segmento/*, Campo/Buscar) y
// usan solo tokens --ax-*, así que funcionan igual en tema claro y oscuro.
