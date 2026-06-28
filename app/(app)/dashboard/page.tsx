import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TaskCard } from '@/components/TaskCard'
import { FileText, Clock, CheckCircle2, AlertTriangle } from 'lucide-react'

export default function DashboardPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 className="text-3xl font-display font-bold text-foreground">Buenos días, Juan</h1>
        <p className="text-muted-foreground mt-1">Aquí tienes el resumen de tu avance académico.</p>
      </header>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="shadow-sm">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center">
            <FileText className="h-6 w-6 text-primary mb-2 opacity-80" />
            <div className="text-3xl font-bold text-foreground">12</div>
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Total</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-orange-500/20 bg-orange-500/5">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center">
            <AlertTriangle className="h-6 w-6 text-orange-500 mb-2 opacity-80" />
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">4</div>
            <div className="text-sm font-medium text-orange-600/70 dark:text-orange-400/70 uppercase tracking-wider mt-1">Pendientes</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-primary/20 bg-primary/5">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center">
            <Clock className="h-6 w-6 text-primary mb-2 opacity-80" />
            <div className="text-3xl font-bold text-primary">6</div>
            <div className="text-sm font-medium text-primary/70 uppercase tracking-wider mt-1">En Progreso</div>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-green-500/20 bg-green-500/5">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center">
            <CheckCircle2 className="h-6 w-6 text-green-500 mb-2 opacity-80" />
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">2</div>
            <div className="text-sm font-medium text-green-600/70 dark:text-green-400/70 uppercase tracking-wider mt-1">Completadas</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Due this week */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            Vence esta semana
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive/10 text-xs text-destructive">2</span>
          </h2>
          <div className="space-y-3">
            <TaskCard 
              title="Entrega Tesis Cap.2" 
              course="MET-501" 
              priority="high" 
              status="pending" 
              dueDate="Vie 14 Jun" 
            />
            <TaskCard 
              title="Examen Finanzas" 
              course="FIN-601" 
              priority="mid" 
              status="in_progress" 
              dueDate="Jue 13 Jun" 
            />
          </div>
        </section>

        {/* Course Load */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight">Carga por curso</h2>
          <Card className="shadow-sm">
            <CardContent className="p-6 space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-foreground">Metodología Invest.</span>
                  <span className="text-muted-foreground">5 tareas</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '60%' }} />
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-foreground">Finanzas Corp.</span>
                  <span className="text-muted-foreground">3 tareas</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: '35%' }} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-foreground">Ética Empresarial</span>
                  <span className="text-muted-foreground">1 tarea</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: '15%' }} />
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
