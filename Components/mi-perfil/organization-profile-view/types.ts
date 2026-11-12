'use client'

export type OrganizationValues = { name: string; type: string; handle: string; country: string; city: string; description: string; contactEmail: string; contactPhone: string; websiteUrl: string; socialLinks: Record<string, string>; isPublic: boolean; disciplineIds: string[] }
