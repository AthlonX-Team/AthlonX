'use client'

import { supabase } from '../../../../../../lib/supabase';
import { abrirDocumentoSalud, subirArchivo } from '../../../../../../lib/file-upload';
import { Injury, Status } from '../../../types';
import { maxFileBytes } from '../../../utils';
import type { useInjuriespanelState } from '../hooks/use-injuries-panel-state';

export function createInjuriespanelPart1(ctx: ReturnType<typeof useInjuriespanelState>) {
  const { injuries, setInjuries, userId, setUserId, form, setForm, diagnosis, setDiagnosis, discharge, setDischarge, setSaving, error, setError, setMessage } = ctx

  async function load() {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      setUserId(data.user.id)
      const { data: rows, error: loadError } = await supabase
        .from('athlete_injuries')
        .select('id, name, description, diagnosis_path, recovery, discharge_path, status, created_at')
        .eq('athlete_id', data.user.id)
        .order('created_at', { ascending: false })
      if (loadError) setError(loadError.message)
      else setInjuries((rows ?? []) as Injury[])
    }
  function fileProblem(file: File | null) {
      if (!file) return ''
      if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) return 'Solo se aceptan PDF, JPG o PNG.'
      if (file.size > maxFileBytes) return 'Cada archivo puede pesar hasta 5 MB.'
      return ''
    }
  function validate() {
      if (!form.name.trim()) return 'Escribe el nombre de la lesión.'
      if (!form.description.trim()) return 'Describe la lesión.'
      if (!form.recovery.trim()) return 'Describe la recuperación.'
      return fileProblem(diagnosis) || fileProblem(discharge)
    }
  // Los documentos van a Cloudflare R2 por nuestra ruta, que valida el permiso.
    async function uploadDocument(id: string, file: File, kind: 'diagnosis' | 'discharge') {
      const safeName = file.name.replace(/[^\w.-]/g, '_')
      const path = `${userId}/${id}/${kind}-${Date.now()}-${safeName}`
      await subirArchivo({ archivo: file, tipo: 'salud', ruta: path })
      return path
    }
  async function save() {
      const problem = validate()
      if (problem) return setError(problem)
      if (!supabase || !userId) return setError('Inicia sesión para guardar tu historial.')
      setSaving(true)
      setError('')
      setMessage('')
      const id = crypto.randomUUID()
      try {
        const diagnosisPath = diagnosis ? await uploadDocument(id, diagnosis, 'diagnosis') : null
        const dischargePath = discharge ? await uploadDocument(id, discharge, 'discharge') : null
        const { error: insertError } = await supabase.from('athlete_injuries').insert({
          id,
          athlete_id: userId,
          name: form.name.trim(),
          description: form.description.trim(),
          recovery: form.recovery.trim(),
          status: form.status,
          diagnosis_path: diagnosisPath,
          discharge_path: dischargePath,
        })
        if (insertError) throw new Error(insertError.message)
        setForm({ name: '', description: '', recovery: '', status: 'en_recuperacion' })
        setDiagnosis(null)
        setDischarge(null)
        setMessage('Lesión guardada.')
        await load()
      } catch (saveError) {
        setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar la lesión.')
      } finally {
        setSaving(false)
      }
    }
  // Cambia el estado de una lesión al momento. Si falla, vuelve al anterior.
    async function changeStatus(id: string, status: Status) {
      if (!supabase) return
      const previous = injuries.find((i) => i.id === id)?.status
      setInjuries((current) => current.map((i) => (i.id === id ? { ...i, status } : i)))
      const { error: updateError } = await supabase.from('athlete_injuries').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
      if (updateError) {
        setError(updateError.message)
        if (previous) setInjuries((current) => current.map((i) => (i.id === id ? { ...i, status: previous } : i)))
      }
    }
  async function openDocument(path: string) {
      try {
        await abrirDocumentoSalud(path)
      } catch (fallo) {
        setError(fallo instanceof Error ? fallo.message : 'No se pudo abrir el documento.')
      }
    }

  return {
    load,
    fileProblem,
    validate,
    uploadDocument,
    save,
    changeStatus,
    openDocument,
  }
}
