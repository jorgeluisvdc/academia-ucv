'use client'

import { useState, useEffect, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import { Plus, Edit3, Trash2, Users, Loader2, Mail, Phone, X } from 'lucide-react'
import { getTeachers, createTeacher, updateTeacher, deleteTeacher } from '@/app/actions/teachers'
import { getTeacherCourses, setTeacherCourses } from '@/app/actions/teacher_courses'
import { getCourses } from '@/app/actions/courses'
import { TeacherRow, CourseRow } from '@/types/database'
import { toast } from 'sonner'

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<TeacherRow[]>([])
  const [courses, setCourses] = useState<CourseRow[]>([])
  const [loading, setLoading] = useState(true)
  const [isPending, startTransition] = useTransition()

  // Modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState<TeacherRow | null>(null)
  const [loadingCourses, setLoadingCourses] = useState(false)

  // Form states
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [assignedCourseIds, setAssignedCourseIds] = useState<string[]>([])
  const [courseToAdd, setCourseToAdd] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchInitialData = async () => {
    setLoading(true)
    const [teachersRes, coursesRes] = await Promise.all([getTeachers(), getCourses()])
    if (teachersRes.error) toast.error(`Error al cargar docentes: ${teachersRes.error}`)
    else setTeachers(teachersRes.data || [])

    if (coursesRes.data) setCourses(coursesRes.data)
    setLoading(false)
  }

  useEffect(() => {
    fetchInitialData()
  }, [])

  const resetForm = () => {
    setFullName('')
    setEmail('')
    setPhone('')
    setAssignedCourseIds([])
    setCourseToAdd('')
    setEditingTeacher(null)
  }

  const handleOpenCreate = () => {
    resetForm()
    setIsCreateOpen(true)
  }

  const handleOpenEdit = async (t: TeacherRow) => {
    setEditingTeacher(t)
    setFullName(t.full_name)
    setEmail(t.email || '')
    setPhone(t.phone || '')
    setAssignedCourseIds([])
    setCourseToAdd('')

    setLoadingCourses(true)
    const { data, error } = await getTeacherCourses(t.id)
    setLoadingCourses(false)
    if (error) {
      toast.error(`No se pudieron cargar los cursos del docente: ${error}`)
    } else if (data) {
      setAssignedCourseIds(data.map((tc) => tc.course_id))
    }
  }

  const handleAddCourse = () => {
    if (!courseToAdd) return
    setAssignedCourseIds((prev) => [...prev, courseToAdd])
    setCourseToAdd('')
  }

  const handleRemoveCourse = (courseId: string) => {
    setAssignedCourseIds((prev) => prev.filter((id) => id !== courseId))
  }

  const availableCoursesToAdd = courses.filter((c) => !assignedCourseIds.includes(c.id))

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim()) {
      toast.error('El nombre del docente es obligatorio')
      return
    }

    const tempId = `temp-${Date.now()}`
    const tempTeacher: TeacherRow = {
      id: tempId,
      user_id: 'temp',
      full_name: fullName.trim(),
      email: email.trim() || null,
      phone: phone.trim() || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const coursesToAssign = assignedCourseIds

    // Optimistic UI addition
    const previousTeachers = [...teachers]
    setTeachers((prev) => [tempTeacher, ...prev])
    setIsCreateOpen(false)
    resetForm()
    toast.success('Docente creado correctamente')

    setSubmitting(true)
    const { data, error } = await createTeacher({
      full_name: tempTeacher.full_name,
      email: tempTeacher.email || undefined,
      phone: tempTeacher.phone || undefined,
    })

    if (error) {
      setSubmitting(false)
      setTeachers(previousTeachers)
      toast.error(`No se pudo crear el docente: ${error}`)
      return
    }

    if (data) {
      setTeachers((prev) => prev.map((t) => (t.id === tempId ? data : t)))
      if (coursesToAssign.length > 0) {
        const { error: assignError } = await setTeacherCourses(data.id, coursesToAssign)
        if (assignError) {
          toast.error(`El docente se creó, pero no se pudieron asignar los cursos: ${assignError}`)
        }
      }
    }
    setSubmitting(false)
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingTeacher) return
    if (!fullName.trim()) {
      toast.error('El nombre del docente es obligatorio')
      return
    }

    const targetId = editingTeacher.id
    const updatedName = fullName.trim()
    const updatedEmail = email.trim() || null
    const updatedPhone = phone.trim() || null
    const coursesToAssign = assignedCourseIds

    // Optimistic UI update
    const previousTeachers = [...teachers]
    setTeachers((prev) =>
      prev.map((t) =>
        t.id === targetId
          ? { ...t, full_name: updatedName, email: updatedEmail, phone: updatedPhone }
          : t
      )
    )
    setEditingTeacher(null)
    resetForm()
    toast.success('Docente actualizado correctamente')

    setSubmitting(true)
    const { data, error } = await updateTeacher(targetId, {
      full_name: updatedName,
      email: updatedEmail || undefined,
      phone: updatedPhone || undefined,
    })

    if (error) {
      setSubmitting(false)
      setTeachers(previousTeachers)
      toast.error(`Error al actualizar el docente: ${error}`)
      return
    }

    if (data) {
      setTeachers((prev) => prev.map((t) => (t.id === targetId ? data : t)))
    }

    const { error: assignError } = await setTeacherCourses(targetId, coursesToAssign)
    if (assignError) {
      toast.error(`Los datos se guardaron, pero no se pudieron actualizar los cursos: ${assignError}`)
    }
    setSubmitting(false)
  }

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`¿Estás seguro de eliminar al docente "${name}"?`)) return

    const previousTeachers = [...teachers]
    setTeachers((prev) => prev.filter((t) => t.id !== id))
    toast.success('Docente eliminado correctamente')

    startTransition(async () => {
      const { success, error } = await deleteTeacher(id)
      if (!success || error) {
        setTeachers(previousTeachers)
        toast.error(`Error al eliminar el docente: ${error}`)
      }
    })
  }

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()

  const renderCourseAssignmentFields = (idPrefix: string) => (
    <div className="space-y-2">
      <Label htmlFor={`${idPrefix}-course-add`}>Cursos que dicta</Label>
      <div className="flex gap-2">
        <select
          id={`${idPrefix}-course-add`}
          value={courseToAdd}
          onChange={(e) => setCourseToAdd(e.target.value)}
          disabled={loadingCourses}
          className="flex-1 h-10 rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-50"
        >
          <option value="">Selecciona un curso...</option>
          {availableCoursesToAdd.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} {c.code ? `(${c.code})` : ''}
            </option>
          ))}
        </select>
        <Button type="button" variant="outline" onClick={handleAddCourse} disabled={!courseToAdd}>
          Agregar
        </Button>
      </div>

      {/* Grilla de cursos asignados */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
        {loadingCourses ? (
          <p className="text-xs text-muted-foreground italic col-span-full">Cargando cursos...</p>
        ) : assignedCourseIds.length === 0 ? (
          <p className="text-xs text-muted-foreground italic col-span-full">Sin cursos asignados</p>
        ) : (
          assignedCourseIds.map((id) => {
            const course = courses.find((c) => c.id === id)
            if (!course) return null
            return (
              <div
                key={id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border pl-3 pr-2 py-2 text-sm"
                style={{ borderLeftWidth: 4, borderLeftColor: course.color || '#1F4E79' }}
              >
                <span className="truncate font-medium text-foreground">
                  {course.code ? `${course.code} — ` : ''}
                  {course.name}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveCourse(id)}
                  className="text-muted-foreground hover:text-destructive flex-shrink-0"
                  title="Quitar curso"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Gestión de Docentes</h1>
          <p className="text-muted-foreground mt-1">Administra el registro de docentes de la institución.</p>
        </div>

        <Button onClick={handleOpenCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo docente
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
      ) : teachers.length === 0 ? (
        /* Empty State */
        <Card className="p-12 text-center shadow-sm border-dashed">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">No tienes docentes registrados</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            Registra a tu primer docente para llevar el control del personal académico.
          </p>
          <Button onClick={handleOpenCreate} className="mt-6 gap-2">
            <Plus className="h-4 w-4" />
            Registrar mi primer docente
          </Button>
        </Card>
      ) : (
        /* Teacher Grid */
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((teacher) => (
            <Card key={teacher.id} className="shadow-sm border-t-4 border-t-primary transition-all hover:shadow-md">
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-full bg-primary/15 flex items-center justify-center text-primary font-semibold text-sm select-none flex-shrink-0">
                    {getInitials(teacher.full_name)}
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-xl font-bold text-foreground truncate">
                      {teacher.full_name}
                    </CardTitle>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleOpenEdit(teacher)}
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(teacher.id, teacher.full_name)}
                    className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-2 space-y-1.5">
                {teacher.email && (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground truncate">
                    <Mail className="h-3.5 w-3.5 flex-shrink-0" />
                    {teacher.email}
                  </p>
                )}
                {teacher.phone && (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Phone className="h-3.5 w-3.5 flex-shrink-0" />
                    {teacher.phone}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Registrado el {new Date(teacher.created_at || Date.now()).toLocaleDateString('es-PE')}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal: Crear Docente */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Registrar Nuevo Docente"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="create-teacher-name">Nombre completo *</Label>
            <Input
              id="create-teacher-name"
              placeholder="Ej. Dra. María Fernández"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-teacher-email">Correo electrónico</Label>
            <Input
              id="create-teacher-email"
              type="email"
              placeholder="Ej. mfernandez@ucv.edu.pe"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-teacher-phone">Teléfono</Label>
            <Input
              id="create-teacher-phone"
              placeholder="Ej. 987 654 321"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          {renderCourseAssignmentFields('create')}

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
              Crear docente
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Editar Docente */}
      <Modal
        isOpen={Boolean(editingTeacher)}
        onClose={() => setEditingTeacher(null)}
        title="Editar Docente"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-teacher-name">Nombre completo *</Label>
            <Input
              id="edit-teacher-name"
              placeholder="Ej. Dra. María Fernández"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-teacher-email">Correo electrónico</Label>
            <Input
              id="edit-teacher-email"
              type="email"
              placeholder="Ej. mfernandez@ucv.edu.pe"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-teacher-phone">Teléfono</Label>
            <Input
              id="edit-teacher-phone"
              placeholder="Ej. 987 654 321"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          {renderCourseAssignmentFields('edit')}

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingTeacher(null)}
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
