import { NavLink } from "react-router-dom"
import { Users, LayoutDashboard, TerminalSquare, ShieldAlert } from "lucide-react"

export function Sidebar() {
  return (
    <aside className="w-64 border-r bg-card flex flex-col h-full">
      <div className="p-6">
        <h1 className="text-2xl font-bold tracking-wider flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-primary" /> ARMY
        </h1>
        <p className="text-xs text-muted-foreground mt-1">AI Agent Command Center</p>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
              isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            }`
          }
        >
          <LayoutDashboard className="w-4 h-4" /> Dashboard
        </NavLink>
        <NavLink
          to="/agents"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
              isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            }`
          }
        >
          <Users className="w-4 h-4" /> Agents
        </NavLink>
        <NavLink
          to="/logs"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
              isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            }`
          }
        >
          <TerminalSquare className="w-4 h-4" /> Global Logs
        </NavLink>
      </nav>

      <div className="p-4 border-t">
        <div className="text-xs text-muted-foreground text-center">
          Army OS v1.0.0
        </div>
      </div>
    </aside>
  )
}
