"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { toast } from "react-hot-toast"
import { Download, Upload, Database, Clock } from "lucide-react"

export function BackupRestore() {
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [backups, setBackups] = useState<any[]>([])
  const [selectedDatabase, setSelectedDatabase] = useState("")

  const createBackup = async () => {
    if (!selectedDatabase) {
      toast.error("Please select a database")
      return
    }

    setLoading(true)
    setProgress(0)

    try {
      const response = await fetch("/api/admin/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ database: selectedDatabase }),
      })

      if (response.ok) {
        const result = await response.json()
        toast.success("Backup created successfully")
        loadBackups()
      } else {
        toast.error("Failed to create backup")
      }
    } catch (error) {
      toast.error("An error occurred during backup")
    } finally {
      setLoading(false)
      setProgress(0)
    }
  }

  const restoreBackup = async (backupId: string) => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backupId }),
      })

      if (response.ok) {
        toast.success("Database restored successfully")
      } else {
        toast.error("Failed to restore backup")
      }
    } catch (error) {
      toast.error("An error occurred during restore")
    } finally {
      setLoading(false)
    }
  }

  const downloadBackup = async (backupId: string, filename: string) => {
    try {
      const response = await fetch(`/api/admin/backup/${backupId}/download`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        toast.error("Failed to download backup")
      }
    } catch (error) {
      toast.error("An error occurred during download")
    }
  }

  const loadBackups = async () => {
    try {
      const response = await fetch("/api/admin/backups")
      if (response.ok) {
        const data = await response.json()
        setBackups(data.backups)
      }
    } catch (error) {
      console.error("Failed to load backups:", error)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Create Backup
          </CardTitle>
          <CardDescription>Create a complete backup of your database</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="database">Select Database</Label>
            <Select value={selectedDatabase} onValueChange={setSelectedDatabase}>
              <SelectTrigger>
                <SelectValue placeholder="Choose database to backup" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Databases</SelectItem>
                <SelectItem value="system">System Database</SelectItem>
                <SelectItem value="user_data">User Data</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading && (
            <div className="space-y-2">
              <Label>Backup Progress</Label>
              <Progress value={progress} className="w-full" />
            </div>
          )}

          <Button onClick={createBackup} disabled={loading} className="w-full">
            {loading ? "Creating Backup..." : "Create Backup"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Backup History
          </CardTitle>
          <CardDescription>Manage your database backups</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {backups.map((backup) => (
              <div key={backup.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{backup.database}</p>
                  <p className="text-sm text-muted-foreground">{new Date(backup.createdAt).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">
                    Size: {backup.size} | Collections: {backup.collections}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => downloadBackup(backup.id, backup.filename)}>
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button size="sm" onClick={() => restoreBackup(backup.id)} disabled={loading}>
                    <Upload className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {backups.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No backups found. Create your first backup above.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
