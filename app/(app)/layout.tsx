import { Sidebar } from "@/components/sidebar"
import { createClient } from "@/lib/supabase/server"
import { getCourses } from "@/app/actions/courses"
import { ThemeToggle } from "@/components/theme-toggle"
import { UserMenu } from "@/components/user-menu"
import { Search } from "lucide-react"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  // getUser() validates the JWT against Supabase (more secure than getSession())
  const { data: { user } } = await supabase.auth.getUser()
  const { data: courses } = await getCourses()

  const fullName = (user?.user_metadata?.full_name as string | undefined) || ''
  const email = user?.email ?? ''
  const initials = fullName
    ? fullName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : email.slice(0, 2).toUpperCase()

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar courses={courses || []} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 border-b border-border bg-background px-4 sm:px-8 py-4">
          <div className="hidden sm:flex flex-1 min-w-0 items-center gap-2 rounded-full border border-border bg-card px-4 py-2 max-w-md">
            <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <input
              type="text"
              placeholder="Buscar en AcademIA..."
              disabled
              className="w-full min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
            />
          </div>

          <div className="flex items-center gap-3 ml-auto flex-shrink-0">
            <ThemeToggle className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors flex-shrink-0" />
            {user && <UserMenu fullName={fullName} email={email} initials={initials} />}
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
