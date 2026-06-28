import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CheckCircle2, CircleAlert, Clock, Circle } from 'lucide-react'

type Priority = 'high' | 'mid' | 'low' | 'none'
type Status = 'pending' | 'in_progress' | 'completed'

interface TaskCardProps {
  title: string
  course: string
  priority: Priority
  status: Status
  dueDate: string
}

export function TaskCard({ title, course, priority, status, dueDate }: TaskCardProps) {
  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case 'high': return 'bg-destructive/10 text-destructive border-destructive/20'
      case 'mid': return 'bg-orange-500/10 text-orange-600 border-orange-500/20 dark:text-orange-400'
      case 'low': return 'bg-green-500/10 text-green-600 border-green-500/20 dark:text-green-400'
      default: return 'bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-slate-400'
    }
  }

  const getPriorityLabel = (p: Priority) => {
    switch (p) {
      case 'high': return 'ALTA'
      case 'mid': return 'MEDIA'
      case 'low': return 'BAJA'
      default: return 'NORMAL'
    }
  }

  const StatusIcon = () => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case 'in_progress': return <Clock className="h-5 w-5 text-orange-500" />
      default: return <Circle className="h-5 w-5 text-muted-foreground" />
    }
  }

  return (
    <Card className="flex items-center gap-4 p-4 hover:border-primary/50 transition-colors cursor-pointer group shadow-sm">
      <div className="flex-shrink-0 pt-0.5">
        <StatusIcon />
      </div>
      
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
          {title}
        </h4>
        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
          <span className="truncate max-w-[120px] font-medium">{course}</span>
          <span>•</span>
          <span>{dueDate}</span>
        </div>
      </div>
      
      <div className="flex-shrink-0">
        <Badge variant="outline" className={`text-[10px] font-bold px-2 py-0.5 rounded-sm ${getPriorityColor(priority)}`}>
          {getPriorityLabel(priority)}
        </Badge>
      </div>
    </Card>
  )
}
