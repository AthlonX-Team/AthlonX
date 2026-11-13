import { supabase } from '../../../../../../lib/supabase';
import { applyTheme } from '../../../../../../lib/theme';
import { handlePattern } from '../../../../../../lib/mi-perfil/utils-2';
import { phoneError } from '../../../../../../lib/phone';
import type { Theme } from '../../../../../../lib/mi-perfil/types';
import { savePreferences } from '../../../../persona-profile-view/utils';
import { cleanSocialLinks, descriptionCharLimit, editableSections } from '../../../utils';
import type { useOrganizationprofileviewState } from '../../_hooks/use-organization-profile-view-state';

export function createOrganizationprofileviewPart1(ctx: ReturnType<typeof useOrganizationprofileviewState>) {
  const { organization, theme, onTheme, section, onSection, noticesEnabled, onNotices, onSaved, setEditing, setBusy, setSaveError, setNotice, visibilityStatus, preferenceStatus, name, setName, type, setType, handle, setHandle, country, setCountry, city, setCity, description, setDescription, contactEmail, setContactEmail, contactPhone, setContactPhone, websiteUrl, setWebsiteUrl, socialLinks, setSocialLinks, isPublic, setIsPublic, disciplineIds, setDisciplineIds, setBaseline, currentSnapshot } = ctx

  function startEdit() {
      if (!editableSections.includes(section)) onSection('identidad')
      setNotice(null)
      setSaveError('')
      setBaseline(currentSnapshot)
      setEditing(true)
    }
  function cancelEdit() {
      setName(organization.name)
      setType(organization.type)
      setHandle(organization.handle)
      setCountry(organization.country)
      setCity(organization.city)
      setDescription(organization.description)
      setContactEmail(organization.contactEmail)
      setContactPhone(organization.contactPhone)
      setWebsiteUrl(organization.websiteUrl)
      setSocialLinks(organization.socialLinks)
      setDisciplineIds(organization.disciplineIds)
      setSaveError('')
      setEditing(false)
    }
  function toggleDiscipline(id: string) {
      setDisciplineIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
    }
  // La RPC reescribe todos los campos: se envían también logo, redes y modalidades con su valor actual.
    async function writeOrganization(values: OrganizationValues, logoUrl: string | null = organization.logoUrl): Promise<string> {
      if (!supabase) return 'Supabase no está configurado.'
      const { error } = await supabase.rpc('update_organization_public_profile', {
        p_organization_id: organization.id,
        p_profile: {
          name: values.name.trim(),
          type: values.type,
          handle: values.handle.trim() || null,
          country: values.country.trim() || 'Panamá',
          city: values.city.trim() || null,
          description: values.description.trim() || null,
          logo_url: logoUrl || null,
          contact_email: values.contactEmail.trim() || null,
          contact_phone: values.contactPhone.trim() || null,
          website_url: values.websiteUrl.trim() || null,
          social_links: cleanSocialLinks(values.socialLinks),
          is_public: values.isPublic,
        },
        p_discipline_ids: values.disciplineIds,
        p_modality_ids: organization.modalityIds,
      })
      return error?.message ?? ''
    }
  async function saveOrganization(): Promise<string> {
      if (!name.trim()) return 'El nombre de la organización es obligatorio.'
      if (phoneError(contactPhone)) return phoneError(contactPhone)
      if (handle && !handlePattern.test(handle)) return 'El nombre de usuario debe tener de 3 a 30 caracteres: minúsculas, números, puntos o guiones bajos.'
      if (description.length > descriptionCharLimit) return `La descripción no puede pasar de ${descriptionCharLimit} caracteres.`
      return writeOrganization({ name, type, handle, country, city, description, contactEmail, contactPhone, websiteUrl, socialLinks, isPublic, disciplineIds })
    }
  async function save(): Promise<string> {
      setBusy(true)
      setSaveError('')
      const failure = await saveOrganization()
      setBusy(false)
      if (failure) {
        setSaveError(failure)
        return failure
      }
      setEditing(false)
      setNotice({ type: 'ok', text: 'Perfil de la organización actualizado.' })
      onSaved()
      return ''
    }
  // Logo: se guarda al subirlo, con los datos ya guardados de la organización.
    async function changeLogo(url: string | null) {
      const saved = organization
      const failure = await visibilityStatus.run(() => writeOrganization({ name: saved.name, type: saved.type, handle: saved.handle, country: saved.country, city: saved.city, description: saved.description, contactEmail: saved.contactEmail, contactPhone: saved.contactPhone, websiteUrl: saved.websiteUrl, socialLinks: saved.socialLinks, isPublic: saved.isPublic, disciplineIds: saved.disciplineIds }, url))
      if (!failure) setNotice({ type: 'ok', text: 'Logotipo actualizado.' })
      else setNotice({ type: 'error', text: failure })
      if (!failure) {
        window.dispatchEvent(new CustomEvent('athlonx-profile-updated', { detail: { logo_url: url, kind: 'Organización' } }))
        onSaved()
      }
    }
  // Visibilidad al momento: se envían los datos ya guardados con el nuevo valor.
    async function changeVisibility(value: boolean) {
      setIsPublic(value)
      const saved = organization
      const failure = await visibilityStatus.run(() => writeOrganization({ name: saved.name, type: saved.type, handle: saved.handle, country: saved.country, city: saved.city, description: saved.description, contactEmail: saved.contactEmail, contactPhone: saved.contactPhone, websiteUrl: saved.websiteUrl, socialLinks: saved.socialLinks, isPublic: value, disciplineIds: saved.disciplineIds }))
      if (failure) setIsPublic(!value)
    }
  async function saveTheme(next: Theme) {
      onTheme(next)
      applyTheme(next === 'claro' ? 'light' : 'dark')
      await preferenceStatus.run(() => savePreferences(next, noticesEnabled))
    }
  async function saveNotices(value: boolean) {
      onNotices(value)
      const failure = await preferenceStatus.run(() => savePreferences(theme, value))
      if (failure) onNotices(!value)
    }

  return {
    startEdit,
    cancelEdit,
    toggleDiscipline,
    writeOrganization,
    saveOrganization,
    save,
    changeLogo,
    changeVisibility,
    saveTheme,
    saveNotices,
  }
}

export type OrganizationValues = { name: string; type: string; handle: string; country: string; city: string; description: string; contactEmail: string; contactPhone: string; websiteUrl: string; socialLinks: Record<string, string>; isPublic: boolean; disciplineIds: string[] }
