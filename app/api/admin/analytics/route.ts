import { type NextRequest, NextResponse } from "next/server"
import { SkyDB } from "@/lib/skydb-advanced"
import { verifyAdminAuth } from "@/lib/api-middleware"

export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAdminAuth(request)
    if (!authResult.success) {
      return NextResponse.json({ error: authResult.error }, { status: 401 })
    }

    const skydb = new SkyDB()

    // Get user statistics
    const totalUsers = await skydb.count("system", "users", {})
    const activeUsers = await skydb.count("system", "users", { status: "active" })

    // Get API usage statistics
    const apiStats = await skydb.aggregate("system", "api_logs", [
      {
        $group: {
          _id: null,
          totalRequests: { $sum: 1 },
          avgResponseTime: { $avg: "$responseTime" },
        },
      },
    ])

    // Get database statistics
    const databases = await skydb.find("system", "databases", {})
    const totalDatabases = databases.length

    // Calculate storage usage
    let totalStorageUsed = 0
    for (const db of databases) {
      const collections = await skydb.find(db.name, "_collections", {})
      for (const collection of collections) {
        totalStorageUsed += collection.size || 0
      }
    }

    const analytics = {
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers,
      },
      api: {
        totalRequests: apiStats[0]?.totalRequests || 0,
        avgResponseTime: apiStats[0]?.avgResponseTime || 0,
      },
      storage: {
        totalDatabases,
        totalStorageUsed,
        avgDatabaseSize: totalDatabases > 0 ? totalStorageUsed / totalDatabases : 0,
      },
      system: {
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        nodeVersion: process.version,
      },
    }

    return NextResponse.json({ analytics })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}
