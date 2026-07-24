'use client'

import { useState, useEffect, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import {
  Plus,
  Edit3,
  Trash2,
  Circle,
  Clock,
  CheckCircle2,
  Loader2,
  Calendar,
  AlertTriangle,
  Filter,
  FileText,
  TrendingUp,
  ClipboardCheck,
  BookOpen,
} from 'lucide-react'
import { getTasks, createTask, updateTask, updateTaskStatus, deleteTask } from '@/app/actions/tasks'
import { getCourses } from '@/app/actions/courses'
import { TaskWithCourse, CourseRow } from '@/types/database'
import { toast } from 'sonner'
import Link from 'next/link'

type TaskStatus = 'pendiente' | 'en_progreso' | 'completada'

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskWithCourse[]>([])
  const [courses, setCourses] = useState<CourseRow[]>([])
  const [loading, setLoading] = useState(true)
  const [, startTransition] = useTransition()

  // Filter states
  const [selectedCourse, setSelectedCourse] = useState<string>('all')
  const [selectedPriority, setSelectedPriority] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')

  // Modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<TaskWithCourse | null>(null)

  // Form states
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [courseId, setCourseId] = useState<string>('none')
  const [priority, setPriority] = useState<'baja' | 'media' | 'alta'>('media')
  const [status, setStatus] = useState<TaskStatus>('pendiente')
  const [dueDate, setDueDate] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchInitialData = async () => {
    setLoading(true)
    const [tasksRes, coursesRes] = await Promise.all([getTasks(), getCourses()])
    if (tasksRes.error) toast.error(`Error al cargar tareas: ${tasksRes.error}`)
    else setTasks(tasksRes.data || [])

    if (coursesRes.data) setCourses(coursesRes.data)
    setLoading(false)
  }

  useEffect(() => {
    fetchInitialData()
  }, [])

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setCourseId('none')
    setPriority('media')
    setStatus('pendiente')
    setDueDate('')
    setEditingTask(null)
  }

  const handleOpenCreate = () => {
    resetForm()
    setIsCreateOpen(true)
  }

  const handleOpenEdit = (task: TaskWithCourse) => {
    setEditingTask(task)
    setTitle(task.title)
    setDescription(task.description || '')
    setCourseId(task.course_id || 'none')
    setPriority(task.priority)
    setStatus(task.status)
    setDueDate(task.due_date || '')
  }

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error('El título de la tarea es obligatorio')
      return
    }

    const tempId = `temp-${Date.now()}`
    const matchedCourse = courses.find((c) => c.id === courseId) || null

    const tempTask: TaskWithCourse = {
      id: tempId,
      user_id: 'temp',
      course_id: courseId === 'none' ? null : courseId,
      title: title.trim(),
      description: description.trim() || null,
      priority,
      status,
      due_date: dueDate || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      courses: matchedCourse ? { id: matchedCourse.id, name: matchedCourse.name, code: matchedCourse.code, color: matchedCourse.color } : null,
    }

    const previousTasks = [...tasks]
    setTasks((prev) => [tempTask, ...prev])
    setIsCreateOpen(false)
    resetForm()
    toast.success('Tarea creada correctamente')

    setSubmitting(true)
    const { data, error } = await createTask({
      title: tempTask.title,
      description: tempTask.description || undefined,
      course_id: tempTask.course_id || undefined,
      priority: tempTask.priority,
      status: tempTask.status,
      due_date: tempTask.due_date || undefined,
    })
    setSubmitting(false)

    if (error) {
      setTasks(previousTasks)
      toast.error(`No se pudo crear la tarea: ${error}`)
    } else if (data) {
      setTasks((prev) => prev.map((t) => (t.id === tempId ? { ...t, id: data.id } : t)))
    }
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingTask) return
    if (!title.trim()) {
      toast.error('El título de la tarea es obligatorio')
      return
    }

    const targetId = editingTask.id
    const matchedCourse = courses.find((c) => c.id === courseId) || null

    const previousTasks = [...tasks]
    setTasks((prev) =>
      prev.map((t) =>
        t.id === targetId
          ? {
              ...t,
              title: title.trim(),
              description: description.trim() || null,
              course_id: courseId === 'none' ? null : courseId,
              priority,
              status,
              due_date: dueDate || null,
              courses: matchedCourse ? { id: matchedCourse.id, name: matchedCourse.name, code: matchedCourse.code, color: matchedCourse.color } : null,
            }
          : t
      )
    )

    setEditingTask(null)
    resetForm()
    toast.success('Tarea actualizada')

    setSubmitting(true)
    const { error } = await updateTask(targetId, {
      title: title.trim(),
      description: description.trim() || null,
      course_id: courseId === 'none' ? null : courseId,
      priority,
      status,
      due_date: dueDate || null,
    })
    setSubmitting(false)

    if (error) {
      setTasks(previousTasks)
      toast.error(`Error al actualizar la tarea: ${error}`)
    }
  }

  const applyStatus = (task: TaskWithCourse, nextStatus: TaskStatus) => {
    const previousTasks = [...tasks]
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)))

    const statusLabels: Record<TaskStatus, string> = {
      pendiente: 'Pendiente',
      en_progreso: 'En Progreso',
      completada: 'Completada',
    }
    toast.success(`Estado cambiado a ${statusLabels[nextStatus]}`)

    startTransition(async () => {
      const { success, error } = await updateTaskStatus(task.id, nextStatus)
      if (!success || error) {
        setTasks(previousTasks)
        toast.error(`Error al actualizar el estado: ${error}`)
      }
    })
  }

  const handleStatusCycle = (task: TaskWithCourse) => {
    const nextStatusMap: Record<TaskStatus, TaskStatus> = {
      pendiente: 'en_progreso',
      en_progreso: 'completada',
      completada: 'pendiente',
    }
    applyStatus(task, nextStatusMap[task.status])
  }

  const handleCheckboxToggle = (task: TaskWithCourse) => {
    applyStatus(task, task.status === 'completada' ? 'pendiente' : 'completada')
  }

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`¿Deseas eliminar la tarea "${title}"?`)) return

    const previousTasks = [...tasks]
    setTasks((prev) => prev.filter((t) => t.id !== id))
    toast.success('Tarea eliminada correctamente')

    startTransition(async () => {
      const { success, error } = await deleteTask(id)
      if (!success || error) {
        setTasks(previousTasks)
        toast.error(`Error al eliminar la tarea: ${error}`)
      }
    })
  }

  const filteredTasks = tasks.filter((task) => {
    if (selectedCourse !== 'all' && task.course_id !== selectedCourse) return false
    if (selectedPriority !== 'all' && task.priority !== selectedPriority) return false
    if (selectedStatus !== 'all' && task.status !== selectedStatus) return false
    return true
  })

  const priorityBadge = (p: 'baja' | 'media' | 'alta') => {
    switch (p) {
      case 'alta':
        return <Badge variant="outline" className="bg-destructive/10 text-destructive border-transparent font-semibold">ALTA</Badge>
      case 'media':
        return <Badge variant="outline" className="bg-tertiary/15 text-tertiary-foreground border-transparent font-semibold">MEDIA</Badge>
      case 'baja':
        return <Badge variant="outline" className="bg-secondary/15 text-secondary-foreground border-transparent font-semibold">BAJA</Badge>
    }
  }

  const statusPill = (task: TaskWithCourse) => {
    const config: Record<TaskStatus, { label: string; className: string; icon: React.ReactNode }> = {
      pendiente: {
        label: 'Pendiente',
        className: 'text-muted-foreground',
        icon: <Circle className="h-2 w-2 fill-current" />,
      },
      en_progreso: {
        label: 'En Progreso',
        className: 'text-tertiary-foreground',
        icon: <Circle className="h-2 w-2 fill-current" />,
      },
      completada: {
        label: 'Completada',
        className: 'bg-secondary text-secondary-foreground px-2.5 py-1 rounded-full',
        icon: <CheckCircle2 className="h-3.5 w-3.5" />,
      },
    }
    const c = config[task.status]
    return (
      <button
        type="button"
        onClick={() => handleStatusCycle(task)}
        className={`inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-75 transition-opacity ${c.className}`}
        title="Cambiar estado"
      >
        {c.icon}
        {c.label}
      </button>
    )
  }

  const formatDueDate = (dateStr: string | null) => {
    if (!dateStr) return null
    const [year, month, day] = dateStr.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
    return date.toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  const isOverdue = (task: TaskWithCourse) => {
    if (!task.due_date || task.status === 'completada') return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const [year, month, day] = task.due_date.split('-')
    const due = new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
    return due < today
  }

  const totalCount = tasks.length
  const completedCount = tasks.filter((t) => t.status === 'completada').length
  const progressPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100)
  const todayStr = new Date().toISOString().slice(0, 10)
  const dueTodayCount = tasks.filter((t) => t.due_date === todayStr && t.status !== 'completada').length

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
            Master Workspace &gt; Tareas
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Tareas de Investigación</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="h-9 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
          >
            <option value="all">Todos los Cursos</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code || c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="h-9 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
          >
            <option value="all">Todas las Prioridades</option>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="h-9 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
          >
            <option value="all">Todos los Estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="en_progreso">En Progreso</option>
            <option value="completada">Completada</option>
          </select>

          <Button variant="outline" size="icon" title="Más filtros" className="cursor-not-allowed">
            <Filter className="h-4 w-4" />
          </Button>

          <Button onClick={handleOpenCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Nueva tarea
          </Button>
        </div>
      </div>

      {loading ? (
        <Card className="shadow-sm h-96 bg-card animate-pulse" />
      ) : filteredTasks.length === 0 ? (
        <Card className="p-12 text-center shadow-sm border-dashed">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
            <ClipboardCheck className="h-6 w-6 text-primary" strokeWidth={1.5} />
          </div>
          <h3 className="text-lg font-semibold text-foreground">No hay tareas que mostrar</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            {tasks.length === 0
              ? 'Empieza registrando tu primera tarea académica.'
              : 'No hay tareas que coincidan con los filtros seleccionados.'}
          </p>
          <Button onClick={handleOpenCreate} className="mt-6 gap-2">
            <Plus className="h-4 w-4" />
            Crear tarea
          </Button>
        </Card>
      ) : (
        <Card className="shadow-sm overflow-hidden !py-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="w-10 px-4 py-3"></th>
                  <th className="text-left px-2 py-3">Título de Tarea</th>
                  <th className="text-left px-4 py-3">Curso</th>
                  <th className="text-left px-4 py-3">Prioridad</th>
                  <th className="text-left px-4 py-3">Estado</th>
                  <th className="text-left px-4 py-3">Fecha Límite</th>
                  <th className="w-20 px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => {
                  const overdue = isOverdue(task)
                  const completed = task.status === 'completada'
                  return (
                    <tr key={task.id} className="group border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          checked={completed}
                          onChange={() => handleCheckboxToggle(task)}
                          className="h-4 w-4 rounded border-input accent-primary cursor-pointer"
                        />
                      </td>
                      <td className="px-2 py-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" strokeWidth={1.5} />
                          <Link
                            href={`/tasks/${task.id}`}
                            className={`font-medium hover:underline truncate ${
                              completed ? 'text-muted-foreground line-through decoration-muted-foreground/50' : 'text-foreground'
                            }`}
                          >
                            {task.title}
                          </Link>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {task.courses ? (
                          <span
                            className="inline-block font-semibold text-white px-2 py-0.5 rounded text-[11px] whitespace-nowrap"
                            style={{ backgroundColor: task.courses.color || '#1F4E79' }}
                          >
                            {task.courses.code || task.courses.name}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4">{priorityBadge(task.priority)}</td>
                      <td className="px-4 py-4">{statusPill(task)}</td>
                      <td className="px-4 py-4">
                        {task.due_date ? (
                          <span className={`flex items-center gap-1.5 whitespace-nowrap ${overdue ? 'text-destructive font-semibold' : 'text-foreground'}`}>
                            {overdue ? <AlertTriangle className="h-3.5 w-3.5" /> : <Calendar className="h-3.5 w-3.5" />}
                            {formatDueDate(task.due_date)}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">Sin fecha</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenEdit(task)}
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(task.id, task.title)}
                            className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-border text-xs text-muted-foreground">
            Mostrando {filteredTasks.length} de {tasks.length} {tasks.length === 1 ? 'tarea' : 'tareas'}
          </div>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="shadow-sm">
          <CardContent className="pt-6 space-y-3">
            <div className="flex items-center gap-2 text-muted-foreground">
              <TrendingUp className="h-5 w-5" strokeWidth={1.5} />
              <span className="text-xs font-semibold uppercase tracking-wider">Progreso Académico</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{progressPercent}% Completo</p>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-l-4 border-l-destructive">
          <CardContent className="pt-6 space-y-2">
            <div className="flex items-center gap-2 text-destructive">
              <Clock className="h-5 w-5" strokeWidth={1.5} />
              <span className="text-xs font-semibold uppercase tracking-wider">Vencen Hoy</span>
            </div>
            <p className="text-2xl font-bold text-destructive">{dueTodayCount} {dueTodayCount === 1 ? 'Tarea' : 'Tareas'}</p>
            <p className="text-sm text-muted-foreground">Requieren atención para evitar demoras.</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-l-4 border-l-secondary">
          <CardContent className="pt-6 space-y-2">
            <div className="flex items-center gap-2 text-secondary-foreground">
              <BookOpen className="h-5 w-5" strokeWidth={1.5} />
              <span className="text-xs font-semibold uppercase tracking-wider">Tareas Completadas</span>
            </div>
            <p className="text-2xl font-bold text-secondary-foreground">{completedCount} Completadas</p>
            <p className="text-sm text-muted-foreground">Total del historial académico.</p>
          </CardContent>
        </Card>
      </div>

      {/* Modal: Crear Tarea */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Crear Nueva Tarea"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="create-task-title">Título de la tarea *</Label>
            <Input
              id="create-task-title"
              placeholder="Ej. Redactar Marco Teórico"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-task-desc">Descripción</Label>
            <textarea
              id="create-task-desc"
              rows={3}
              placeholder="Detalles adicionales, referencias o requisitos..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="create-task-course">Curso asociado</Label>
              <select
                id="create-task-course"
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
              <Label htmlFor="create-task-priority">Prioridad</Label>
              <select
                id="create-task-priority"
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
              <Label htmlFor="create-task-status">Estado inicial</Label>
              <select
                id="create-task-status"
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
              <Label htmlFor="create-task-date">Fecha de vencimiento</Label>
              <Input
                id="create-task-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Crear tarea
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Editar Tarea */}
      <Modal
        isOpen={Boolean(editingTask)}
        onClose={() => setEditingTask(null)}
        title="Editar Tarea"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-task-title">Título de la tarea *</Label>
            <Input
              id="edit-task-title"
              placeholder="Ej. Redactar Marco Teórico"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-task-desc">Descripción</Label>
            <textarea
              id="edit-task-desc"
              rows={3}
              placeholder="Detalles adicionales, referencias..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-task-course">Curso asociado</Label>
              <select
                id="edit-task-course"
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
              <Label htmlFor="edit-task-priority">Prioridad</Label>
              <select
                id="edit-task-priority"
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
              <Label htmlFor="edit-task-status">Estado</Label>
              <select
                id="edit-task-status"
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
              <Label htmlFor="edit-task-date">Fecha de vencimiento</Label>
              <Input
                id="edit-task-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={() => setEditingTask(null)}>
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
