import { Button } from '@/components/ui/button'
import { TaskCard } from '@/components/TaskCard'
import { Plus, Filter } from 'lucide-react'
import Link from 'next/link'

export default function TasksPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Tareas</h1>
          <p className="text-muted-foreground mt-1">Gestiona tus entregas y pendientes.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filtros
          </Button>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Nueva tarea
          </Button>
        </div>
      </header>

      <div className="space-y-8">
        {/* PENDIENTE */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <h2 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">Pendiente</h2>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-xs text-muted-foreground">4</span>
          </div>
          
          <div className="space-y-3">
            <Link href="/tasks/1" className="block">
              <TaskCard 
                title="Entrega Tesis Cap.2" 
                course="MET-501" 
                priority="high" 
                status="pending" 
                dueDate="Vie 14 Jun" 
              />
            </Link>
            <Link href="/tasks/2" className="block">
              <TaskCard 
                title="Lectura Obligatoria - Semana 3" 
                course="FIN-601" 
                priority="low" 
                status="pending" 
                dueDate="Mar 18 Jun" 
              />
            </Link>
          </div>
        </section>

        {/* EN PROGRESO */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <h2 className="text-sm font-semibold tracking-wider text-primary uppercase">En progreso</h2>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">3</span>
          </div>
          
          <div className="space-y-3">
            <Link href="/tasks/3" className="block">
              <TaskCard 
                title="Caso Práctico Valuación" 
                course="FIN-601" 
                priority="mid" 
                status="in_progress" 
                dueDate="Jue 20 Jun" 
              />
            </Link>
          </div>
        </section>

        {/* COMPLETADA */}
        <section className="space-y-4 opacity-70">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <h2 className="text-sm font-semibold tracking-wider text-green-600 dark:text-green-500 uppercase">Completada</h2>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500/10 text-xs text-green-600 dark:text-green-500">2</span>
          </div>
          
          <div className="space-y-3">
            <TaskCard 
              title="Foro de Discusión 1" 
              course="MET-501" 
              priority="none" 
              status="completed" 
              dueDate="Lun 10 Jun" 
            />
          </div>
        </section>
      </div>
    </div>
  )
}
