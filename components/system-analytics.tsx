"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BarChart3, TrendingUp, Users, Database, Activity, Globe, Zap, DollarSign } from "lucide-react"

export function SystemAnalytics() {
  const systemStats = {
    performance: {
      uptime: 99.9,
      responseTime: 45,
      errorRate: 0.01,
      throughput: 1250,
    },
    usage: {
      totalRequests: 2450000,
      totalUsers: 1247,
      totalDatabases: 3420,
      totalStorage: 245.6,
    },
    revenue: {
      monthly: 45600,
      growth: 23.5,
      churnRate: 2.1,
      ltv: 1250,
    },
  }

  const topUsers = [
    { name: "TechCorp Inc", requests: 125000, plan: "Enterprise", revenue: 99 },
    { name: "StartupXYZ", requests: 89000, plan: "Pro", revenue: 29 },
    { name: "DevTeam Ltd", requests: 67000, plan: "Pro", revenue: 29 },
    { name: "DataFlow Co", requests: 45000, plan: "Enterprise", revenue: 99 },
  ]

  const recentEvents = [
    { time: "2 min ago", event: "High API usage alert", severity: "warning" },
    { time: "15 min ago", event: "New user registration", severity: "info" },
    { time: "1 hour ago", event: "Payment processed", severity: "success" },
    { time: "2 hours ago", event: "Database backup completed", severity: "success" },
    { time: "3 hours ago", event: "System maintenance completed", severity: "info" },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">System Analytics</h2>
        <p className="text-gray-600">Monitor platform performance, usage, and business metrics</p>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{systemStats.performance.uptime}%</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
            <div className="mt-2">
              <Progress value={systemStats.performance.uptime} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.performance.responseTime}ms</div>
            <p className="text-xs text-muted-foreground">Global average</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">5% faster than last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{systemStats.performance.errorRate}%</div>
            <p className="text-xs text-muted-foreground">Last 7 days</p>
            <div className="mt-2">
              <Progress value={systemStats.performance.errorRate * 10} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Throughput</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.performance.throughput}</div>
            <p className="text-xs text-muted-foreground">Requests per second</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">Peak: 2.1K req/s</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total API Requests</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(systemStats.usage.totalRequests / 1000000).toFixed(1)}M</div>
            <p className="text-xs text-muted-foreground">This month</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">+18% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.usage.totalUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Registered users</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">+12% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Databases</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.usage.totalDatabases.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Across all users</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">+8% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.usage.totalStorage} GB</div>
            <p className="text-xs text-muted-foreground">Total storage</p>
            <div className="mt-2">
              <Progress value={65} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${systemStats.revenue.monthly.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Recurring revenue</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">+{systemStats.revenue.growth}% growth</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer LTV</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${systemStats.revenue.ltv}</div>
            <p className="text-xs text-muted-foreground">Lifetime value</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">+15% from last quarter</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{systemStats.revenue.churnRate}%</div>
            <p className="text-xs text-muted-foreground">Monthly churn</p>
            <div className="mt-2">
              <Progress value={systemStats.revenue.churnRate * 10} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ARPU</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(systemStats.revenue.monthly / systemStats.usage.totalUsers).toFixed(0)}
            </div>
            <p className="text-xs text-muted-foreground">Average revenue per user</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">+8% from last month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Users */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Top Users by API Usage
            </CardTitle>
            <CardDescription>Highest API consumers this month</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topUsers.map((user, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{user.name}</span>
                    <Badge variant="outline">{user.plan}</Badge>
                  </div>
                  <div className="text-sm text-gray-500">{user.requests.toLocaleString()} requests</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">${user.revenue}/mo</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Events */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Recent System Events
            </CardTitle>
            <CardDescription>Latest system activities and alerts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentEvents.map((event, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div
                  className={`h-2 w-2 rounded-full ${
                    event.severity === "success"
                      ? "bg-green-500"
                      : event.severity === "warning"
                        ? "bg-orange-500"
                        : "bg-blue-500"
                  }`}
                ></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{event.event}</p>
                  <p className="text-xs text-gray-500">{event.time}</p>
                </div>
                <Badge
                  variant={
                    event.severity === "success"
                      ? "default"
                      : event.severity === "warning"
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {event.severity}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
