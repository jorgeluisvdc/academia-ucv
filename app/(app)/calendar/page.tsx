'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import { getTasks } from '@/app/actions/tasks'
import { TaskWithCourse } from '@/types/database'
import { toast } from 'sonner'

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MAX_VISIBLE_PER_DAY = 3

function toDateKey(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

const priorityDotClass: Record<'baja' | 'media' | 'alta', string> = {
  alta: 'bg-destructive',
  media: 'bg-tertiary',
  baja: 'bg-secondary',
}

const priorityChipClass: Record<'baja' | 'media' | 'alta', string> = {
  alta: 'bg-destructive/10 text-destructive',
  media: 'bg-tertiary/15 text-tertiary-foreground',
  baja: 'bg-secondary/15 text-secondary-foreground',
}

export default function CalendarPage() {
  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState<TaskWithCourse[]>([])
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()))
  const [expandedDay, setExpandedDay] = useState<string | null>(null)

  useEffect(() => {
    async function loadTasks() {
      setLoading(true)
      const { data, error } = await getTasks()
      if (error) toast.error(`Error al cargar tareas: ${error}`)
      else setTasks(data || [])
      setLoading(false)
    }
    loadTasks()
  }, [])

  const tasksByDate = useMemo(() => {
    const map = new Map<string, TaskWithCourse[]>()
    for (const task of tasks) {
      if (!task.due_date) continue
      const existing = map.get(task.due_date) || []
      existing.push(task)
      map.set(task.due_date, existing)
    }
    return map
  }, [tasks])

  const days = useMemo(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstOfMonth = new Date(year, month, 1)
    const startWeekday = (firstOfMonth.getDay() + 6) % 7 // Mon = 0 ... Sun = 6
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7
    const gridStart = new Date(year, month, 1 - startWeekday)

    return Array.from({ length: totalCells }, (_, i) => {
      const d = new Date(gridStart)
      d.setDate(gridStart.getDate() + i)
      return d
    })
  }, [currentMonth])

  const monthLabel = currentMonth.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' })
  const todayKey = toDateKey(new Date())

  const goToPrevMonth = () => setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  const goToNextMonth = () => setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  const goToToday = () => setCurrentMonth(startOfMonth(new Date()))

  const expandedTasks = expandedDay ? tasksByDate.get(expandedDay) || [] : []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Calendario</h1>
          <p className="text-muted-foreground mt-1">Tus tareas ubicadas en su fecha límite.</p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToToday}>Hoy</Button>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" onClick={goToPrevMonth} aria-label="Mes anterior">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={goToNextMonth} aria-label="Mes siguiente">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <span className="text-lg font-semibold text-foreground capitalize min-w-[10rem] text-center">
            {monthLabel}
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-destructive" /> Alta</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-tertiary" /> Media</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-secondary" /> Baja</span>
      </div>

      {loading ? (
        <Card className="shadow-sm h-[600px] bg-card animate-pulse" />
      ) : (
        <Card className="shadow-sm overflow-hidden !py-0">
          <div className="grid grid-cols-7 border-b border-border bg-muted/40">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="px-2 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {wd}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((day, idx) => {
              const key = toDateKey(day)
              const isCurrentMonth = day.getMonth() === currentMonth.getMonth()
              const isToday = key === todayKey
              const dayTasks = tasksByDate.get(key) || []
              const visibleTasks = dayTasks.slice(0, MAX_VISIBLE_PER_DAY)
              const overflowCount = dayTasks.length - visibleTasks.length

              return (
                <div
                  key={idx}
                  className={`min-h-[110px] border-b border-r border-border p-1.5 sm:p-2 ${
                    isCurrentMonth ? 'bg-card' : 'bg-muted/20'
                  } ${idx % 7 === 6 ? 'border-r-0' : ''}`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                      isToday
                        ? 'bg-primary text-primary-foreground'
                        : isCurrentMonth
                          ? 'text-foreground'
                          : 'text-muted-foreground/50'
                    }`}
                  >
                    {day.getDate()}
                  </span>

                  <div className="mt-1 space-y-1">
                    {visibleTasks.map((task) => (
                      <Link
                        key={task.id}
                        href={`/tasks/${task.id}`}
                        className={`block truncate rounded px-1.5 py-0.5 text-[11px] font-medium hover:opacity-75 transition-opacity ${
                          priorityChipClass[task.priority]
                        } ${task.status === 'completada' ? 'line-through opacity-60' : ''}`}
                        title={task.title}
                      >
                        <span className={`inline-block h-1.5 w-1.5 rounded-full mr-1 ${priorityDotClass[task.priority]}`} />
                        {task.title}
                      </Link>
                    ))}
                    {overflowCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setExpandedDay(key)}
                        className="block w-full truncate rounded px-1.5 py-0.5 text-left text-[11px] font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      >
                        +{overflowCount} más
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {tasks.length === 0 && !loading && (
        <Card className="p-12 text-center shadow-sm border-dashed">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
            <CalendarDays className="h-6 w-6 text-primary" strokeWidth={1.5} />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Sin tareas registradas</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            Crea tareas con fecha de vencimiento en la sección Tareas para verlas aquí.
          </p>
        </Card>
      )}

      {/* Modal: todas las tareas de un día */}
      <Modal
        isOpen={Boolean(expandedDay)}
        onClose={() => setExpandedDay(null)}
        title={
          expandedDay
            ? new Date(`${expandedDay}T00:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })
            : ''
        }
      >
        <div className="space-y-2">
          {expandedTasks.map((task) => (
            <Link
              key={task.id}
              href={`/tasks/${task.id}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 hover:bg-muted/40 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className={`h-2 w-2 rounded-full flex-shrink-0 ${priorityDotClass[task.priority]}`} />
                <span className={`text-sm font-medium truncate ${task.status === 'completada' ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                  {task.title}
                </span>
              </div>
              {task.courses && (
                <span
                  className="flex-shrink-0 text-[11px] font-semibold text-white px-2 py-0.5 rounded"
                  style={{ backgroundColor: task.courses.color || '#1F4E79' }}
                >
                  {task.courses.code || task.courses.name}
                </span>
              )}
            </Link>
          ))}
        </div>
      </Modal>
    </div>
  )
}
