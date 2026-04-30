import { useStore } from "@/store/useStore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, Play, Square, Pause, AlertTriangle, Send, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState } from "react"

export function Dashboard() {
  const { agents, logs, bulkSetAgentStatus, giveOrder, verifyConnection } = useStore()
  const [order, setOrder] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [verifyStatus, setVerifyStatus] = useState<{status: string, message: string} | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)
  
  const total = agents.length
  const active = agents.filter(a => a.status === 'active').length
  const idle = agents.filter(a => a.status === 'idle').length
  const error = agents.filter(a => a.status === 'error').length

  const handleGiveOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!order.trim()) return
    setIsSubmitting(true)
    await giveOrder('army_commander', order)
    setOrder("")
    setIsSubmitting(false)
  }

  const handleVerify = async () => {
    setIsVerifying(true)
    setVerifyStatus(null)
    const result = await verifyConnection()
    setVerifyStatus(result)
    setIsVerifying(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Global Command</h2>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={handleVerify} disabled={isVerifying} className="text-blue-500 hover:text-blue-400">
            <Zap className="w-4 h-4 mr-2" /> {isVerifying ? 'Verifying...' : 'Verify LLM'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => bulkSetAgentStatus('active')} className="text-green-500 hover:text-green-400">
            <Play className="w-4 h-4 mr-2" /> Start All
          </Button>
          <Button variant="outline" size="sm" onClick={() => bulkSetAgentStatus('paused')} className="text-orange-500 hover:text-orange-400">
            <Pause className="w-4 h-4 mr-2" /> Pause All
          </Button>
          <Button variant="outline" size="sm" onClick={() => bulkSetAgentStatus('idle')} className="text-muted-foreground hover:text-foreground">
            <Square className="w-4 h-4 mr-2" /> Stop All
          </Button>
        </div>
      </div>
      
      {verifyStatus && (
        <div className={`p-4 rounded-md border ${verifyStatus.status === 'success' ? 'bg-green-500/10 border-green-500/50 text-green-500' : 'bg-red-500/10 border-red-500/50 text-red-500'}`}>
          <div className="font-bold mb-1">{verifyStatus.status === 'success' ? 'Verification Successful' : 'Verification Failed'}</div>
          <div className="text-sm">{verifyStatus.message}</div>
        </div>
      )}

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <form onSubmit={handleGiveOrder} className="flex gap-4 items-center">
            <Input 
              placeholder="Give a strategic order to the Army Commander (e.g. 'Research SF weather and write a python script for it')" 
              value={order}
              onChange={e => setOrder(e.target.value)}
              disabled={isSubmitting}
              className="bg-background"
            />
            <Button type="submit" disabled={isSubmitting || !order.trim()}>
              <Send className="w-4 h-4 mr-2" /> Issue Order
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Squad</CardTitle>
            <Play className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{active}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Idle</CardTitle>
            <Square className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{idle}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Errors</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{error}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Global Activity Stream</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {logs.slice(0, 20).map((log) => (
              <div key={log.id} className="flex items-start gap-4 text-sm border-b pb-4 last:border-0 last:pb-0">
                <div className="w-32 text-muted-foreground shrink-0 font-mono text-xs mt-0.5">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </div>
                <div className="flex-1">
                  <span className={`inline-block w-2 h-2 rounded-full mr-2 ${
                    log.level === 'error' ? 'bg-red-500' :
                    log.level === 'warning' ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`} />
                  {log.agentId && <span className="font-semibold mr-2">[{log.agentId}]</span>}
                  {log.message}
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="text-muted-foreground text-center py-4">No activity logs available.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
