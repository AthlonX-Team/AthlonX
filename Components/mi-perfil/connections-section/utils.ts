'use client'

import { Mail, Smartphone } from 'lucide-react';
import { supabase } from '../../../lib/supabase'
import { Channel } from './types';

export const channelOptions: Array<{ value: Channel; label: string; icon: typeof Smartphone }> = [
  { value: 'app', label: 'Solo en la app', icon: Smartphone },
  { value: 'app_email', label: 'App y correo', icon: Mail },
]
export const googleMessages: Record<string, { tone: 'success' | 'neutral' | 'danger'; text: string }> = {
  conectado: { tone: 'success', text: 'Google Calendar quedó conectado. Tus eventos aparecen en el calendario «AthlonX» de tu Google.' },
  cancelado: { tone: 'neutral', text: 'Cancelaste la conexión con Google Calendar.' },
}
export async function sessionToken() {
  const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } }
  return data.session?.access_token ?? null
}

// Mi perfil · Conexiones: calendarios externos (Google y Outlook) y cómo le llegan los avisos.
// Persona: la sincronización depende de su plan Pro (calendario_pro). Equipo y organización: de la función 'sincronizacion' de su plan.
