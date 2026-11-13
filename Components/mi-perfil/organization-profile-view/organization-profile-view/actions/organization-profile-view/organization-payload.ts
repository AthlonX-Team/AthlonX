export type OrganizationValues = {
  name: string
  type: string
  handle: string
  country: string
  city: string
  description: string
  contactEmail: string
  contactPhone: string
  websiteUrl: string
  socialLinks: Record<string, string>
  isPublic: boolean
  disciplineIds: string[]
}

// Valores del formulario de organización y los campos que se guardan de la organización; isPublic llega como argumento (el valor guardado o el nuevo).
export function organizationPayload(saved: OrganizationValues, isPublic: boolean) {
  return {
    name: saved.name,
    type: saved.type,
    handle: saved.handle,
    country: saved.country,
    city: saved.city,
    description: saved.description,
    contactEmail: saved.contactEmail,
    contactPhone: saved.contactPhone,
    websiteUrl: saved.websiteUrl,
    socialLinks: saved.socialLinks,
    isPublic,
    disciplineIds: saved.disciplineIds,
  }
}
