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
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { CreditCard, Plus, Edit, Trash2, Users, DollarSign } from "lucide-react"

interface Plan {
  id: string
  name: string
  price: number
  description: string
  features: string[]
  limits: {
    requests: number
    storage: number
    databases: number
  }
  isActive: boolean
  userCount: number
  revenue: number
}

export function PlanManagement() {
  const [plans, setPlans] = useState<Plan[]>([
    {
      id: "1",
      name: "Free",
      price: 0,
      description: "Perfect for getting started with SkyDB",
      features: ["1 GB Storage", "10,000 API Requests/month", "Basic Support", "3 Databases"],
      limits: {
        requests: 10000,
        storage: 1,
        databases: 3,
      },
      isActive: true,
      userCount: 850,
      revenue: 0,
    },
    {
      id: "2",
      name: "Pro",
      price: 29,
      description: "For growing applications and teams",
      features: [
        "10 GB Storage",
        "100,000 API Requests/month",
        "Priority Support",
        "Advanced Analytics",
        "10 Databases",
      ],
      limits: {
        requests: 100000,
        storage: 10,
        databases: 10,
      },
      isActive: true,
      userCount: 320,
      revenue: 9280,
    },
    {
      id: "3",
      name: "Enterprise",
      price: 99,
      description: "For large-scale applications and enterprises",
      features: [
        "100 GB Storage",
        "1,000,000 API Requests/month",
        "24/7 Support",
        "Advanced Analytics",
        "Custom Integrations",
        "50 Databases",
      ],
      limits: {
        requests: 1000000,
        storage: 100,
        databases: 50,
      },
      isActive: true,
      userCount: 77,
      revenue: 7623,
    },
  ])

  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const [formData, setFormData] = useState({
    name: "",
    price: 0,
    description: "",
    features: "",
    requests: 0,
    storage: 0,
    databases: 0,
  })

  const handleCreatePlan = async () => {
    setLoading(true)
    try {
      const newPlan: Plan = {
        id: Date.now().toString(),
        name: formData.name,
        price: formData.price,
        description: formData.description,
        features: formData.features.split("\n").filter((f) => f.trim()),
        limits: {
          requests: formData.requests,
          storage: formData.storage,
          databases: formData.databases,
        },
        isActive: true,
        userCount: 0,
        revenue: 0,
      }

      setPlans([...plans, newPlan])
      setMessage("Plan created successfully!")
      resetForm()
    } catch (error) {
      console.error("Failed to create plan:", error)
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(""), 3000)
    }
  }

  const handleUpdatePlan = async () => {
    if (!selectedPlan) return

    setLoading(true)
    try {
      const updatedPlan: Plan = {
        ...selectedPlan,
        name: formData.name,
        price: formData.price,
        description: formData.description,
        features: formData.features.split("\n").filter((f) => f.trim()),
        limits: {
          requests: formData.requests,
          storage: formData.storage,
          databases: formData.databases,
        },
      }

      setPlans(plans.map((plan) => (plan.id === selectedPlan.id ? updatedPlan : plan)))
      setMessage("Plan updated successfully!")
      setIsEditing(false)
      setSelectedPlan(null)
      resetForm()
    } catch (error) {
      console.error("Failed to update plan:", error)
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(""), 3000)
    }
  }

  const handleDeletePlan = async (planId: string) => {
    if (confirm("Are you sure you want to delete this plan? Users on this plan will need to be migrated.")) {
      setPlans(plans.filter((plan) => plan.id !== planId))
      setMessage("Plan deleted successfully!")
      setTimeout(() => setMessage(""), 3000)
    }
  }

  const handleTogglePlanStatus = async (planId: string) => {
    setPlans(plans.map((plan) => (plan.id === planId ? { ...plan, isActive: !plan.isActive } : plan)))
    setMessage("Plan status updated successfully!")
    setTimeout(() => setMessage(""), 3000)
  }

  const resetForm = () => {
    setFormData({
      name: "",
      price: 0,
      description: "",
      features: "",
      requests: 0,
      storage: 0,
      databases: 0,
    })
  }

  const openEditDialog = (plan: Plan) => {
    setSelectedPlan(plan)
    setFormData({
      name: plan.name,
      price: plan.price,
      description: plan.description,
      features: plan.features.join("\n"),
      requests: plan.limits.requests,
      storage: plan.limits.storage,
      databases: plan.limits.databases,
    })
    setIsEditing(true)
  }

  const totalRevenue = plans.reduce((sum, plan) => sum + plan.revenue, 0)
  const totalUsers = plans.reduce((sum, plan) => sum + plan.userCount, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Plan Management</h2>
          <p className="text-gray-600">Create and manage subscription plans for your platform</p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Create Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{isEditing ? "Edit Plan" : "Create New Plan"}</DialogTitle>
              <DialogDescription>
                {isEditing
                  ? "Update the plan details and limits."
                  : "Create a new subscription plan with features and limits."}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="planName">Plan Name</Label>
                  <Input
                    id="planName"
                    placeholder="e.g., Pro, Enterprise"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="planPrice">Price (USD/month)</Label>
                  <Input
                    id="planPrice"
                    type="number"
                    placeholder="29"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number.parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="planDescription">Description</Label>
                <Input
                  id="planDescription"
                  placeholder="Brief description of the plan"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="planFeatures">Features (one per line)</Label>
                <Textarea
                  id="planFeatures"
                  placeholder="10 GB Storage&#10;100,000 API Requests/month&#10;Priority Support"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="requests">API Requests/month</Label>
                  <Input
                    id="requests"
                    type="number"
                    placeholder="100000"
                    value={formData.requests}
                    onChange={(e) => setFormData({ ...formData, requests: Number.parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="storage">Storage (GB)</Label>
                  <Input
                    id="storage"
                    type="number"
                    placeholder="10"
                    value={formData.storage}
                    onChange={(e) => setFormData({ ...formData, storage: Number.parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="databases">Max Databases</Label>
                  <Input
                    id="databases"
                    type="number"
                    placeholder="10"
                    value={formData.databases}
                    onChange={(e) => setFormData({ ...formData, databases: Number.parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <Button
                onClick={isEditing ? handleUpdatePlan : handleCreatePlan}
                disabled={loading || !formData.name.trim()}
                className="w-full"
              >
                {loading ? "Saving..." : isEditing ? "Update Plan" : "Create Plan"}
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

      {/* Revenue Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Monthly recurring</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Subscribers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Across all plans</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Average Revenue Per User</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalUsers > 0 ? (totalRevenue / totalUsers).toFixed(2) : "0"}</div>
            <p className="text-xs text-muted-foreground">ARPU</p>
          </CardContent>
        </Card>
      </div>

      {/* Plans Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Subscription Plans
          </CardTitle>
          <CardDescription>Manage pricing plans and their features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plan</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Limits</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {plans.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{plan.name}</div>
                        <div className="text-sm text-gray-500">{plan.description}</div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {plan.features.slice(0, 2).map((feature, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                          {plan.features.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{plan.features.length - 2} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{plan.price === 0 ? "Free" : `$${plan.price}/month`}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm space-y-1">
                        <div>{plan.limits.requests.toLocaleString()} requests</div>
                        <div>{plan.limits.storage} GB storage</div>
                        <div>{plan.limits.databases} databases</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-gray-400" />
                        <span className="font-medium">{plan.userCount}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <span className="font-medium">${plan.revenue.toLocaleString()}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch checked={plan.isActive} onCheckedChange={() => handleTogglePlanStatus(plan.id)} />
                        <Badge variant={plan.isActive ? "default" : "secondary"}>
                          {plan.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => openEditDialog(plan)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeletePlan(plan.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
