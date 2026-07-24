'use client'

import { useActionState } from 'react'
import { login } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthShowcasePanel } from '@/components/auth-showcase-panel'
import Link from 'next/link'
import Image from 'next/image'
import { Eye, EyeOff, Loader2, Mail, Lock, GraduationCap } from 'lucide-react'
import { useState } from 'react'

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [state, action, pending] = useActionState(login, undefined)

  return (
    <div className="grid min-h-screen lg:grid-cols-2 bg-background">
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg sm:p-10">
          <div className="text-center mb-8">
            <Image src="/logo.png" alt="AcademIA" width={64} height={64} className="mx-auto mb-3" priority />
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Bienvenido a AcademIA</h1>
            <p className="mt-2 text-muted-foreground">Gestiona tu excelencia académica hoy mismo.</p>
          </div>

          <form action={action} className="space-y-5">
            {state?.error && (
              <div className="rounded-md bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                {state.error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Correo Electrónico</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="nombre@universidad.edu"
                  required
                  className="h-11 bg-muted/60 pl-10"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Contraseña</Label>
                <span className="text-sm font-medium text-secondary-foreground cursor-not-allowed" title="Próximamente">
                  ¿Olvidaste tu contraseña?
                </span>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  required
                  className="h-11 bg-muted/60 pl-10 pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-muted-foreground select-none">
              <input type="checkbox" className="h-4 w-4 rounded border-input accent-primary" />
              Recordarme en este equipo
            </label>

            <Button
              type="submit"
              disabled={pending}
              className="w-full h-11 text-base font-medium"
            >
              {pending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Iniciando sesión…
                </>
              ) : (
                'Iniciar Sesión'
              )}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            o accede con
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full h-11 gap-2 cursor-not-allowed"
            title="Acceso institucional próximamente"
          >
            <GraduationCap className="h-5 w-5" />
            Institucional
          </Button>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            ¿No tienes una cuenta?{' '}
            <Link href="/signup" className="font-semibold text-primary hover:underline">
              Crear cuenta
            </Link>
          </p>

          <div className="mt-8 flex justify-center gap-6 text-xs text-muted-foreground">
            <span className="cursor-not-allowed">Términos</span>
            <span className="cursor-not-allowed">Privacidad</span>
            <span className="cursor-not-allowed">Soporte</span>
          </div>
        </div>
      </div>

      <AuthShowcasePanel
        headline="Eleva tus metas de investigación."
        quote="La excelencia académica comienza con una gran organización."
      />
    </div>
  )
}
