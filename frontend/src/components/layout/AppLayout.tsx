import { Outlet } from "react-router-dom"
import { Sidebar } from "./Sidebar"
import { useEffect } from "react"
import { useStore } from "@/store/useStore"

export function AppLayout() {
  const fetchAgents = useStore(state => state.fetchAgents)
  const fetchLogs = useStore(state => state.fetchLogs)

  useEffect(() => {
    fetchAgents()
    fetchLogs()
    
    // Polling for MVP updates
    const interval = setInterval(() => {
      fetchAgents()
    }, 10000)
    
    return () => clearInterval(interval)
  }, [fetchAgents, fetchLogs])

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-muted/20">
        <div className="container mx-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
