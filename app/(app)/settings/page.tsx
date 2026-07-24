import { createClient } from '@/lib/supabase/server'
import { SettingsPanels } from '@/components/settings-panels'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Configuración</h1>
        <p className="text-muted-foreground mt-1">Preferencias de tu cuenta y espacio de trabajo.</p>
      </div>

      <SettingsPanels user={user} />
    </div>
  )
}
