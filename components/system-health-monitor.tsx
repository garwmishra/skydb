"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { RefreshCw, Server, Database, HardDrive, Zap } from "lucide-react"

export function SystemHealthMonitor() {
  const [health, setHealth] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)

  const fetchHealth = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/system-health")
      if (response.ok) {
        const data = await response.json()
        setHealth(data.health)
      }
    } catch (error) {
      console.error("Failed to fetch system health:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHealth()

    if (autoRefresh) {
      const interval = setInterval(fetchHealth, 30000) // Refresh every 30 seconds
      return () => clearInterval(interval)
    }
  }, [autoRefresh])

  if (!health) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2" />
            <p>Loading system health...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const memoryUsagePercent = (health.system.memory.used / health.system.memory.total) * 100

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">System Health Monitor</h2>
        <div className="flex items-center gap-2">
          <Badge variant={health.status === "healthy" ? "default" : "destructive"}>{health.status}</Badge>
          <Button size="sm" variant="outline" onClick={fetchHealth} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.floor(health.system.uptime / 3600)}h {Math.floor((health.system.uptime % 3600) / 60)}m
            </div>
            <p className="text-xs text-muted-foreground">Node.js {health.system.nodeVersion}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{health.system.memory.used}MB</div>
            <Progress value={memoryUsagePercent} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {memoryUsagePercent.toFixed(1)}% of {health.system.memory.total}MB
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Databases</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{health.database.totalDatabases}</div>
            <p className="text-xs text-muted-foreground">{health.database.totalCollections} collections</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{health.database.totalSize}MB</div>
            <p className="text-xs text-muted-foreground">{health.database.totalDocuments.toLocaleString()} documents</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detailed System Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold mb-2">System</h4>
              <div className="space-y-1 text-sm">
                <p>Platform: {health.system.platform}</p>
                <p>Node Version: {health.system.nodeVersion}</p>
                <p>External Memory: {health.system.memory.external}MB</p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Storage</h4>
              <div className="space-y-1 text-sm">
                <p>
                  Status:{" "}
                  <Badge variant={health.storage.status === "healthy" ? "default" : "destructive"}>
                    {health.storage.status}
                  </Badge>
                </p>
                <p>Data Directory: {health.storage.dataDirectory}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
