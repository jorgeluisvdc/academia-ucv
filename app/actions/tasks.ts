'use server'

import { createClient } from '@/lib/supabase/server'
import { TaskWithCourse, TaskRow } from '@/types/database'
import { revalidatePath } from 'next/cache'

export interface TaskFilters {
  course_id?: string
  priority?: 'baja' | 'media' | 'alta' | 'all'
  status?: 'pendiente' | 'en_progreso' | 'completada' | 'all'
}

export async function getTasks(filters?: TaskFilters): Promise<{ data: TaskWithCourse[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'No autenticado' }

    let query = supabase
      .from('tasks')
      .select('*, courses(id, name, code, color)')
      .order('due_date', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false })

    if (filters?.course_id && filters.course_id !== 'all') {
      query = query.eq('course_id', filters.course_id)
    }

    if (filters?.priority && filters.priority !== 'all') {
      query = query.eq('priority', filters.priority)
    }

    if (filters?.status && filters.status !== 'all') {
      query = query.eq('status', filters.status)
    }

    const { data, error } = await query

    if (error) return { data: null, error: error.message }
    return { data: data as TaskWithCourse[], error: null }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Error al obtener tareas' }
  }
}

export async function getTaskById(id: string): Promise<{ data: TaskWithCourse | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'No autenticado' }

    const { data, error } = await supabase
      .from('tasks')
      .select('*, courses(id, name, code, color)')
      .eq('id', id)
      .single()

    if (error) return { data: null, error: error.message }
    return { data: data as TaskWithCourse, error: null }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Error al obtener detalle de tarea' }
  }
}

export async function createTask(payload: {
  title: string
  description?: string
  course_id?: string
  priority?: 'baja' | 'media' | 'alta'
  status?: 'pendiente' | 'en_progreso' | 'completada'
  due_date?: string
}): Promise<{ data: TaskRow | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'No autenticado' }

    if (!payload.title || !payload.title.trim()) {
      return { data: null, error: 'El título de la tarea es obligatorio' }
    }

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        user_id: user.id,
        title: payload.title.trim(),
        description: payload.description?.trim() || null,
        course_id: payload.course_id && payload.course_id !== 'none' ? payload.course_id : null,
        priority: payload.priority || 'media',
        status: payload.status || 'pendiente',
        due_date: payload.due_date || null,
      })
      .select()
      .single()

    if (error) return { data: null, error: error.message }
    revalidatePath('/tasks')
    revalidatePath('/dashboard')
    return { data, error: null }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Error al crear tarea' }
  }
}

export async function updateTask(id: string, payload: {
  title?: string
  description?: string | null
  course_id?: string | null
  priority?: 'baja' | 'media' | 'alta'
  status?: 'pendiente' | 'en_progreso' | 'completada'
  due_date?: string | null
}): Promise<{ data: TaskRow | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { data: null, error: 'No autenticado' }

    const updates: Partial<TaskRow> = {
      updated_at: new Date().toISOString(),
    }

    if (payload.title !== undefined) updates.title = payload.title.trim()
    if (payload.description !== undefined) updates.description = payload.description?.trim() || null
    if (payload.course_id !== undefined) updates.course_id = payload.course_id && payload.course_id !== 'none' ? payload.course_id : null
    if (payload.priority !== undefined) updates.priority = payload.priority
    if (payload.status !== undefined) updates.status = payload.status
    if (payload.due_date !== undefined) updates.due_date = payload.due_date || null

    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) return { data: null, error: error.message }
    revalidatePath('/tasks')
    revalidatePath(`/tasks/${id}`)
    revalidatePath('/dashboard')
    return { data, error: null }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Error al actualizar tarea' }
  }
}

export async function updateTaskStatus(id: string, status: 'pendiente' | 'en_progreso' | 'completada'): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'No autenticado' }

    const { error } = await supabase
      .from('tasks')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) return { success: false, error: error.message }
    revalidatePath('/tasks')
    revalidatePath(`/tasks/${id}`)
    revalidatePath('/dashboard')
    return { success: true, error: null }
  } catch (err: any) {
    return { success: false, error: err?.message || 'Error al actualizar estado de tarea' }
  }
}

export async function deleteTask(id: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'No autenticado' }

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) return { success: false, error: error.message }
    revalidatePath('/tasks')
    revalidatePath('/dashboard')
    return { success: true, error: null }
  } catch (err: any) {
    return { success: false, error: err?.message || 'Error al eliminar tarea' }
  }
}

export async function getDashboardStats(): Promise<{
  totalTasks: number
  pendingCount: number
  inProgressCount: number
  completedCount: number
  tasksDueSoon: TaskWithCourse[]
  courseLoad: { courseName: string; taskCount: number; color: string }[]
  error: string | null
}> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return {
        totalTasks: 0,
        pendingCount: 0,
        inProgressCount: 0,
        completedCount: 0,
        tasksDueSoon: [],
        courseLoad: [],
        error: 'No autenticado',
      }
    }

    const { data: tasks, error: tasksError } = await supabase
      .from('tasks')
      .select('*, courses(id, name, code, color)')

    if (tasksError) {
      return {
        totalTasks: 0,
        pendingCount: 0,
        inProgressCount: 0,
        completedCount: 0,
        tasksDueSoon: [],
        courseLoad: [],
        error: tasksError.message,
      }
    }

    const typedTasks = (tasks || []) as TaskWithCourse[]

    const totalTasks = typedTasks.length
    const pendingCount = typedTasks.filter((t) => t.status === 'pendiente').length
    const inProgressCount = typedTasks.filter((t) => t.status === 'en_progreso').length
    const completedCount = typedTasks.filter((t) => t.status === 'completada').length

    // Sort by due_date to get tasks due soon
    const pendingOrInProgress = typedTasks.filter((t) => t.status !== 'completada')
    pendingOrInProgress.sort((a, b) => {
      if (!a.due_date) return 1
      if (!b.due_date) return -1
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
    })
    const tasksDueSoon = pendingOrInProgress.slice(0, 5)

    // Course load breakdown
    const courseMap = new Map<string, { courseName: string; taskCount: number; color: string }>()
    typedTasks.forEach((t) => {
      const name = t.courses?.name || 'Sin Curso'
      const color = t.courses?.color || '#64748B'
      const existing = courseMap.get(name) || { courseName: name, taskCount: 0, color }
      existing.taskCount += 1
      courseMap.set(name, existing)
    })

    const courseLoad = Array.from(courseMap.values()).sort((a, b) => b.taskCount - a.taskCount)

    return {
      totalTasks,
      pendingCount,
      inProgressCount,
      completedCount,
      tasksDueSoon,
      courseLoad,
      error: null,
    }
  } catch (err: any) {
    return {
      totalTasks: 0,
      pendingCount: 0,
      inProgressCount: 0,
      completedCount: 0,
      tasksDueSoon: [],
      courseLoad: [],
      error: err?.message || 'Error al obtener métricas del dashboard',
    }
  }
}
