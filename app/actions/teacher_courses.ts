'use server'

import { createClient } from '@/lib/supabase/server'
import { TeacherCourseWithCourse } from '@/types/database'
import { revalidatePath } from 'next/cache'

export async function getTeacherCourses(teacherId: string): Promise<{ data: TeacherCourseWithCourse[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'No autenticado' }

    const { data, error } = await supabase
      .from('teacher_courses')
      .select('*, courses(id, name, code, color)')
      .eq('teacher_id', teacherId)
      .order('created_at', { ascending: true })

    if (error) return { data: null, error: error.message }
    return { data: data as unknown as TeacherCourseWithCourse[], error: null }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Error al obtener los cursos del docente' }
  }
}

export async function setTeacherCourses(teacherId: string, courseIds: string[]): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'No autenticado' }

    const { error: deleteError } = await supabase
      .from('teacher_courses')
      .delete()
      .eq('teacher_id', teacherId)
      .eq('user_id', user.id)

    if (deleteError) return { success: false, error: deleteError.message }

    if (courseIds.length > 0) {
      const rows = courseIds.map((courseId) => ({
        teacher_id: teacherId,
        course_id: courseId,
        user_id: user.id,
      }))

      const { error: insertError } = await supabase.from('teacher_courses').insert(rows)
      if (insertError) return { success: false, error: insertError.message }
    }

    revalidatePath('/teachers')
    return { success: true, error: null }
  } catch (err: any) {
    return { success: false, error: err?.message || 'Error al asignar cursos al docente' }
  }
}
