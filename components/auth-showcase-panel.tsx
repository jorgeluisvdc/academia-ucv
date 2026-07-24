import { BookOpen } from "lucide-react"

interface AuthShowcasePanelProps {
  headline: string
  quote: string
}

const STATS = [
  { value: "15k+", label: "Estudiantes" },
  { value: "200+", label: "Facultades" },
  { value: "98%", label: "Satisfacción" },
]

export function AuthShowcasePanel({ headline, quote }: AuthShowcasePanelProps) {
  return (
    <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-secondary px-16 py-20 text-white">
      <div className="absolute -right-10 top-20 h-56 w-80 rotate-12 rounded-3xl bg-white/10" />
      <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-white/10" />

      <div />

      <div className="relative space-y-8 max-w-md">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
          <BookOpen className="h-8 w-8" strokeWidth={1.5} />
        </div>
        <h2 className="text-4xl font-bold leading-tight tracking-tight">{headline}</h2>
        <div className="space-y-4 border-t border-white/25 pt-6">
          <p className="text-lg italic text-white/90">&ldquo;{quote}&rdquo;</p>
          <div className="flex items-center gap-10 pt-2">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div />
    </div>
  )
}
