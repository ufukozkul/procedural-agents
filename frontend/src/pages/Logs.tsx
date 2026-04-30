import { useStore } from "@/store/useStore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TerminalSquare } from "lucide-react"

export function Logs() {
  const { logs } = useStore()

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center shrink-0">
        <h2 className="text-3xl font-bold tracking-tight">Global Logs</h2>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden">
        <CardHeader className="shrink-0">
          <CardTitle className="flex items-center gap-2">
            <TerminalSquare className="w-5 h-5" /> Activity Stream
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto font-mono text-sm">
          {logs.map((log) => (
            <div key={log.id} className="flex gap-4 py-2 border-b border-border/50 last:border-0 hover:bg-muted/30">
              <div className="text-muted-foreground w-40 shrink-0">
                {new Date(log.timestamp).toISOString()}
              </div>
              <div className="w-24 shrink-0 font-bold uppercase">
                <span className={
                  log.level === 'error' ? 'text-red-500' :
                  log.level === 'warning' ? 'text-yellow-500' :
                  'text-green-500'
                }>
                  [{log.level}]
                </span>
              </div>
              {log.agentId && (
                <div className="w-32 shrink-0 text-primary">
                  {log.agentId}
                </div>
              )}
              <div className="flex-1 break-words">
                {log.message}
              </div>
            </div>
          ))}
          {logs.length === 0 && (
            <div className="text-muted-foreground text-center py-8">
              No logs available.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
