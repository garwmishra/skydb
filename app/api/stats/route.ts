import { type NextRequest, NextResponse } from "next/server"
import { withAuth } from "@/lib/api-middleware"
import { skydbOps } from "@/lib/skydb-operations"

// GET /api/stats - Get usage statistics
export const GET = withAuth(async (request: NextRequest, context) => {
  try {
    const databases = await skydbOps.listDatabases()
    let totalRecords = 0
    const totalSize = 0

    // Calculate stats for each database
    const databaseStats = await Promise.all(
      databases.map(async (db) => {
        const collections = await skydbOps.listCollections(db)
        let dbRecords = 0

        for (const collection of collections) {
          const documents = await skydbOps.find(db, collection)
          dbRecords += documents.length
        }

        totalRecords += dbRecords
        return {
          name: db,
          collections: collections.length,
          records: dbRecords,
        }
      }),
    )

    // Mock additional stats (in real implementation, these would be tracked)
    const stats = {
      user: {
        id: context.user.id,
        name: context.user.name,
        plan: context.user.plan,
      },
      usage: {
        databases: databases.length,
        totalRecords,
        totalSize: "2.4 GB", // Mock value
        apiRequests: 12500, // Mock value
        storageUsed: 2.4,
        storageLimit: 10,
      },
      performance: {
        averageResponseTime: 45,
        uptime: 99.9,
        errorRate: 0.01,
      },
      databases: databaseStats,
      recentActivity: [
        {
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          action: "query",
          database: databases[0] || "user-profiles",
          collection: "users",
          count: 150,
        },
        {
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          action: "insert",
          database: databases[1] || "products",
          collection: "items",
          count: 25,
        },
      ],
    }

    return NextResponse.json({
      success: true,
      stats,
    })
  } catch (error) {
    console.error("Get stats error:", error)
    return NextResponse.json({ error: "Failed to get statistics" }, { status: 500 })
  }
})
