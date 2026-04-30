import { useStore } from "@/store/useStore"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Play, Square, Pause, ShieldAlert, Send } from "lucide-react"
import { useState } from "react"

export function Agents() {
  const { agents, selectedAgents, selectAgent, selectAllAgents, bulkSetAgentStatus, setAgentStatus, giveOrder } = useStore()
  const [order, setOrder] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    selectAllAgents(e.target.checked)
  }

  const handleSelect = (id: string, checked: boolean) => {
    selectAgent(id, checked)
  }

  const handleSendOrder = async () => {
    if (!order.trim() || selectedAgents.length === 0) return
    setIsSubmitting(true)
    for (const agentId of selectedAgents) {
      await giveOrder(agentId, order)
    }
    setOrder("")
    setIsSubmitting(false)
    selectAllAgents(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Agent Roster</h2>
      </div>

      <div className="flex flex-col gap-4 border p-4 rounded-lg bg-card text-card-foreground">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium mr-4">Bulk Actions:</span>
          <Button variant="outline" size="sm" disabled={selectedAgents.length === 0} onClick={() => bulkSetAgentStatus('active')}>
            <Play className="w-4 h-4 mr-2" /> Start
          </Button>
          <Button variant="outline" size="sm" disabled={selectedAgents.length === 0} onClick={() => bulkSetAgentStatus('paused')}>
            <Pause className="w-4 h-4 mr-2" /> Pause
          </Button>
          <Button variant="outline" size="sm" disabled={selectedAgents.length === 0} onClick={() => bulkSetAgentStatus('idle')}>
            <Square className="w-4 h-4 mr-2" /> Stop
          </Button>
          <span className="text-sm text-muted-foreground ml-auto">
            {selectedAgents.length} selected
          </span>
        </div>
        
        <div className="flex items-center gap-2 pt-2 border-t border-border/50">
          <Input 
            placeholder="Assign task/order to selected agents..."
            value={order}
            onChange={e => setOrder(e.target.value)}
            disabled={isSubmitting || selectedAgents.length === 0}
            className="max-w-md bg-background"
          />
          <Button 
            onClick={handleSendOrder}
            disabled={isSubmitting || selectedAgents.length === 0 || !order.trim()}
          >
            <Send className="w-4 h-4 mr-2" /> Issue Order
          </Button>
        </div>
      </div>

      <div className="border rounded-lg bg-card text-card-foreground overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12 text-center">
                <input 
                  type="checkbox" 
                  className="rounded border-input bg-transparent"
                  onChange={handleSelectAll}
                  checked={agents.length > 0 && selectedAgents.length === agents.length}
                />
              </TableHead>
              <TableHead>Agent</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {agents.map((agent) => (
              <TableRow key={agent.id} className="hover:bg-muted/50 cursor-pointer group">
                <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                  <input 
                    type="checkbox"
                    className="rounded border-input bg-transparent"
                    checked={selectedAgents.includes(agent.id)}
                    onChange={(e) => handleSelect(agent.id, e.target.checked)}
                  />
                </TableCell>
                <TableCell>
                  <div className="font-semibold flex items-center gap-2">
                    {agent.tags?.includes('commander') && <ShieldAlert className="w-4 h-4 text-primary" />}
                    {agent.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{agent.id}</div>
                </TableCell>
                <TableCell>{agent.role}</TableCell>
                <TableCell>
                  <Badge variant={agent.status as any} className="capitalize">
                    {agent.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1 flex-wrap">
                    {agent.tags?.map(tag => (
                      <Badge key={tag} variant="outline" className="text-[10px] py-0">{tag}</Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" onClick={() => setAgentStatus(agent.id, 'active')} title="Start">
                      <Play className="w-4 h-4 text-green-500" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setAgentStatus(agent.id, 'idle')} title="Stop">
                      <Square className="w-4 h-4 text-yellow-500" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {agents.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No agents found. Deploy agents from ADK backend.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
