'use server'

import { createClient } from '@/lib/supabase/server'
import { TeacherRow } from '@/types/database'
import { revalidatePath } from 'next/cache'

export async function getTeachers(): Promise<{ data: TeacherRow[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'No autenticado' }

    const { data, error } = await supabase
      .from('teachers')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Error al obtener docentes' }
  }
}

export async function createTeacher(payload: { full_name: string; email?: string; phone?: string }): Promise<{ data: TeacherRow | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'No autenticado' }

    if (!payload.full_name || !payload.full_name.trim()) {
      return { data: null, error: 'El nombre del docente es obligatorio' }
    }

    const { data, error } = await supabase
      .from('teachers')
      .insert({
        user_id: user.id,
        full_name: payload.full_name.trim(),
        email: payload.email?.trim() || null,
        phone: payload.phone?.trim() || null,
      })
      .select()
      .single()

    if (error) return { data: null, error: error.message }
    revalidatePath('/teachers')
    return { data, error: null }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Error al crear docente' }
  }
}

export async function updateTeacher(id: string, payload: { full_name: string; email?: string; phone?: string }): Promise<{ data: TeacherRow | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'No autenticado' }

    if (!payload.full_name || !payload.full_name.trim()) {
      return { data: null, error: 'El nombre del docente es obligatorio' }
    }

    const { data, error } = await supabase
      .from('teachers')
      .update({
        full_name: payload.full_name.trim(),
        email: payload.email?.trim() || null,
        phone: payload.phone?.trim() || null,
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) return { data: null, error: error.message }
    revalidatePath('/teachers')
    return { data, error: null }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Error al actualizar docente' }
  }
}

export async function deleteTeacher(id: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'No autenticado' }

    const { error } = await supabase
      .from('teachers')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) return { success: false, error: error.message }
    revalidatePath('/teachers')
    return { success: true, error: null }
  } catch (err: any) {
    return { success: false, error: err?.message || 'Error al eliminar docente' }
  }
}
