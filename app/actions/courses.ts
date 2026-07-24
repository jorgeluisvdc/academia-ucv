'use server'

import { createClient } from '@/lib/supabase/server'
import { CourseRow } from '@/types/database'
import { revalidatePath } from 'next/cache'

export async function getCourses(): Promise<{ data: CourseRow[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'No autenticado' }

    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return { data: null, error: error.message }
    return { data, error: null }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Error al obtener cursos' }
  }
}

export async function createCourse(payload: { name: string; code?: string; color?: string }): Promise<{ data: CourseRow | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'No autenticado' }

    if (!payload.name || !payload.name.trim()) {
      return { data: null, error: 'El nombre del curso es obligatorio' }
    }

    const { data, error } = await supabase
      .from('courses')
      .insert({
        user_id: user.id,
        name: payload.name.trim(),
        code: payload.code?.trim() || null,
        color: payload.color || '#1F4E79',
      })
      .select()
      .single()

    if (error) return { data: null, error: error.message }
    revalidatePath('/courses')
    revalidatePath('/tasks')
    revalidatePath('/dashboard')
    return { data, error: null }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Error al crear curso' }
  }
}

export async function updateCourse(id: string, payload: { name: string; code?: string; color?: string }): Promise<{ data: CourseRow | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'No autenticado' }

    if (!payload.name || !payload.name.trim()) {
      return { data: null, error: 'El nombre del curso es obligatorio' }
    }

    const { data, error } = await supabase
      .from('courses')
      .update({
        name: payload.name.trim(),
        code: payload.code?.trim() || null,
        color: payload.color || '#1F4E79',
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) return { data: null, error: error.message }
    revalidatePath('/courses')
    revalidatePath('/tasks')
    revalidatePath('/dashboard')
    return { data, error: null }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Error al actualizar curso' }
  }
}

export async function deleteCourse(id: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'No autenticado' }

    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) return { success: false, error: error.message }
    revalidatePath('/courses')
    revalidatePath('/tasks')
    revalidatePath('/dashboard')
    return { success: true, error: null }
  } catch (err: any) {
    return { success: false, error: err?.message || 'Error al eliminar curso' }
  }
}
