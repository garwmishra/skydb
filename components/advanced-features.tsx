"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Zap, Clock, Download, Upload, Shield } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export function AdvancedFeatures() {
  const [triggers, setTriggers] = useState([])
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchTriggers()
    fetchJobs()
  }, [])

  const fetchTriggers = async () => {
    try {
      const response = await fetch("/api/advanced/triggers")
      const data = await response.json()
      if (data.success) {
        setTriggers(data.triggers)
      }
    } catch (error) {
      console.error("Failed to fetch triggers:", error)
    }
  }

  const fetchJobs = async () => {
    try {
      const response = await fetch("/api/advanced/jobs")
      const data = await response.json()
      if (data.success) {
        setJobs(data.jobs)
      }
    } catch (error) {
      console.error("Failed to fetch jobs:", error)
    }
  }

  const createTrigger = async (triggerData: any) => {
    setLoading(true)
    try {
      const response = await fetch("/api/advanced/triggers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(triggerData),
      })

      const data = await response.json()
      if (data.success) {
        toast({ title: "Success", description: "Trigger created successfully" })
        fetchTriggers()
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create trigger",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const createJob = async (jobData: any) => {
    setLoading(true)
    try {
      const response = await fetch("/api/advanced/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jobData),
      })

      const data = await response.json()
      if (data.success) {
        toast({ title: "Success", description: "Scheduled job created successfully" })
        fetchJobs()
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create job",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const exportData = async (database: string, collection: string, format: string) => {
    try {
      const response = await fetch("/api/advanced/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ database, collection, format }),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `${collection}.${format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)

        toast({ title: "Success", description: "Data exported successfully" })
      } else {
        throw new Error("Export failed")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export data",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">Advanced SkyDB Features</h2>
        <p className="text-muted-foreground">
          Powerful tools for automation, data management, and advanced database operations
        </p>
      </div>

      <Tabs defaultValue="triggers" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="triggers">Triggers</TabsTrigger>
          <TabsTrigger value="jobs">Scheduled Jobs</TabsTrigger>
          <TabsTrigger value="export">Data Export</TabsTrigger>
          <TabsTrigger value="schema">Schema Validation</TabsTrigger>
          <TabsTrigger value="skybin">SkyBin Storage</TabsTrigger>
        </TabsList>

        {/* Triggers */}
        <TabsContent value="triggers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Database Triggers
              </CardTitle>
              <CardDescription>
                Automatically execute actions when documents are inserted, updated, or deleted
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <TriggerForm onSubmit={createTrigger} loading={loading} />

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Active Triggers</h3>
                {triggers.length === 0 ? (
                  <p className="text-muted-foreground">No triggers configured</p>
                ) : (
                  <div className="grid gap-4">
                    {triggers.map((trigger: any) => (
                      <div key={trigger.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{trigger.name}</h4>
                          <Badge variant={trigger.enabled ? "default" : "secondary"}>
                            {trigger.enabled ? "Enabled" : "Disabled"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {trigger.database}.{trigger.collection} • {trigger.operation} • {trigger.action.type}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scheduled Jobs */}
        <TabsContent value="jobs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Scheduled Jobs
              </CardTitle>
              <CardDescription>Run database operations on a schedule using cron expressions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <JobForm onSubmit={createJob} loading={loading} />

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Scheduled Jobs</h3>
                {jobs.length === 0 ? (
                  <p className="text-muted-foreground">No scheduled jobs</p>
                ) : (
                  <div className="grid gap-4">
                    {jobs.map((job: any) => (
                      <div key={job.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{job.name}</h4>
                          <Badge variant={job.enabled ? "default" : "secondary"}>
                            {job.enabled ? "Enabled" : "Disabled"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {job.database}.{job.collection} • {job.operation} • {job.schedule}
                        </p>
                        {job.nextRun && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Next run: {new Date(job.nextRun).toLocaleString()}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Export */}
        <TabsContent value="export" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Data Export & Import
              </CardTitle>
              <CardDescription>Export your data in JSON, CSV, or Parquet formats</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ExportForm onExport={exportData} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Schema Validation */}
        <TabsContent value="schema" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Schema Validation
              </CardTitle>
              <CardDescription>Define validation rules to ensure data quality and consistency</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Example Schema Rules</h4>
                <pre className="text-sm overflow-x-auto">
                  {JSON.stringify(
                    [
                      {
                        field: "email",
                        type: "string",
                        required: true,
                        pattern: "^[^@]+@[^@]+\\.[^@]+$",
                      },
                      {
                        field: "age",
                        type: "number",
                        required: true,
                        min: 0,
                        max: 150,
                      },
                      {
                        field: "status",
                        type: "string",
                        enum: ["active", "inactive", "pending"],
                      },
                    ],
                    null,
                    2,
                  )}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SkyBin Storage */}
        <TabsContent value="skybin" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                SkyBin File Storage
              </CardTitle>
              <CardDescription>
                Integrated file storage system for handling images, documents, and media files
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FileUploadForm />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Helper Components
function TriggerForm({ onSubmit, loading }: { onSubmit: (data: any) => void; loading: boolean }) {
  const [formData, setFormData] = useState({
    name: "",
    database: "",
    collection: "",
    operation: "insert",
    actionType: "webhook",
    webhookUrl: "",
    enabled: true,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      name: formData.name,
      database: formData.database,
      collection: formData.collection,
      operation: formData.operation,
      action: {
        type: formData.actionType,
        config: { url: formData.webhookUrl },
      },
      enabled: formData.enabled,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="trigger-name">Trigger Name</Label>
          <Input
            id="trigger-name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="My Trigger"
            required
          />
        </div>
        <div>
          <Label htmlFor="trigger-operation">Operation</Label>
          <Select value={formData.operation} onValueChange={(value) => setFormData({ ...formData, operation: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="insert">Insert</SelectItem>
              <SelectItem value="update">Update</SelectItem>
              <SelectItem value="delete">Delete</SelectItem>
              <SelectItem value="all">All Operations</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="trigger-database">Database</Label>
          <Input
            id="trigger-database"
            value={formData.database}
            onChange={(e) => setFormData({ ...formData, database: e.target.value })}
            placeholder="myapp"
            required
          />
        </div>
        <div>
          <Label htmlFor="trigger-collection">Collection</Label>
          <Input
            id="trigger-collection"
            value={formData.collection}
            onChange={(e) => setFormData({ ...formData, collection: e.target.value })}
            placeholder="users"
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="webhook-url">Webhook URL</Label>
        <Input
          id="webhook-url"
          value={formData.webhookUrl}
          onChange={(e) => setFormData({ ...formData, webhookUrl: e.target.value })}
          placeholder="https://api.example.com/webhook"
          required
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="trigger-enabled"
          checked={formData.enabled}
          onCheckedChange={(checked) => setFormData({ ...formData, enabled: checked })}
        />
        <Label htmlFor="trigger-enabled">Enable trigger</Label>
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create Trigger"}
      </Button>
    </form>
  )
}

function JobForm({ onSubmit, loading }: { onSubmit: (data: any) => void; loading: boolean }) {
  const [formData, setFormData] = useState({
    name: "",
    database: "",
    collection: "",
    operation: "find",
    schedule: "0 * * * *",
    query: "{}",
    enabled: true,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      ...formData,
      query: JSON.parse(formData.query),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="job-name">Job Name</Label>
          <Input
            id="job-name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Daily Cleanup"
            required
          />
        </div>
        <div>
          <Label htmlFor="job-schedule">Schedule (Cron)</Label>
          <Input
            id="job-schedule"
            value={formData.schedule}
            onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
            placeholder="0 * * * *"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="job-database">Database</Label>
          <Input
            id="job-database"
            value={formData.database}
            onChange={(e) => setFormData({ ...formData, database: e.target.value })}
            placeholder="myapp"
            required
          />
        </div>
        <div>
          <Label htmlFor="job-collection">Collection</Label>
          <Input
            id="job-collection"
            value={formData.collection}
            onChange={(e) => setFormData({ ...formData, collection: e.target.value })}
            placeholder="logs"
            required
          />
        </div>
        <div>
          <Label htmlFor="job-operation">Operation</Label>
          <Select value={formData.operation} onValueChange={(value) => setFormData({ ...formData, operation: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="find">Find</SelectItem>
              <SelectItem value="aggregate">Aggregate</SelectItem>
              <SelectItem value="update">Update</SelectItem>
              <SelectItem value="delete">Delete</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="job-query">Query (JSON)</Label>
        <Textarea
          id="job-query"
          value={formData.query}
          onChange={(e) => setFormData({ ...formData, query: e.target.value })}
          placeholder='{"createdAt": {"$lt": "2024-01-01"}}'
          rows={3}
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="job-enabled"
          checked={formData.enabled}
          onCheckedChange={(checked) => setFormData({ ...formData, enabled: checked })}
        />
        <Label htmlFor="job-enabled">Enable job</Label>
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create Job"}
      </Button>
    </form>
  )
}

function ExportForm({ onExport }: { onExport: (database: string, collection: string, format: string) => void }) {
  const [formData, setFormData] = useState({
    database: "",
    collection: "",
    format: "json",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onExport(formData.database, formData.collection, formData.format)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="export-database">Database</Label>
          <Input
            id="export-database"
            value={formData.database}
            onChange={(e) => setFormData({ ...formData, database: e.target.value })}
            placeholder="myapp"
            required
          />
        </div>
        <div>
          <Label htmlFor="export-collection">Collection</Label>
          <Input
            id="export-collection"
            value={formData.collection}
            onChange={(e) => setFormData({ ...formData, collection: e.target.value })}
            placeholder="users"
            required
          />
        </div>
        <div>
          <Label htmlFor="export-format">Format</Label>
          <Select value={formData.format} onValueChange={(value) => setFormData({ ...formData, format: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="json">JSON</SelectItem>
              <SelectItem value="csv">CSV</SelectItem>
              <SelectItem value="parquet">Parquet</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button type="submit">
        <Download className="mr-2 h-4 w-4" />
        Export Data
      </Button>
    </form>
  )
}

function FileUploadForm() {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("metadata", JSON.stringify({ description: "Uploaded via dashboard" }))

      const response = await fetch("/api/skybin/upload", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()
      if (data.success) {
        toast({ title: "Success", description: "File uploaded successfully" })
        setFile(null)
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload file",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  return (
    <form onSubmit={handleUpload} className="space-y-4">
      <div>
        <Label htmlFor="file-upload">Select File</Label>
        <Input id="file-upload" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
      </div>

      <Button type="submit" disabled={!file || uploading}>
        {uploading ? "Uploading..." : "Upload File"}
      </Button>
    </form>
  )
}
