'use client'

import { useTransition } from 'react'
import { Menu } from '@base-ui/react/menu'
import { LogOut, Loader2 } from 'lucide-react'
import { logout } from '@/app/actions/auth'

interface UserMenuProps {
  fullName: string
  email: string
  initials: string
}

export function UserMenu({ fullName, email, initials }: UserMenuProps) {
  const [isPending, startTransition] = useTransition()

  function handleLogout() {
    startTransition(async () => {
      await logout()
    })
  }

  return (
    <div className="flex items-center gap-3">
      <div className="text-right hidden md:block">
        {fullName && <p className="text-sm font-semibold text-foreground leading-tight truncate max-w-[200px]">{fullName}</p>}
        <p className="text-xs text-muted-foreground leading-tight truncate max-w-[200px]">{email}</p>
      </div>

      <Menu.Root>
        <Menu.Trigger
          className="h-9 w-9 rounded-full bg-primary/15 flex items-center justify-center text-primary font-semibold text-xs select-none flex-shrink-0 cursor-pointer hover:bg-primary/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Menú de usuario"
        >
          {initials}
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="end" sideOffset={8} className="z-50">
            <Menu.Popup className="min-w-[220px] rounded-xl border border-border bg-card p-1.5 shadow-lg outline-none">
              <div className="px-2.5 py-2 border-b border-border mb-1">
                {fullName && <p className="text-sm font-semibold text-foreground truncate">{fullName}</p>}
                <p className="text-xs text-muted-foreground truncate">{email}</p>
              </div>
              <Menu.Item
                onClick={handleLogout}
                disabled={isPending}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-destructive cursor-pointer outline-none data-[highlighted]:bg-destructive/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" strokeWidth={1.5} />}
                {isPending ? 'Cerrando sesión…' : 'Cerrar Sesión'}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  )
}
