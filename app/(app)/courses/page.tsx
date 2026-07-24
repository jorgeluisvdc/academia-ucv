'use client'

import { useState, useEffect, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import { Plus, Edit3, Trash2, BookOpen, Loader2, Palette } from 'lucide-react'
import { getCourses, createCourse, updateCourse, deleteCourse } from '@/app/actions/courses'
import { CourseRow } from '@/types/database'
import { toast } from 'sonner'

const PRESET_COLORS = [
  '#1F4E79', // Navy / Primary
  '#2EC4B6', // Teal / Secondary
  '#F4A261', // Orange / Tertiary
  '#726D6A', // Warm Neutral
  '#E5484D', // Red
  '#9333EA', // Purple
  '#0891B2', // Cyan
  '#2563EB', // Blue
]

export default function CoursesPage() {
  const [courses, setCourses] = useState<CourseRow[]>([])
  const [loading, setLoading] = useState(true)
  const [isPending, startTransition] = useTransition()

  // Modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState<CourseRow | null>(null)

  // Form states
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [color, setColor] = useState('#1F4E79')
  const [submitting, setSubmitting] = useState(false)

  const fetchCourses = async () => {
    setLoading(true)
    const { data, error } = await getCourses()
    if (error) {
      toast.error(`Error al cargar cursos: ${error}`)
    } else {
      setCourses(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchCourses()
  }, [])

  const resetForm = () => {
    setName('')
    setCode('')
    setColor('#1F4E79')
    setEditingCourse(null)
  }

  const handleOpenCreate = () => {
    resetForm()
    setIsCreateOpen(true)
  }

  const handleOpenEdit = (c: CourseRow) => {
    setEditingCourse(c)
    setName(c.name)
    setCode(c.code || '')
    setColor(c.color || '#1F4E79')
  }

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('El nombre del curso es obligatorio')
      return
    }

    const tempId = `temp-${Date.now()}`
    const tempCourse: CourseRow = {
      id: tempId,
      user_id: 'temp',
      name: name.trim(),
      code: code.trim() || null,
      color,
      created_at: new Date().toISOString(),
    }

    // Optimistic UI addition
    const previousCourses = [...courses]
    setCourses((prev) => [tempCourse, ...prev])
    setIsCreateOpen(false)
    resetForm()
    toast.success('Curso creado correctamente')

    setSubmitting(true)
    const { data, error } = await createCourse({
      name: tempCourse.name,
      code: tempCourse.code || undefined,
      color: tempCourse.color || undefined,
    })
    setSubmitting(false)

    if (error) {
      // Revert optimistic update on error
      setCourses(previousCourses)
      toast.error(`No se pudo crear el curso: ${error}`)
    } else if (data) {
      setCourses((prev) => prev.map((c) => (c.id === tempId ? data : c)))
    }
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingCourse) return
    if (!name.trim()) {
      toast.error('El nombre del curso es obligatorio')
      return
    }

    const targetId = editingCourse.id
    const updatedName = name.trim()
    const updatedCode = code.trim() || null
    const updatedColor = color

    // Optimistic UI update
    const previousCourses = [...courses]
    setCourses((prev) =>
      prev.map((c) =>
        c.id === targetId ? { ...c, name: updatedName, code: updatedCode, color: updatedColor } : c
      )
    )
    const currentEdit = editingCourse
    setEditingCourse(null)
    resetForm()
    toast.success('Curso actualizado correctamente')

    setSubmitting(true)
    const { data, error } = await updateCourse(targetId, {
      name: updatedName,
      code: updatedCode || undefined,
      color: updatedColor,
    })
    setSubmitting(false)

    if (error) {
      setCourses(previousCourses)
      toast.error(`Error al actualizar el curso: ${error}`)
    } else if (data) {
      setCourses((prev) => prev.map((c) => (c.id === targetId ? data : c)))
    }
  }

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`¿Estás seguro de eliminar el curso "${name}"?`)) return

    const previousCourses = [...courses]
    setCourses((prev) => prev.filter((c) => c.id !== id))
    toast.success('Curso eliminado correctamente')

    startTransition(async () => {
      const { success, error } = await deleteCourse(id)
      if (!success || error) {
        setCourses(previousCourses)
        toast.error(`Error al eliminar el curso: ${error}`)
      }
    })
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Gestión de Cursos</h1>
          <p className="text-muted-foreground mt-1">Organiza tus asignaturas del semestre.</p>
        </div>

        <Button onClick={handleOpenCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo curso
        </Button>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse shadow-sm">
              <CardHeader className="h-24 bg-muted/40" />
              <CardContent className="h-16" />
            </Card>
          ))}
        </div>
      ) : courses.length === 0 ? (
        /* Empty State */
        <Card className="p-12 text-center shadow-sm border-dashed">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
            <BookOpen className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">No tienes cursos registrados</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            Crea tu primer curso para empezar a vincular y organizar tus tareas académicas.
          </p>
          <Button onClick={handleOpenCreate} className="mt-6 gap-2">
            <Plus className="h-4 w-4" />
            Crear mi primer curso
          </Button>
        </Card>
      ) : (
        /* Course Grid */
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card
              key={course.id}
              className="shadow-sm border-t-4 transition-all hover:shadow-md"
              style={{ borderTopColor: course.color || '#1F4E79' }}
            >
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <div>
                  {course.code && (
                    <span
                      className="inline-block px-2 py-0.5 text-xs font-semibold rounded mb-1 text-white"
                      style={{ backgroundColor: course.color || '#1F4E79' }}
                    >
                      {course.code}
                    </span>
                  )}
                  <CardTitle className="text-xl font-bold text-foreground">
                    {course.name}
                  </CardTitle>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleOpenEdit(course)}
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(course.id, course.name)}
                    className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <p className="text-xs text-muted-foreground">
                  Registrado el {new Date(course.created_at || Date.now()).toLocaleDateString('es-PE')}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal: Crear Curso */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Crear Nuevo Curso"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="create-name">Nombre del curso *</Label>
            <Input
              id="create-name"
              placeholder="Ej. Metodología de la Investigación"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-code">Código / Sigla</Label>
            <Input
              id="create-code"
              placeholder="Ej. MET-501"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Color del curso</Label>
            <div className="flex items-center gap-2 pt-1 flex-wrap">
              {PRESET_COLORS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setColor(preset)}
                  className={`h-8 w-8 rounded-full transition-transform ${
                    color === preset ? 'ring-2 ring-primary ring-offset-2 scale-110' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: preset }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-8 w-8 rounded cursor-pointer border border-border bg-transparent p-0"
                title="Color personalizado"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Crear curso
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Editar Curso */}
      <Modal
        isOpen={Boolean(editingCourse)}
        onClose={() => setEditingCourse(null)}
        title="Editar Curso"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Nombre del curso *</Label>
            <Input
              id="edit-name"
              placeholder="Ej. Metodología de la Investigación"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-code">Código / Sigla</Label>
            <Input
              id="edit-code"
              placeholder="Ej. MET-501"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Color del curso</Label>
            <div className="flex items-center gap-2 pt-1 flex-wrap">
              {PRESET_COLORS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setColor(preset)}
                  className={`h-8 w-8 rounded-full transition-transform ${
                    color === preset ? 'ring-2 ring-primary ring-offset-2 scale-110' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: preset }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-8 w-8 rounded cursor-pointer border border-border bg-transparent p-0"
                title="Color personalizado"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingCourse(null)}
            >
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
