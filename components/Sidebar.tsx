import Link from 'next/link'
import { Logo } from './Logo'
import { LogoutButton } from './LogoutButton'
import { LayoutDashboard, BookOpen, CheckSquare, Settings } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { createClient } from '@/lib/supabase/server'

export async function Sidebar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const email = user?.email ?? ''
  const name = (user?.user_metadata?.full_name as string | undefined) ?? email.split('@')[0]
  const initials = name
    .split(' ')
    .map((n: string) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-border bg-card px-4 py-6 shadow-sm flex-shrink-0">
      <div className="mb-8 pl-2">
        <Logo />
      </div>

      <div className="flex-1 space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 px-2">
          Menú
        </div>
        <Link
          href="/dashboard"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <LayoutDashboard className="h-5 w-5" />
          Dashboard
        </Link>
        <Link
          href="/courses"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <BookOpen className="h-5 w-5" />
          Cursos
        </Link>
        <Link
          href="/tasks"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <CheckSquare className="h-5 w-5" />
          Tareas
        </Link>
      </div>

      <div className="border-t border-border pt-4">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar className="h-9 w-9 border border-border bg-primary/10">
            <AvatarFallback className="text-sm font-semibold text-primary bg-primary/10">
              {initials || '?'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-foreground">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{email}</p>
          </div>
        </div>
        <div className="mt-2 space-y-1">
          <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <Settings className="h-4 w-4" />
            Configuración
          </button>
          <LogoutButton />
        </div>
      </div>
    </aside>
  )
}
