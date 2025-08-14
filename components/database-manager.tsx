"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Database, Plus, Settings, Trash2, Eye, Download, Upload } from "lucide-react"

interface DatabaseInfo {
  id: string
  name: string
  description: string
  size: string
  records: number
  createdAt: string
  lastModified: string
  status: "active" | "inactive"
}

export function DatabaseManager() {
  const [databases, setDatabases] = useState<DatabaseInfo[]>([
    {
      id: "1",
      name: "user-profiles",
      description: "User profile data and preferences",
      size: "2.4 MB",
      records: 1250,
      createdAt: "2024-01-15",
      lastModified: "2024-01-20",
      status: "active",
    },
    {
      id: "2",
      name: "product-catalog",
      description: "Product information and inventory",
      size: "15.8 MB",
      records: 5420,
      createdAt: "2024-01-10",
      lastModified: "2024-01-19",
      status: "active",
    },
    {
      id: "3",
      name: "analytics-data",
      description: "Application analytics and metrics",
      size: "8.2 MB",
      records: 12500,
      createdAt: "2024-01-05",
      lastModified: "2024-01-18",
      status: "inactive",
    },
  ])

  const [newDbName, setNewDbName] = useState("")
  const [newDbDescription, setNewDbDescription] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handleCreateDatabase = async () => {
    if (!newDbName.trim()) return

    setLoading(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const newDb: DatabaseInfo = {
        id: Date.now().toString(),
        name: newDbName,
        description: newDbDescription,
        size: "0 KB",
        records: 0,
        createdAt: new Date().toISOString().split("T")[0],
        lastModified: new Date().toISOString().split("T")[0],
        status: "active",
      }

      setDatabases([...databases, newDb])
      setNewDbName("")
      setNewDbDescription("")
      setMessage("Database created successfully!")

      setTimeout(() => setMessage(""), 3000)
    } catch (error) {
      console.error("Failed to create database:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteDatabase = async (dbId: string) => {
    setDatabases(databases.filter((db) => db.id !== dbId))
    setMessage("Database deleted successfully!")
    setTimeout(() => setMessage(""), 3000)
  }

  const toggleDatabaseStatus = async (dbId: string) => {
    setDatabases(
      databases.map((db) =>
        db.id === dbId ? { ...db, status: db.status === "active" ? "inactive" : ("active" as const) } : db,
      ),
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Databases</h2>
          <p className="text-gray-600">Manage your SkyDB databases and collections</p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Database
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Database</DialogTitle>
              <DialogDescription>Create a new JSON database to store your application data.</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="dbName">Database Name</Label>
                <Input
                  id="dbName"
                  placeholder="e.g., user-data, products, analytics"
                  value={newDbName}
                  onChange={(e) => setNewDbName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dbDescription">Description (Optional)</Label>
                <Textarea
                  id="dbDescription"
                  placeholder="Describe what this database will store..."
                  value={newDbDescription}
                  onChange={(e) => setNewDbDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <Button onClick={handleCreateDatabase} disabled={loading || !newDbName.trim()} className="w-full">
                {loading ? "Creating..." : "Create Database"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {message && (
        <Alert>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {/* Database Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Databases</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{databases.length}</div>
            <p className="text-xs text-muted-foreground">
              {databases.filter((db) => db.status === "active").length} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {databases.reduce((sum, db) => sum + db.records, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Across all databases</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">26.4 MB</div>
            <p className="text-xs text-muted-foreground">of 10 GB limit</p>
          </CardContent>
        </Card>
      </div>

      {/* Databases List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Your Databases
          </CardTitle>
          <CardDescription>
            {databases.length} database{databases.length !== 1 ? "s" : ""} total
          </CardDescription>
        </CardHeader>
        <CardContent>
          {databases.length === 0 ? (
            <div className="text-center py-8">
              <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No databases yet</h3>
              <p className="text-gray-600 mb-4">Create your first database to start storing data.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Records</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {databases.map((database) => (
                    <TableRow key={database.id}>
                      <TableCell className="font-medium">{database.name}</TableCell>
                      <TableCell className="max-w-xs truncate">{database.description}</TableCell>
                      <TableCell>{database.records.toLocaleString()}</TableCell>
                      <TableCell>{database.size}</TableCell>
                      <TableCell>{new Date(database.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge
                          variant={database.status === "active" ? "default" : "secondary"}
                          className="cursor-pointer"
                          onClick={() => toggleDatabaseStatus(database.id)}
                        >
                          {database.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteDatabase(database.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Import Data</CardTitle>
            <CardDescription>Upload JSON files to populate your databases</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full bg-transparent">
              <Upload className="h-4 w-4 mr-2" />
              Import JSON File
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Backup & Export</CardTitle>
            <CardDescription>Download your data for backup or migration</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full bg-transparent">
              <Download className="h-4 w-4 mr-2" />
              Export All Data
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
