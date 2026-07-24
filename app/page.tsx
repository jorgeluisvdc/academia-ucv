import { redirect } from 'next/navigation'

// The proxy (proxy.ts) handles all session-based routing:
//   - Unauthenticated users are sent to /login
//   - Authenticated users are sent to /dashboard
// This page is a safety net for any edge-cases the proxy misses.
export default function Home() {
  redirect('/login')
}

