'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CircleAlert, Clock, CheckCircle2, ClipboardList, Plus } from 'lucide-react'
import { getDashboardStats } from '@/app/actions/tasks'
import { TaskWithCourse } from '@/types/database'
import Link from 'next/link'

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<{
    totalTasks: number
    pendingCount: number
    inProgressCount: number
    completedCount: number
    tasksDueSoon: TaskWithCourse[]
    courseLoad: { courseName: string; taskCount: number; color: string }[]
    error: string | null
  }>({
    totalTasks: 0,
    pendingCount: 0,
    inProgressCount: 0,
    completedCount: 0,
    tasksDueSoon: [],
    courseLoad: [],
    error: null,
  })

  useEffect(() => {
    async function loadStats() {
      setLoading(true)
      const res = await getDashboardStats()
      setStats(res)
      setLoading(false)
    }
    loadStats()
  }, [])

  const priorityBadge = (p: 'baja' | 'media' | 'alta') => {
    switch (p) {
      case 'alta':
        return <Badge variant="outline" className="bg-destructive/10 text-destructive border-transparent">ALTA</Badge>
      case 'media':
        return <Badge variant="outline" className="bg-tertiary/15 text-tertiary-foreground border-transparent">MEDIA</Badge>
      case 'baja':
        return <Badge variant="outline" className="bg-secondary/15 text-secondary-foreground border-transparent">BAJA</Badge>
    }
  }

  const formatDueDate = (dateStr: string | null) => {
    if (!dateStr) return 'Sin fecha'
    const [year, month, day] = dateStr.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
    return date.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short' })
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <div className="h-8 w-64 bg-muted animate-pulse rounded mb-2" />
          <div className="h-5 w-96 bg-muted animate-pulse rounded" />
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse shadow-sm h-28 bg-card" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="animate-pulse shadow-sm h-64 bg-card" />
          <Card className="animate-pulse shadow-sm h-64 bg-card" />
        </div>
      </div>
    )
  }

  const maxCourseTaskCount = Math.max(...stats.courseLoad.map((c) => c.taskCount), 1)

  return (
    <div className="space-y-8 relative">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Tablero Principal</h1>
        <p className="text-muted-foreground mt-1 text-lg">Resumen en tiempo real de tu carga académica.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="shadow-sm border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-1">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Tareas</CardTitle>
            <ClipboardList className="h-5 w-5 text-primary" strokeWidth={1.5} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.totalTasks}</div>
            <p className="text-xs text-muted-foreground mt-1">Carga académica total</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-l-4 border-l-destructive">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-1">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-destructive">Pendientes</CardTitle>
            <CircleAlert className="h-5 w-5 text-destructive" strokeWidth={1.5} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{stats.pendingCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Requieren atención inmediata</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-l-4 border-l-tertiary">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-1">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-tertiary-foreground">En Progreso</CardTitle>
            <Clock className="h-5 w-5 text-tertiary-foreground" strokeWidth={1.5} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-tertiary-foreground">{stats.inProgressCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Hitos críticos de la semana</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-l-4 border-l-secondary">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-1">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-secondary-foreground">Completadas</CardTitle>
            <CheckCircle2 className="h-5 w-5 text-secondary-foreground" strokeWidth={1.5} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-secondary-foreground">{stats.completedCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Progreso total del semestre</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Tasks Due Soon */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Vence Próximamente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.tasksDueSoon.length === 0 ? (
              <p className="text-sm text-muted-foreground italic text-center py-6">
                ¡Al día! No tienes tareas pendientes próximas a vencer.
              </p>
            ) : (
              stats.tasksDueSoon.map((task) => (
                <Link
                  key={task.id}
                  href={`/tasks/${task.id}`}
                  className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0 hover:bg-muted/40 p-2 rounded-lg transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {task.priority === 'alta' ? (
                      <CircleAlert className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                    ) : (
                      <Clock className="h-5 w-5 text-tertiary-foreground mt-0.5 flex-shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">{task.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {task.courses?.name || 'Sin curso'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {priorityBadge(task.priority)}
                    <span className="text-xs font-semibold whitespace-nowrap text-foreground">
                      {formatDueDate(task.due_date)}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        {/* Course Load Breakdown */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Carga por Curso</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {stats.courseLoad.length === 0 ? (
              <p className="text-sm text-muted-foreground italic text-center py-6">
                No hay cursos o tareas registradas.
              </p>
            ) : (
              stats.courseLoad.map((item, index) => {
                const percentage = Math.round((item.taskCount / maxCourseTaskCount) * 100)
                return (
                  <div key={index} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-foreground">{item.courseName}</span>
                      <span className="text-xs text-muted-foreground font-semibold">
                        {item.taskCount} {item.taskCount === 1 ? 'tarea' : 'tareas'}
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>

      <Link
        href="/tasks"
        className="fixed bottom-8 right-8 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors"
        title="Nueva tarea"
      >
        <Plus className="h-6 w-6" />
        <span className="sr-only">Nueva tarea</span>
      </Link>
    </div>
  )
}
