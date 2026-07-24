'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sun, Moon, Loader2, Eye, EyeOff, User as UserIcon, Lock, Palette } from 'lucide-react'
import { updateProfile, updatePassword } from '@/app/actions/auth'
import { useTheme } from '@/lib/use-theme'
import { toast } from 'sonner'
import type { User } from '@supabase/supabase-js'

interface SettingsPanelsProps {
  user: User | null
}

export function SettingsPanels({ user }: SettingsPanelsProps) {
  return (
    <div className="space-y-6 max-w-2xl">
      <ProfileCard user={user} />
      <PasswordCard />
      <AppearanceCard />
    </div>
  )
}

function ProfileCard({ user }: { user: User | null }) {
  const [fullName, setFullName] = useState((user?.user_metadata?.full_name as string | undefined) || '')
  const [email, setEmail] = useState(user?.email || '')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !email.trim()) {
      toast.error('Nombre y correo son obligatorios')
      return
    }

    setSubmitting(true)
    const { error, emailChanged } = await updateProfile({ full_name: fullName, email })
    setSubmitting(false)

    if (error) {
      toast.error(`No se pudo actualizar el perfil: ${error}`)
      return
    }

    if (emailChanged) {
      toast.success('Perfil actualizado. Revisa tu correo para confirmar el nuevo email.')
    } else {
      toast.success('Perfil actualizado correctamente')
    }
  }

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-bold">
          <UserIcon className="h-5 w-5 text-primary" strokeWidth={1.5} />
          Perfil
        </CardTitle>
        <CardDescription>Tu nombre y correo visibles en AcademIA.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="settings-full-name">Nombre completo</Label>
            <Input
              id="settings-full-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Juan Pérez"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-email">Correo electrónico</Label>
            <Input
              id="settings-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@universidad.edu"
              required
            />
            <p className="text-xs text-muted-foreground">Si lo cambias, te enviaremos un correo de confirmación.</p>
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Guardar cambios
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function PasswordCard() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres')
      return
    }
    if (password !== confirmPassword) {
      toast.error('Las contraseñas no coinciden')
      return
    }

    setSubmitting(true)
    const { error } = await updatePassword({ password })
    setSubmitting(false)

    if (error) {
      toast.error(`No se pudo actualizar la contraseña: ${error}`)
      return
    }

    setPassword('')
    setConfirmPassword('')
    toast.success('Contraseña actualizada correctamente')
  }

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-bold">
          <Lock className="h-5 w-5 text-primary" strokeWidth={1.5} />
          Contraseña
        </CardTitle>
        <CardDescription>Actualiza la contraseña de tu cuenta.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="settings-password">Nueva contraseña</Label>
            <div className="relative">
              <Input
                id="settings-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                minLength={6}
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-confirm-password">Confirmar contraseña</Label>
            <Input
              id="settings-confirm-password"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite la contraseña"
              minLength={6}
              required
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Actualizar contraseña
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function AppearanceCard() {
  const { theme, setTheme } = useTheme()

  const options: { value: 'light' | 'dark'; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Claro', icon: Sun },
    { value: 'dark', label: 'Oscuro', icon: Moon },
  ]

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-bold">
          <Palette className="h-5 w-5 text-primary" strokeWidth={1.5} />
          Apariencia
        </CardTitle>
        <CardDescription>Elige cómo se ve AcademIA en este dispositivo.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="inline-flex rounded-lg border border-border bg-muted/40 p-1">
          {options.map(({ value, label, icon: Icon }) => {
            const active = theme === value
            return (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
