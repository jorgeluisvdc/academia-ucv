import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Clock, Calendar, BookOpen, Edit3, Trash2, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

export default function TaskDetailPage() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-3xl mx-auto">
      <Link href="/tasks" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="h-4 w-4" />
        Volver a tareas
      </Link>

      <Card className="shadow-md border-t-4 border-t-primary">
        <CardHeader className="space-y-4 pb-6">
          <div className="flex items-center justify-between gap-4">
            <Badge variant="outline" className="bg-orange-500/10 text-orange-600 border-orange-500/20 rounded-sm font-bold">
              PRIORIDAD MEDIA
            </Badge>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" className="h-8 gap-2 text-muted-foreground">
                <Edit3 className="h-4 w-4" />
                Editar
              </Button>
              <Button variant="ghost" size="sm" className="h-8 gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive">
                <Trash2 className="h-4 w-4" />
                Eliminar
              </Button>
            </div>
          </div>
          
          <div className="space-y-1">
            <CardTitle className="text-3xl font-display font-bold leading-tight">
              Caso Práctico Valuación de Empresas
            </CardTitle>
            <CardDescription className="text-base flex items-center gap-2 mt-2">
              <BookOpen className="h-4 w-4" />
              FIN-601 · Finanzas Corporativas
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-8">
          <div className="grid grid-cols-2 gap-4 border-y border-border py-4">
            <div className="space-y-1">
              <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4" /> Fecha de entrega
              </div>
              <div className="font-semibold text-foreground">Jueves, 20 Jun 2026</div>
            </div>
            <div className="space-y-1">
              <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4" /> Estado actual
              </div>
              <div className="flex items-center gap-2 font-semibold text-primary">
                <Clock className="h-4 w-4" /> En Progreso
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Descripción</h3>
            <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground">
              <p>
                Analizar los flujos de caja descontados (DCF) de la empresa asignada en el caso de estudio de Harvard Business Review.
              </p>
              <ul>
                <li>Proyectar flujos de caja a 5 años.</li>
                <li>Calcular el WACC con los datos proporcionados.</li>
                <li>Determinar el valor terminal y el valor presente de la empresa.</li>
              </ul>
              <p>
                Entregar el informe en formato PDF (máximo 5 páginas) y el modelo financiero en Excel.
              </p>
            </div>
          </div>
        </CardContent>
        
        <CardFooter className="bg-muted/30 border-t border-border p-6 flex justify-between items-center rounded-b-xl">
          <span className="text-xs text-muted-foreground">Última actualización: hace 2 horas</span>
          <Button className="gap-2 bg-green-600 hover:bg-green-700 text-white">
            <CheckCircle2 className="h-4 w-4" />
            Marcar como completada
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
