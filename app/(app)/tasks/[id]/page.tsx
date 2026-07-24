'use client'

import { useState, useEffect, useTransition, use } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Modal } from "@/components/ui/modal"
import { ArrowLeft, Calendar, Edit3, Trash2, Loader2, CheckCircle2, Clock, Circle, AlertTriangle, GraduationCap, AlignLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { getTaskById, updateTask, updateTaskStatus, deleteTask } from "@/app/actions/tasks"
import { getCourses } from "@/app/actions/courses"
import { TaskWithCourse, CourseRow } from "@/types/database"
import { toast } from "sonner"

type TaskStatus = 'pendiente' | 'en_progreso' | 'completada'

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const [task, setTask] = useState<TaskWithCourse | null>(null)
  const [courses, setCourses] = useState<CourseRow[]>([])
  const [loading, setLoading] = useState(true)
  const [, startTransition] = useTransition()

  // Edit Modal State
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [courseId, setCourseId] = useState<string>('none')
  const [priority, setPriority] = useState<'baja' | 'media' | 'alta'>('media')
  const [status, setStatus] = useState<TaskStatus>('pendiente')
  const [dueDate, setDueDate] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchTask = async () => {
    setLoading(true)
    const [taskRes, coursesRes] = await Promise.all([
      getTaskById(resolvedParams.id),
      getCourses()
    ])

    if (taskRes.error) {
      toast.error(`Error al obtener tarea: ${taskRes.error}`)
    } else {
      setTask(taskRes.data)
      if (taskRes.data) {
        setTitle(taskRes.data.title)
        setDescription(taskRes.data.description || '')
        setCourseId(taskRes.data.course_id || 'none')
        setPriority(taskRes.data.priority)
        setStatus(taskRes.data.status)
        setDueDate(taskRes.data.due_date || '')
      }
    }

    if (coursesRes.data) setCourses(coursesRes.data)
    setLoading(false)
  }

  useEffect(() => {
    fetchTask()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedParams.id])

  const handleStatusChange = (newStatus: TaskStatus) => {
    if (!task) return
    const prevTask = { ...task }
    setTask({ ...task, status: newStatus })

    const statusLabels = { pendiente: 'Pendiente', en_progreso: 'En Progreso', completada: 'Completada' }
    toast.success(`Estado actualizado a ${statusLabels[newStatus]}`)

    startTransition(async () => {
      const { success, error } = await updateTaskStatus(task.id, newStatus)
      if (!success || error) {
        setTask(prevTask)
        toast.error(`Error al cambiar estado: ${error}`)
      }
    })
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!task) return
    if (!title.trim()) {
      toast.error('El título de la tarea es obligatorio')
      return
    }

    const matchedCourse = courses.find((c) => c.id === courseId) || null
    const updatedTask: TaskWithCourse = {
      ...task,
      title: title.trim(),
      description: description.trim() || null,
      course_id: courseId === 'none' ? null : courseId,
      priority,
      status,
      due_date: dueDate || null,
      courses: matchedCourse ? { id: matchedCourse.id, name: matchedCourse.name, code: matchedCourse.code, color: matchedCourse.color } : null,
    }

    const prevTask = { ...task }
    setTask(updatedTask)
    setIsEditOpen(false)
    toast.success('Tarea actualizada correctamente')

    setSubmitting(true)
    const { error } = await updateTask(task.id, {
      title: title.trim(),
      description: description.trim() || null,
      course_id: courseId === 'none' ? null : courseId,
      priority,
      status,
      due_date: dueDate || null,
    })
    setSubmitting(false)

    if (error) {
      setTask(prevTask)
      toast.error(`Error al guardar cambios: ${error}`)
    }
  }

  const handleDelete = () => {
    if (!task) return
    if (!confirm(`¿Estás seguro de eliminar la tarea "${task.title}"?`)) return

    toast.success('Tarea eliminada')
    router.push('/tasks')

    startTransition(async () => {
      const { success, error } = await deleteTask(task.id)
      if (!success || error) {
        toast.error(`Error al eliminar tarea: ${error}`)
      }
    })
  }

  const priorityBadge = (p: 'baja' | 'media' | 'alta') => {
    switch (p) {
      case 'alta':
        return <Badge variant="outline" className="bg-destructive/10 text-destructive border-transparent font-semibold">ALTA PRIORIDAD</Badge>
      case 'media':
        return <Badge variant="outline" className="bg-tertiary/15 text-tertiary-foreground border-transparent font-semibold">PRIORIDAD MEDIA</Badge>
      case 'baja':
        return <Badge variant="outline" className="bg-secondary/15 text-secondary-foreground border-transparent font-semibold">PRIORIDAD BAJA</Badge>
    }
  }

  const formatDueDate = (dateStr: string | null) => {
    if (!dateStr) return 'Sin fecha de vencimiento'
    const [year, month, day] = dateStr.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
    return date.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })
  }

  if (loading) {
    return (
      <div className="space-y-8 max-w-3xl">
        <div className="h-8 w-40 bg-muted animate-pulse rounded" />
        <Card className="shadow-sm h-64 bg-card animate-pulse" />
      </div>
    )
  }

  if (!task) {
    return (
      <div className="space-y-6 max-w-3xl">
        <Link href="/tasks" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Volver a Tareas
        </Link>
        <Card className="p-8 text-center">
          <h2 className="text-xl font-bold">Tarea no encontrada</h2>
          <p className="text-muted-foreground mt-1">La tarea solicitada no existe o fue eliminada.</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-4">
        <Link
          href="/tasks"
          className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">Volver</span>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Detalle de Tarea</h1>
      </div>

      <Card className="shadow-sm rounded-2xl overflow-hidden">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-border">
            <div className="space-y-3 min-w-0">
              {priorityBadge(task.priority)}
              <h2 className={`text-3xl font-bold leading-tight text-foreground ${task.status === 'completada' ? 'line-through decoration-muted-foreground/50' : ''}`}>
                {task.title}
              </h2>
              {task.courses && (
                <span
                  className="inline-block font-medium text-white px-2.5 py-1 rounded-md text-xs"
                  style={{ backgroundColor: task.courses.color || '#1F4E79' }}
                >
                  {task.courses.code || task.courses.name}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Button variant="outline" onClick={() => setIsEditOpen(true)} className="gap-2">
                <Edit3 className="h-4 w-4" />
                Editar
              </Button>
              <Button
                variant="outline"
                onClick={handleDelete}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Eliminar
              </Button>
            </div>
          </div>

          {/* Info grid: Prioridad / Fecha de Entrega / Curso */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-b border-border">
            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <AlertTriangle className="h-3.5 w-3.5" /> Prioridad
              </p>
              <p className="text-sm font-semibold text-foreground capitalize">{task.priority}</p>
            </div>
            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" /> Fecha de Entrega
              </p>
              <p className="text-sm font-semibold text-foreground">{formatDueDate(task.due_date)}</p>
            </div>
            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <GraduationCap className="h-3.5 w-3.5" /> Curso / Proyecto
              </p>
              <p className="text-sm font-semibold text-foreground">{task.courses?.name || 'Sin curso asociado'}</p>
            </div>
          </div>

          <div className="py-6 space-y-2">
            <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <AlignLeft className="h-4 w-4 text-muted-foreground" />
              Descripción y Notas
            </h3>
            {task.description ? (
              <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {task.description}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">Sin descripción registrada.</p>
            )}
          </div>

          <div className="pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Estado actual</p>
              <p className="text-sm font-semibold text-foreground">
                {task.status === 'pendiente' && 'Pendiente'}
                {task.status === 'en_progreso' && 'En Progreso'}
                {task.status === 'completada' && 'Completada'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {task.status !== 'pendiente' && (
                <Button variant="outline" size="sm" onClick={() => handleStatusChange('pendiente')} className="gap-1.5 text-xs">
                  <Circle className="h-3.5 w-3.5" /> Marcar Pendiente
                </Button>
              )}
              {task.status !== 'en_progreso' && (
                <Button variant="outline" size="sm" onClick={() => handleStatusChange('en_progreso')} className="gap-1.5 text-xs">
                  <Clock className="h-3.5 w-3.5 text-tertiary-foreground" /> Marcar En Progreso
                </Button>
              )}
              {task.status !== 'completada' && (
                <Button size="sm" onClick={() => handleStatusChange('completada')} className="gap-1.5 text-xs bg-secondary hover:bg-secondary/90 text-secondary-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Marcar Completada
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modal: Editar Tarea */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Editar Tarea">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="detail-title">Título *</Label>
            <Input
              id="detail-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="detail-desc">Descripción</Label>
            <textarea
              id="detail-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="detail-course">Curso</Label>
              <select
                id="detail-course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="none">Sin Curso</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.code ? `(${c.code})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="detail-priority">Prioridad</Label>
              <select
                id="detail-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'baja' | 'media' | 'alta')}
                className="w-full h-10 rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="detail-status">Estado</Label>
              <select
                id="detail-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full h-10 rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="pendiente">Pendiente</option>
                <option value="en_progreso">En Progreso</option>
                <option value="completada">Completada</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="detail-date">Vencimiento</Label>
              <Input
                id="detail-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Guardar cambios
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
