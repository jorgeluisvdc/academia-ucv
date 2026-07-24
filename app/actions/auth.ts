'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

type ActionState = { error: string } | undefined

export async function login(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return { error: error.message }
  }

  redirect('/dashboard')
}

export async function signup(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('full_name') as string

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  })

  if (error) {
    return { error: error.message }
  }

  redirect('/dashboard')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function updateProfile(payload: { full_name: string; email: string }): Promise<{ error: string | null; emailChanged?: boolean }> {
  try {
    if (!payload.full_name.trim()) return { error: 'El nombre completo es obligatorio' }
    if (!payload.email.trim()) return { error: 'El correo electrónico es obligatorio' }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'No autenticado' }

    const emailChanged = payload.email.trim().toLowerCase() !== user.email?.toLowerCase()

    const { error } = await supabase.auth.updateUser({
      ...(emailChanged ? { email: payload.email.trim() } : {}),
      data: { full_name: payload.full_name.trim() },
    })

    if (error) return { error: error.message }

    revalidatePath('/settings')
    revalidatePath('/dashboard')
    return { error: null, emailChanged }
  } catch (err: any) {
    return { error: err?.message || 'Error al actualizar el perfil' }
  }
}

export async function updatePassword(payload: { password: string }): Promise<{ error: string | null }> {
  try {
    if (!payload.password || payload.password.length < 6) {
      return { error: 'La contraseña debe tener al menos 6 caracteres' }
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'No autenticado' }

    const { error } = await supabase.auth.updateUser({ password: payload.password })
    if (error) return { error: error.message }

    return { error: null }
  } catch (err: any) {
    return { error: err?.message || 'Error al actualizar la contraseña' }
  }
}
