'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  Settings,
  BookOpen,
  Users,
  Plus,
  HelpCircle,
} from 'lucide-react'
import type { CourseRow } from '@/types/database'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Tareas', href: '/tasks', icon: CheckSquare },
  { name: 'Calendario', href: '/calendar', icon: Calendar },
  { name: 'Cursos', href: '/courses', icon: BookOpen },
  { name: 'Docentes', href: '/teachers', icon: Users },
  { name: 'Configuración', href: '/settings', icon: Settings },
]

interface SidebarProps {
  courses: CourseRow[]
}

export function Sidebar({ courses }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <div className="flex h-screen w-[240px] flex-shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-4 py-6">
      <div className="flex items-center gap-2.5 px-2 mb-1">
        <Image src="/logo.png" alt="AcademIA" width={32} height={32} />
        <span className="text-xl font-bold tracking-tight text-foreground">AcademIA</span>
      </div>
      <p className="px-2 mb-6 text-xs text-muted-foreground">Master&apos;s Workspace</p>

      <nav className="flex flex-col gap-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <item.icon className="h-5 w-5" strokeWidth={1.5} />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {courses.length > 0 && (
        <div className="mt-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-3 mb-2 block">
            Mis Cursos
          </span>
          <div className="flex flex-col gap-0.5">
            {courses.slice(0, 6).map((course) => (
              <Link
                key={course.id}
                href="/courses"
                className="flex items-center gap-3 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors truncate"
              >
                <span
                  className="h-2 w-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: course.color || '#1F4E79' }}
                />
                <span className="truncate">{course.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1" />

      <div className="space-y-2 pt-4 border-t border-sidebar-border">
        <button
          onClick={() => router.push('/tasks')}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nueva Tarea
        </button>

        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-not-allowed"
          title="Ayuda (próximamente)"
        >
          <HelpCircle className="h-5 w-5" strokeWidth={1.5} />
          Ayuda
        </button>
      </div>
    </div>
  )
}
