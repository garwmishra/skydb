"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BarChart3, TrendingUp, Clock, Globe, Zap, Database, Activity, Users } from "lucide-react"

export function UsageStats() {
  const stats = {
    requests: {
      total: 12500,
      limit: 50000,
      growth: 20,
    },
    storage: {
      used: 2.4,
      limit: 10,
      unit: "GB",
    },
    databases: {
      count: 3,
      limit: 10,
    },
    responseTime: {
      average: 45,
      p95: 120,
      unit: "ms",
    },
  }

  const recentActivity = [
    { time: "2 hours ago", action: "Database query", database: "user-profiles", requests: 1250 },
    { time: "4 hours ago", action: "Bulk insert", database: "product-catalog", requests: 850 },
    { time: "6 hours ago", action: "Data export", database: "analytics-data", requests: 320 },
    { time: "8 hours ago", action: "API key usage", database: "user-profiles", requests: 2100 },
  ]

  const topEndpoints = [
    { endpoint: "/api/users", requests: 4200, percentage: 34 },
    { endpoint: "/api/products", requests: 3100, percentage: 25 },
    { endpoint: "/api/analytics", requests: 2800, percentage: 22 },
    { endpoint: "/api/auth", requests: 2400, percentage: 19 },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Usage Analytics</h2>
        <p className="text-gray-600">Monitor your API usage, performance, and resource consumption</p>
      </div>

      {/* Usage Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Requests</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.requests.total.toLocaleString()}</div>
            <div className="flex items-center gap-2 mt-2">
              <Progress value={(stats.requests.total / stats.requests.limit) * 100} className="flex-1" />
              <span className="text-xs text-muted-foreground">
                {Math.round((stats.requests.total / stats.requests.limit) * 100)}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.requests.total.toLocaleString()} of {stats.requests.limit.toLocaleString()} requests
            </p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">+{stats.requests.growth}% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.storage.used} {stats.storage.unit}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Progress value={(stats.storage.used / stats.storage.limit) * 100} className="flex-1" />
              <span className="text-xs text-muted-foreground">
                {Math.round((stats.storage.used / stats.storage.limit) * 100)}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.storage.used} of {stats.storage.limit} {stats.storage.unit} used
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.responseTime.average}
              {stats.responseTime.unit}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Average response time</p>
            <div className="mt-2">
              <Badge variant="outline" className="text-xs">
                P95: {stats.responseTime.p95}
                {stats.responseTime.unit}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Databases</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.databases.count}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.databases.count} of {stats.databases.limit} databases
            </p>
            <div className="flex items-center gap-2 mt-2">
              <Progress value={(stats.databases.count / stats.databases.limit) * 100} className="flex-1" />
              <span className="text-xs text-muted-foreground">
                {Math.round((stats.databases.count / stats.databases.limit) * 100)}%
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Recent Activity
            </CardTitle>
            <CardDescription>Latest API calls and database operations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs">
                      {activity.action}
                    </Badge>
                    <span className="text-sm font-medium">{activity.database}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock className="h-3 w-3" />
                    {activity.time}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">{activity.requests.toLocaleString()}</div>
                  <div className="text-xs text-gray-500">requests</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Endpoints */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Top API Endpoints
            </CardTitle>
            <CardDescription>Most frequently accessed endpoints</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topEndpoints.map((endpoint, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <code className="text-sm bg-gray-100 px-2 py-1 rounded">{endpoint.endpoint}</code>
                  <div className="text-right">
                    <div className="text-sm font-medium">{endpoint.requests.toLocaleString()}</div>
                    <div className="text-xs text-gray-500">{endpoint.percentage}%</div>
                  </div>
                </div>
                <Progress value={endpoint.percentage} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
          <CardDescription>Detailed performance and reliability statistics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">99.9%</div>
              <div className="text-sm text-green-700">Uptime</div>
              <div className="text-xs text-gray-600 mt-1">Last 30 days</div>
            </div>

            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">45ms</div>
              <div className="text-sm text-blue-700">Avg Response</div>
              <div className="text-xs text-gray-600 mt-1">Global average</div>
            </div>

            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">0.01%</div>
              <div className="text-sm text-purple-700">Error Rate</div>
              <div className="text-xs text-gray-600 mt-1">Last 7 days</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
